import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle,
  Database,
  Download,
  FileText,
  Key,
  Lock,
  RefreshCw,
  Search,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { CATEGORY_LIST } from '../data/glossaryData.ts';
import { UIStrings } from '../data/i18n.ts';
import { CategoryName, ImportReport, ReviewStatus, TermEntry } from '../types/glossary.ts';

interface AdminStats {
  totalTerms: number;
  approvedCount: number;
  needsReviewCount: number;
  flaggedCount: number;
  categoryBreakdown: Record<string, number>;
}

interface AdminDashboardModalProps {
  open: boolean;
  t: UIStrings;
  onClose: () => void;
  onDataChanged?: () => void;
}

export function AdminDashboardModal({
  open,
  t,
  onClose,
  onDataChanged,
}: AdminDashboardModalProps) {
  const [passcode, setPasscode] = useState('');
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem('mawrid_admin_auth') === 'true';
    } catch {
      return false;
    }
  });
  const [authError, setAuthError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'stats' | 'import' | 'manage' | 'export'>('stats');

  // Stats state
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [loadingStats, setLoadingStats] = useState(false);

  // Import state
  const [pasteContent, setPasteContent] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<CategoryName>('City and Transportation');
  const [selectedSubcategory, setSelectedSubcategory] = useState('');
  const [importing, setImporting] = useState(false);
  const [importReport, setImportReport] = useState<ImportReport | null>(null);
  const [importError, setImportError] = useState<string | null>(null);

  // Manage terms state
  const [manageTerms, setManageTerms] = useState<TermEntry[]>([]);
  const [loadingTerms, setLoadingTerms] = useState(false);
  const [manageFilterStatus, setManageFilterStatus] = useState<ReviewStatus | 'all'>('all');
  const [manageSearch, setManageSearch] = useState('');
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);

  useEffect(() => {
    if (open && isAuthenticated) {
      void fetchStats();
      void fetchManageTerms();
    }
  }, [open, isAuthenticated]);

  async function handleLogin(e?: React.FormEvent) {
    if (e) e.preventDefault();
    setAuthError(null);
    try {
      const res = await fetch('/api/admin/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: passcode.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Incorrect admin passcode.');
      }
      setIsAuthenticated(true);
      try {
        sessionStorage.setItem('mawrid_admin_auth', 'true');
      } catch {
        // ignore
      }
      void fetchStats();
      void fetchManageTerms();
    } catch (err: any) {
      setAuthError(err.message || 'Authentication failed.');
    }
  }

  function handleLogout() {
    setIsAuthenticated(false);
    try {
      sessionStorage.removeItem('mawrid_admin_auth');
    } catch {
      // ignore
    }
  }

  async function fetchStats() {
    setLoadingStats(true);
    try {
      const res = await fetch('/api/stats');
      if (res.ok) {
        const data = await res.json();
        setStats(data);
      }
    } catch {
      // fallback
    } finally {
      setLoadingStats(false);
    }
  }

  async function fetchManageTerms() {
    setLoadingTerms(true);
    try {
      const params = new URLSearchParams();
      if (manageFilterStatus !== 'all') {
        params.set('status', manageFilterStatus);
      }
      if (manageSearch.trim()) {
        params.set('q', manageSearch.trim());
      }
      params.set('limit', '100');

      const res = await fetch(`/api/terms?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setManageTerms(data.terms || []);
      }
    } catch {
      // ignore
    } finally {
      setLoadingTerms(false);
    }
  }

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    setPasteContent(text);
  }

  async function handleImportSubmit(auditOnly: boolean = false) {
    if (!pasteContent.trim()) {
      setImportError('Please paste vocabulary data or upload a file first.');
      return;
    }

    setImporting(true);
    setImportError(null);
    setImportReport(null);

    try {
      const res = await fetch('/api/import', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          rawContent: pasteContent,
          targetCategory: selectedCategory,
          defaultSubcategory: selectedSubcategory || undefined,
          auditOnly,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to import vocabulary.');
      }

      setImportReport(data.report);
      if (!auditOnly) {
        setPasteContent('');
        void fetchStats();
        void fetchManageTerms();
        if (onDataChanged) onDataChanged();
      }
    } catch (err: any) {
      setImportError(err.message || 'Import error.');
    } finally {
      setImporting(false);
    }
  }

  async function handleUpdateStatus(id: string, status: ReviewStatus) {
    try {
      const res = await fetch(`/api/terms/${id}/status`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      if (res.ok) {
        setManageTerms((prev) =>
          prev.map((t) => (t.id === id ? { ...t, review_status: status } : t))
        );
        setActionSuccess(`Status updated to "${status}"`);
        void fetchStats();
        if (onDataChanged) onDataChanged();
      }
    } catch (err: any) {
      alert(`Error updating status: ${err.message}`);
    }
  }

  async function handleDeleteTerm(id: string, termName: string) {
    if (!window.confirm(`Are you sure you want to delete "${termName}" from SQLite database?`)) {
      return;
    }
    try {
      const res = await fetch(`/api/terms/${id}`, { method: 'DELETE' });
      if (res.ok) {
        setManageTerms((prev) => prev.filter((t) => t.id !== id));
        setActionSuccess(`Term "${termName}" deleted.`);
        void fetchStats();
        if (onDataChanged) onDataChanged();
      }
    } catch (err: any) {
      alert(`Error deleting term: ${err.message}`);
    }
  }

  async function handleBulkApprove() {
    if (!window.confirm('Approve all pending "needs_review" entries in the database?')) {
      return;
    }
    try {
      // Find all terms with needs_review and update
      const pendingTerms = manageTerms.filter((t) => t.review_status === 'needs_review');
      for (const t of pendingTerms) {
        await fetch(`/api/terms/${t.id}/status`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ status: 'approved' }),
        });
      }
      setActionSuccess(`All displayed pending entries approved!`);
      void fetchStats();
      void fetchManageTerms();
      if (onDataChanged) onDataChanged();
    } catch {
      alert('Could not complete bulk approval.');
    }
  }

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-dialog-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 sm:p-6"
    >
      <div className="rounded-2xl max-w-4xl w-full max-h-[92vh] overflow-hidden flex flex-col bg-white dark:bg-[#1A1E21] border border-[#E5E3DC] dark:border-[#2C3338] shadow-2xl">
        {/* Modal Header */}
        <div className="p-5 sm:p-6 border-b border-[#E5E3DC] dark:border-[#2C3338] flex items-center justify-between gap-4 bg-white/80 dark:bg-[#1A1E21]/80 backdrop-blur-sm">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-[#0F4C5C]/10 dark:bg-[#2DD4BF]/15 text-[#0F4C5C] dark:text-[#2DD4BF] flex items-center justify-center">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <h2 id="admin-dialog-title" className="text-lg font-bold tracking-tight">
                {t.adminTitle}
              </h2>
              <p className="text-xs text-[#687377] dark:text-[#939CA3]">{t.adminSubtitle}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {isAuthenticated && (
              <button
                type="button"
                onClick={handleLogout}
                className="h-8 px-2.5 text-xs font-medium rounded-lg border border-[#E5E3DC] dark:border-[#2C3338] hover:bg-[#F3F2EE] dark:hover:bg-[#22272B] transition-colors"
              >
                {t.adminLogoutBtn}
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label={t.close}
              className="h-9 w-9 inline-flex items-center justify-center rounded-lg border border-[#E5E3DC] dark:border-[#2C3338]"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Content Body */}
        {!isAuthenticated ? (
          /* Password Authentication Gate */
          <div className="p-8 sm:p-12 flex flex-col items-center justify-center text-center space-y-5">
            <div className="w-14 h-14 rounded-2xl bg-[#0F4C5C]/10 dark:bg-[#2DD4BF]/15 text-[#0F4C5C] dark:text-[#2DD4BF] flex items-center justify-center">
              <Lock className="w-7 h-7" />
            </div>
            <div className="space-y-1.5 max-w-sm">
              <h3 className="text-xl font-bold">Admin Verification</h3>
              <p className="text-xs text-[#4A5558] dark:text-[#C2C8CC]">
                {t.adminPasscodePrompt}
              </p>
            </div>

            <form onSubmit={handleLogin} className="w-full max-w-xs space-y-3">
              <div className="relative">
                <Key className="pointer-events-none absolute start-3 top-3 w-4 h-4 text-[#687377]" />
                <input
                  type="password"
                  value={passcode}
                  onChange={(e) => setPasscode(e.target.value)}
                  placeholder={t.adminPasscodePlaceholder}
                  autoFocus
                  className="w-full h-10 ps-9 pe-3 rounded-lg border border-[#E5E3DC] dark:border-[#2C3338] bg-[#FAF9F6] dark:bg-[#121517] text-sm"
                />
              </div>

              {authError && (
                <p className="text-xs text-red-600 dark:text-red-400 font-medium">{authError}</p>
              )}

              <button
                type="submit"
                className="w-full h-10 rounded-lg bg-[#0F4C5C] hover:bg-[#0B3A47] text-white text-xs font-semibold transition-colors"
              >
                {t.adminLoginBtn}
              </button>
            </form>
          </div>
        ) : (
          /* Authenticated Dashboard View */
          <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
            {/* Nav Tabs */}
            <div className="px-6 border-b border-[#E5E3DC] dark:border-[#2C3338] flex items-center gap-2 overflow-x-auto bg-[#FAF9F6] dark:bg-[#121517]">
              <button
                type="button"
                onClick={() => setActiveTab('stats')}
                className={`py-3 px-3 text-xs font-semibold border-b-2 transition-colors whitespace-nowrap ${
                  activeTab === 'stats'
                    ? 'border-[#0F4C5C] dark:border-[#2DD4BF] text-[#0F4C5C] dark:text-[#2DD4BF]'
                    : 'border-transparent text-[#687377] dark:text-[#939CA3] hover:text-[#141B1D]'
                }`}
              >
                {t.adminTabStats}
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('import')}
                className={`py-3 px-3 text-xs font-semibold border-b-2 transition-colors whitespace-nowrap ${
                  activeTab === 'import'
                    ? 'border-[#0F4C5C] dark:border-[#2DD4BF] text-[#0F4C5C] dark:text-[#2DD4BF]'
                    : 'border-transparent text-[#687377] dark:text-[#939CA3] hover:text-[#141B1D]'
                }`}
              >
                {t.adminTabImport}
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('manage')}
                className={`py-3 px-3 text-xs font-semibold border-b-2 transition-colors whitespace-nowrap ${
                  activeTab === 'manage'
                    ? 'border-[#0F4C5C] dark:border-[#2DD4BF] text-[#0F4C5C] dark:text-[#2DD4BF]'
                    : 'border-transparent text-[#687377] dark:text-[#939CA3] hover:text-[#141B1D]'
                }`}
              >
                {t.adminTabManage}
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('export')}
                className={`py-3 px-3 text-xs font-semibold border-b-2 transition-colors whitespace-nowrap ${
                  activeTab === 'export'
                    ? 'border-[#0F4C5C] dark:border-[#2DD4BF] text-[#0F4C5C] dark:text-[#2DD4BF]'
                    : 'border-transparent text-[#687377] dark:text-[#939CA3] hover:text-[#141B1D]'
                }`}
              >
                {t.adminTabExport}
              </button>
            </div>

            {/* Scrollable Tab Content */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {/* TAB 1: Database Stats & Overview */}
              {activeTab === 'stats' && (
                <div className="space-y-6">
                  {/* Top 4 KPI Cards */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    <div className="rounded-xl p-4 bg-[#F3F2EE] dark:bg-[#22272B] border border-[#E5E3DC] dark:border-[#2C3338]">
                      <span className="text-xs text-[#687377] dark:text-[#939CA3] block">
                        {t.adminTotalTerms}
                      </span>
                      <p className="text-2xl font-bold mt-1 tabular-nums text-[#141B1D] dark:text-white">
                        {stats ? stats.totalTerms : loadingStats ? '...' : 0}
                      </p>
                    </div>

                    <div className="rounded-xl p-4 bg-[#0F4C5C]/8 dark:bg-[#2DD4BF]/10 border border-[#0F4C5C]/20">
                      <span className="text-xs text-[#0F4C5C] dark:text-[#2DD4BF] block font-medium">
                        {t.adminApprovedCount}
                      </span>
                      <p className="text-2xl font-bold mt-1 tabular-nums text-[#0F4C5C] dark:text-[#2DD4BF]">
                        {stats ? stats.approvedCount : loadingStats ? '...' : 0}
                      </p>
                    </div>

                    <div className="rounded-xl p-4 bg-[#9A7209]/10 dark:bg-[#EAB308]/10 border border-[#9A7209]/20">
                      <span className="text-xs text-[#9A7209] dark:text-[#EAB308] block font-medium">
                        {t.adminNeedsReviewCount}
                      </span>
                      <p className="text-2xl font-bold mt-1 tabular-nums text-[#9A7209] dark:text-[#EAB308]">
                        {stats ? stats.needsReviewCount : loadingStats ? '...' : 0}
                      </p>
                    </div>

                    <div className="rounded-xl p-4 bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/50">
                      <span className="text-xs text-rose-600 dark:text-rose-400 block font-medium">
                        {t.adminFlaggedCount}
                      </span>
                      <p className="text-2xl font-bold mt-1 tabular-nums text-rose-600 dark:text-rose-400">
                        {stats ? stats.flaggedCount : loadingStats ? '...' : 0}
                      </p>
                    </div>
                  </div>

                  {/* Category Breakdown Table */}
                  <div className="rounded-xl border border-[#E5E3DC] dark:border-[#2C3338] overflow-hidden">
                    <div className="p-4 bg-[#F3F2EE] dark:bg-[#22272B] border-b border-[#E5E3DC] dark:border-[#2C3338] flex items-center justify-between">
                      <h3 className="text-sm font-bold">Vocabulary Count per Discipline (9 Core)</h3>
                      <button
                        type="button"
                        onClick={fetchStats}
                        className="text-xs text-[#0F4C5C] dark:text-[#2DD4BF] hover:underline inline-flex items-center gap-1"
                      >
                        <RefreshCw className="w-3.5 h-3.5" />
                        <span>Refresh</span>
                      </button>
                    </div>
                    <div className="divide-y divide-[#E5E3DC] dark:divide-[#2C3338]">
                      {CATEGORY_LIST.map((cat) => {
                        const count = stats?.categoryBreakdown[cat.name] || 0;
                        return (
                          <div
                            key={cat.name}
                            className="p-3.5 flex items-center justify-between text-sm hover:bg-[#FAF9F6] dark:hover:bg-[#121517]"
                          >
                            <div className="flex items-center gap-2.5">
                              <span className="font-semibold">{cat.name}</span>
                              <span className="text-xs font-arabic text-[#687377] dark:text-[#939CA3]" dir="rtl">
                                ({cat.name_ar})
                              </span>
                            </div>
                            <span className="font-mono font-semibold tabular-nums text-xs bg-[#F3F2EE] dark:bg-[#22272B] px-2.5 py-1 rounded-md">
                              {count} entries
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 2: Import Vocabulary */}
              {activeTab === 'import' && (
                <div className="space-y-5">
                  <div>
                    <h3 className="text-base font-bold">{t.adminImportHeader}</h3>
                    <p className="text-xs text-[#4A5558] dark:text-[#C2C8CC] mt-1">
                      {t.adminImportDesc}
                    </p>
                  </div>

                  {/* Target Category Select */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs font-semibold block mb-1.5 text-[#687377] dark:text-[#939CA3]">
                        {t.adminImportTargetCat}
                      </label>
                      <select
                        value={selectedCategory}
                        onChange={(e) => {
                          setSelectedCategory(e.target.value as CategoryName);
                          setSelectedSubcategory('');
                        }}
                        className="w-full h-10 px-3 rounded-lg border border-[#E5E3DC] dark:border-[#2C3338] bg-[#FAF9F6] dark:bg-[#121517] text-sm"
                      >
                        {CATEGORY_LIST.map((c) => (
                          <option key={c.name} value={c.name}>
                            {c.name} ({c.name_ar})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="text-xs font-semibold block mb-1.5 text-[#687377] dark:text-[#939CA3]">
                        Subcategory (Optional)
                      </label>
                      <input
                        type="text"
                        value={selectedSubcategory}
                        onChange={(e) => setSelectedSubcategory(e.target.value)}
                        placeholder="e.g. Public Transit, Weapons, Court Proceedings"
                        className="w-full h-10 px-3 rounded-lg border border-[#E5E3DC] dark:border-[#2C3338] bg-[#FAF9F6] dark:bg-[#121517] text-sm"
                      />
                    </div>
                  </div>

                  {/* File Upload & Paste */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-semibold text-[#687377] dark:text-[#939CA3]">
                        {t.adminImportPasteLabel}
                      </label>
                      <label className="text-xs text-[#0F4C5C] dark:text-[#2DD4BF] hover:underline cursor-pointer inline-flex items-center gap-1">
                        <Upload className="w-3.5 h-3.5" />
                        <span>Upload File</span>
                        <input
                          type="file"
                          accept=".csv,.tsv,.txt,.json"
                          onChange={handleFileUpload}
                          className="hidden"
                        />
                      </label>
                    </div>

                    <textarea
                      rows={8}
                      value={pasteContent}
                      onChange={(e) => setPasteContent(e.target.value)}
                      placeholder={`Paste raw TSV/CSV with columns:\nEnglish Term\tArabic Term\tTransliteration\tEgyptian\tPlural\tPart of Speech\tDefinition EN\tDefinition AR\nOr JSON array of objects.`}
                      className="w-full p-3 rounded-xl border border-[#E5E3DC] dark:border-[#2C3338] bg-[#FAF9F6] dark:bg-[#121517] font-mono text-xs leading-relaxed"
                    />
                  </div>

                  {/* Action Buttons */}
                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      disabled={importing || !pasteContent.trim()}
                      onClick={() => handleImportSubmit(true)}
                      className="h-10 px-4 rounded-lg border border-[#0F4C5C] text-[#0F4C5C] dark:text-[#2DD4BF] hover:bg-[#0F4C5C]/10 text-xs font-semibold disabled:opacity-50"
                    >
                      {t.adminImportPreviewBtn}
                    </button>

                    <button
                      type="button"
                      disabled={importing || !pasteContent.trim()}
                      onClick={() => handleImportSubmit(false)}
                      className="h-10 px-5 rounded-lg bg-[#0F4C5C] hover:bg-[#0B3A47] text-white text-xs font-semibold disabled:opacity-50 inline-flex items-center gap-2"
                    >
                      <Upload className="w-4 h-4" />
                      <span>{importing ? 'Processing...' : t.adminImportSubmitBtn}</span>
                    </button>
                  </div>

                  {/* Error & Report Display */}
                  {importError && (
                    <div className="rounded-lg p-3 text-xs bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-red-700 dark:text-red-300">
                      {importError}
                    </div>
                  )}

                  {importReport && (
                    <div className="rounded-xl p-4 bg-[#F3F2EE] dark:bg-[#22272B] border border-[#E5E3DC] dark:border-[#2C3338] space-y-3">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-[#141B1D] dark:text-white flex items-center gap-2">
                        <CheckCircle className="w-4 h-4 text-emerald-600" />
                        <span>Import Engine Report</span>
                      </h4>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                        <div className="p-2.5 rounded-lg bg-white dark:bg-[#1A1E21] border border-[#E5E3DC] dark:border-[#2C3338]">
                          <span className="text-[#687377] dark:text-[#939CA3] block">Processed</span>
                          <span className="font-bold text-base">{importReport.totalProcessed}</span>
                        </div>
                        <div className="p-2.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 text-emerald-700 dark:text-emerald-400">
                          <span className="block">Imported / Added</span>
                          <span className="font-bold text-base">{importReport.importedCount}</span>
                        </div>
                        <div className="p-2.5 rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-200 text-amber-700 dark:text-amber-400">
                          <span className="block">Duplicates Detected</span>
                          <span className="font-bold text-base">{importReport.duplicatesCount}</span>
                        </div>
                        <div className="p-2.5 rounded-lg bg-rose-50 dark:bg-rose-950/30 border border-rose-200 text-rose-700 dark:text-rose-400">
                          <span className="block">Flagged for Review</span>
                          <span className="font-bold text-base">{importReport.flaggedCount}</span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* TAB 3: Review & Term Management */}
              {activeTab === 'manage' && (
                <div className="space-y-4">
                  {actionSuccess && (
                    <div className="rounded-lg p-2.5 text-xs bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 flex items-center justify-between">
                      <span>{actionSuccess}</span>
                      <button type="button" onClick={() => setActionSuccess(null)}>
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}

                  {/* Filter & Search Bar */}
                  <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
                    <div className="relative w-full sm:w-72">
                      <Search className="pointer-events-none absolute start-3 top-2.5 w-4 h-4 text-[#687377]" />
                      <input
                        type="search"
                        value={manageSearch}
                        onChange={(e) => setManageSearch(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') void fetchManageTerms();
                        }}
                        placeholder="Search English or Arabic..."
                        className="w-full h-9 ps-9 pe-3 rounded-lg border border-[#E5E3DC] dark:border-[#2C3338] bg-[#FAF9F6] dark:bg-[#121517] text-xs"
                      />
                    </div>

                    <div className="flex items-center gap-2 w-full sm:w-auto">
                      <select
                        value={manageFilterStatus}
                        onChange={(e) => {
                          setManageFilterStatus(e.target.value as any);
                          setTimeout(() => void fetchManageTerms(), 50);
                        }}
                        className="h-9 px-2.5 rounded-lg border border-[#E5E3DC] dark:border-[#2C3338] bg-[#FAF9F6] dark:bg-[#121517] text-xs font-medium"
                      >
                        <option value="all">All Statuses</option>
                        <option value="needs_review">Needs Review</option>
                        <option value="flagged">Flagged</option>
                        <option value="approved">Approved</option>
                      </select>

                      <button
                        type="button"
                        onClick={handleBulkApprove}
                        className="h-9 px-3 rounded-lg bg-[#0F4C5C] hover:bg-[#0B3A47] text-white text-xs font-semibold whitespace-nowrap"
                      >
                        {t.adminBulkApproveBtn}
                      </button>
                    </div>
                  </div>

                  {/* Table of Terms */}
                  <div className="rounded-xl border border-[#E5E3DC] dark:border-[#2C3338] overflow-hidden">
                    <div className="max-h-96 overflow-y-auto divide-y divide-[#E5E3DC] dark:divide-[#2C3338]">
                      {loadingTerms ? (
                        <div className="p-8 text-center text-xs text-[#687377]">
                          Loading records from SQLite...
                        </div>
                      ) : manageTerms.length === 0 ? (
                        <div className="p-8 text-center text-xs text-[#687377]">
                          No records match current filter.
                        </div>
                      ) : (
                        manageTerms.map((term) => (
                          <div
                            key={term.id}
                            className="p-3.5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs hover:bg-[#FAF9F6] dark:hover:bg-[#121517]"
                          >
                            <div className="space-y-0.5 min-w-0">
                              <div className="flex items-center gap-2">
                                <span className="font-semibold text-sm text-[#141B1D] dark:text-white">
                                  {term.english_term}
                                </span>
                                <span
                                  className="font-arabic text-base font-bold text-[#0F4C5C] dark:text-[#2DD4BF]"
                                  dir="rtl"
                                >
                                  {term.arabic_term}
                                </span>
                              </div>
                              <div className="text-[#687377] dark:text-[#939CA3] flex flex-wrap items-center gap-1.5">
                                <span>{term.category}</span>
                                {term.subcategory && (
                                  <>
                                    <span>·</span>
                                    <span>{term.subcategory}</span>
                                  </>
                                )}
                                {term.egyptian_arabic && (
                                  <>
                                    <span>·</span>
                                    <span className="text-[#0F4C5C] dark:text-[#2DD4BF]">
                                      🇪🇬 {term.egyptian_arabic}
                                    </span>
                                  </>
                                )}
                              </div>
                            </div>

                            {/* Action Buttons */}
                            <div className="flex items-center gap-1.5 shrink-0 self-end sm:self-auto">
                              {term.review_status !== 'approved' && (
                                <button
                                  type="button"
                                  onClick={() => handleUpdateStatus(term.id, 'approved')}
                                  className="h-7 px-2 rounded-md bg-emerald-600 hover:bg-emerald-700 text-white font-medium text-[11px]"
                                >
                                  Approve
                                </button>
                              )}

                              {term.review_status !== 'flagged' && (
                                <button
                                  type="button"
                                  onClick={() => handleUpdateStatus(term.id, 'flagged')}
                                  className="h-7 px-2 rounded-md border border-rose-300 dark:border-rose-900 text-rose-600 dark:text-rose-400 text-[11px] font-medium"
                                >
                                  Flag
                                </button>
                              )}

                              <button
                                type="button"
                                onClick={() => handleDeleteTerm(term.id, term.english_term)}
                                aria-label="Delete entry"
                                className="h-7 w-7 inline-flex items-center justify-center rounded-md text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 4: Export Database */}
              {activeTab === 'export' && (
                <div className="space-y-4 max-w-lg">
                  <h3 className="text-base font-bold">Export Vocabulary Database</h3>
                  <p className="text-xs text-[#4A5558] dark:text-[#C2C8CC] leading-relaxed">
                    Download the entire terminology collection stored in SQLite. Exported files
                    preserve vocalized Standard Arabic, Egyptian colloquial variations, verb form
                    conjugations, and source notes.
                  </p>

                  <div className="pt-2 flex flex-wrap gap-3">
                    <a
                      href="/api/export?format=csv"
                      download="mawrid_arabic_terminology.csv"
                      className="h-11 px-5 rounded-xl bg-[#0F4C5C] hover:bg-[#0B3A47] text-white text-xs font-semibold inline-flex items-center gap-2 transition-colors"
                    >
                      <Download className="w-4 h-4" />
                      <span>{t.adminExportCsvBtn}</span>
                    </a>

                    <a
                      href="/api/export?format=json"
                      download="mawrid_arabic_terminology.json"
                      className="h-11 px-5 rounded-xl border border-[#E5E3DC] dark:border-[#2C3338] bg-[#FAF9F6] dark:bg-[#121517] hover:border-[#0F4C5C] text-xs font-semibold inline-flex items-center gap-2 transition-colors"
                    >
                      <FileText className="w-4 h-4" />
                      <span>{t.adminExportJsonBtn}</span>
                    </a>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
