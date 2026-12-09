import { FormEvent, useEffect, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle,
  Database,
  Download,
  Edit3,
  FileText,
  FolderPlus,
  History,
  Key,
  Layers,
  Lock,
  LogOut,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  ShieldCheck,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { SPECIALIZED_DISCIPLINES } from '../data/disciplinesData.ts';
import { CATEGORY_LIST } from '../data/glossaryData.ts';
import { UIStrings } from '../data/i18n.ts';
import {
  createAdminCategory,
  deleteAdminCategory,
  fetchCategories,
  fetchTermRevisions,
  rollbackTerm,
  updateAdminCategory,
  updateAdminTerm,
} from '../services/api.ts';
import {
  CategoryName,
  CategoryRecord,
  ImportReport,
  ReviewStatus,
  TermEntry,
  TermRevision,
  TermScope,
} from '../types/glossary.ts';

interface AdminStats {
  totalTerms: number;
  specializedCount?: number;
  approvedCount: number;
  needsReviewCount: number;
  flaggedCount: number;
  disciplineCounts?: Record<string, number>;
  categoryBreakdown: Record<string, number>;
}

interface AdminPageProps {
  t: UIStrings;
  adminToken: string | null;
  onAuthTokenChange: (token: string | null) => void;
  onBackToPublic: () => void;
  onDataChanged?: () => void;
}

export function AdminPage({
  t,
  adminToken,
  onAuthTokenChange,
  onBackToPublic,
  onDataChanged,
}: AdminPageProps) {
  const [configState, setConfigState] = useState<'loading' | 'unconfigured' | 'configured'>('loading');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [authSubmitting, setAuthSubmitting] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<'stats' | 'categories' | 'import' | 'manage' | 'export'>('stats');

  // Stats & dynamic categories state
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [loadingStats, setLoadingStats] = useState(false);
  const [categories, setCategories] = useState<CategoryRecord[]>(SPECIALIZED_DISCIPLINES);
  const [loadingCategories, setLoadingCategories] = useState(false);

  // Category CRUD state
  const [newCatEn, setNewCatEn] = useState('');
  const [newCatAr, setNewCatAr] = useState('');
  const [newCatFr, setNewCatFr] = useState('');
  const [newCatEs, setNewCatEs] = useState('');
  const [newCatDescEn, setNewCatDescEn] = useState('');
  const [newCatDescAr, setNewCatDescAr] = useState('');
  const [newCatSubs, setNewCatSubs] = useState('');
  const [savingCategory, setSavingCategory] = useState(false);
  const [editingCat, setEditingCat] = useState<CategoryRecord | null>(null);
  const [editCatSubsText, setEditCatSubsText] = useState('');
  const [confirmDeleteCatId, setConfirmDeleteCatId] = useState<string | null>(null);

  // Import state
  const [pasteContent, setPasteContent] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<CategoryName>('Technology and Artificial Intelligence');
  const [selectedSubcategory, setSelectedSubcategory] = useState('');
  const [importing, setImporting] = useState(false);
  const [importReport, setImportReport] = useState<ImportReport | null>(null);
  const [importError, setImportError] = useState<string | null>(null);

  // Manage terms state
  const [manageTerms, setManageTerms] = useState<TermEntry[]>([]);
  const [loadingTerms, setLoadingTerms] = useState(false);
  const [manageFilterStatus, setManageFilterStatus] = useState<ReviewStatus | 'all'>('all');
  const [manageSearch, setManageSearch] = useState('');
  const [actionBanner, setActionBanner] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [confirmBulkApprove, setConfirmBulkApprove] = useState(false);
  const [exportingFormat, setExportingFormat] = useState<'csv' | 'json' | null>(null);

  // Create new term inline form state
  const [showCreateTermForm, setShowCreateTermForm] = useState(false);
  const [creatingTerm, setCreatingTerm] = useState(false);
  const [newTermDraft, setNewTermDraft] = useState({
    english_term: '',
    arabic_term: '',
    transliteration: '',
    egyptian_arabic: '',
    fr: '',
    es: '',
    discipline: 'Technology and Artificial Intelligence',
    subcategory: '',
    term_scope: 'specialized' as TermScope,
    definition_en: '',
    definition_ar: '',
    detailed_explanation: '',
    source_reference: '',
    verified_at: new Date().toISOString().slice(0, 10),
  });

  // Edit & Revision History modal state
  const [editingTerm, setEditingTerm] = useState<TermEntry | null>(null);
  const [editDraft, setEditDraft] = useState<Partial<TermEntry> & { revision_reason?: string }>({});
  const [revisions, setRevisions] = useState<TermRevision[]>([]);
  const [loadingRevisions, setLoadingRevisions] = useState(false);
  const [savingEdit, setSavingEdit] = useState(false);

  const isAuthenticated = Boolean(adminToken);

  useEffect(() => {
    async function checkAdminStatus() {
      try {
        const res = await fetch('/api/admin/status');
        if (res.ok) {
          const data = await res.json();
          setConfigState(data.configured ? 'configured' : 'unconfigured');
        } else {
          setConfigState('configured');
        }
      } catch {
        setConfigState('configured');
      }
    }
    void checkAdminStatus();
  }, []);

  useEffect(() => {
    if (!adminToken) return;
    let active = true;

    async function verifyAndLoad() {
      try {
        const verifyRes = await fetch('/api/admin/verify', {
          headers: { Authorization: `Bearer ${adminToken}` },
        });
        if (!verifyRes.ok) {
          if (active) onAuthTokenChange(null);
          return;
        }
        if (active) {
          void fetchStats();
          void loadAdminCategories();
          void fetchManageTerms();
        }
      } catch {
        if (active) onAuthTokenChange(null);
      }
    }

    void verifyAndLoad();
    return () => {
      active = false;
    };
  }, [adminToken]);

  async function handleSetupSubmit(e: FormEvent) {
    e.preventDefault();
    setAuthError(null);

    if (password.trim().length < 8) {
      setAuthError('Administrator password must be at least 8 characters long.');
      return;
    }
    if (password.trim() !== confirmPassword.trim()) {
      setAuthError('Passwords do not match.');
      return;
    }

    setAuthSubmitting(true);
    try {
      const res = await fetch('/api/admin/setup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: password.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Could not save administrator password.');
      }
      setConfigState('configured');
      setPassword('');
      setConfirmPassword('');
      onAuthTokenChange(data.token);
    } catch (err: any) {
      setAuthError(err.message || 'Setup failed.');
    } finally {
      setAuthSubmitting(false);
    }
  }

  async function handleLoginSubmit(e: FormEvent) {
    e.preventDefault();
    setAuthError(null);
    if (!password.trim()) {
      setAuthError('Please enter your administrator password.');
      return;
    }

    setAuthSubmitting(true);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: password.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Incorrect administrator password.');
      }
      setPassword('');
      onAuthTokenChange(data.token);
    } catch (err: any) {
      setAuthError(err.message || 'Authentication failed.');
    } finally {
      setAuthSubmitting(false);
    }
  }

  async function handleLogout() {
    if (adminToken) {
      try {
        await fetch('/api/admin/logout', {
          method: 'POST',
          headers: { Authorization: `Bearer ${adminToken}` },
        });
      } catch {
        // ignore network error on logout
      }
    }
    onAuthTokenChange(null);
    setStats(null);
    setManageTerms([]);
  }

  function handleUnauthorized() {
    onAuthTokenChange(null);
    setAuthError('Your administrator session expired. Please sign in again.');
  }

  async function fetchStats() {
    if (!adminToken) return;
    setLoadingStats(true);
    try {
      const res = await fetch('/api/stats', {
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      if (res.status === 401) {
        handleUnauthorized();
        return;
      }
      if (res.ok) {
        const data = await res.json();
        setStats(data);
      }
    } catch {
      // ignore
    } finally {
      setLoadingStats(false);
    }
  }

  async function loadAdminCategories() {
    setLoadingCategories(true);
    try {
      const res = await fetchCategories(true);
      if (Array.isArray(res.categories) && res.categories.length > 0) {
        setCategories(res.categories);
      }
    } catch {
      // keep fallback
    } finally {
      setLoadingCategories(false);
    }
  }

  async function handleCreateCategorySubmit(e: FormEvent) {
    e.preventDefault();
    if (!adminToken || savingCategory) return;
    if (!newCatEn.trim() || !newCatAr.trim()) {
      setActionBanner({ type: 'error', text: 'Both English and Arabic names are required.' });
      return;
    }
    setSavingCategory(true);
    try {
      const subs = newCatSubs
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      const res = await createAdminCategory(
        {
          name_en: newCatEn.trim(),
          name_ar: newCatAr.trim(),
          name_fr: newCatFr.trim() || undefined,
          name_es: newCatEs.trim() || undefined,
          description_en: newCatDescEn.trim(),
          description_ar: newCatDescAr.trim(),
          subcategories: subs,
        },
        adminToken
      );
      setNewCatEn('');
      setNewCatAr('');
      setNewCatFr('');
      setNewCatEs('');
      setNewCatDescEn('');
      setNewCatDescAr('');
      setNewCatSubs('');
      setActionBanner({
        type: 'success',
        text: `Added discipline "${res.category.name_en}".`,
      });
      await loadAdminCategories();
      if (onDataChanged) onDataChanged();
    } catch (err: any) {
      setActionBanner({ type: 'error', text: err.message || 'Could not create discipline.' });
    } finally {
      setSavingCategory(false);
    }
  }

  async function handleSaveCategoryEdit(e: FormEvent) {
    e.preventDefault();
    if (!adminToken || !editingCat || savingCategory) return;
    setSavingCategory(true);
    try {
      const subs = editCatSubsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      const res = await updateAdminCategory(
        editingCat.id,
        {
          name_en: editingCat.name_en,
          name_ar: editingCat.name_ar,
          name_fr: editingCat.name_fr,
          name_es: editingCat.name_es,
          description_en: editingCat.description_en,
          description_ar: editingCat.description_ar,
          subcategories: subs,
        },
        adminToken
      );
      setEditingCat(null);
      setActionBanner({
        type: 'success',
        text: `Updated discipline "${res.category.name_en}".`,
      });
      await loadAdminCategories();
      if (onDataChanged) onDataChanged();
    } catch (err: any) {
      setActionBanner({ type: 'error', text: err.message || 'Could not update discipline.' });
    } finally {
      setSavingCategory(false);
    }
  }

  async function handleDeleteCategory(id: string, name: string) {
    if (!adminToken) return;
    try {
      await deleteAdminCategory(id, adminToken);
      setConfirmDeleteCatId(null);
      setActionBanner({ type: 'success', text: `Deleted category "${name}".` });
      await loadAdminCategories();
      if (onDataChanged) onDataChanged();
    } catch (err: any) {
      setActionBanner({ type: 'error', text: err.message || 'Could not delete category.' });
    }
  }

  async function handleCreateTermSubmit(e: FormEvent) {
    e.preventDefault();
    if (!adminToken || creatingTerm) return;
    if (!newTermDraft.english_term.trim() || !newTermDraft.arabic_term.trim()) {
      setActionBanner({ type: 'error', text: 'English term and Arabic term are required.' });
      return;
    }
    setCreatingTerm(true);
    try {
      const res = await fetch('/api/terms', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({
          english_term: newTermDraft.english_term.trim(),
          arabic_term: newTermDraft.arabic_term.trim(),
          transliteration: newTermDraft.transliteration.trim(),
          egyptian_arabic: newTermDraft.egyptian_arabic.trim() || undefined,
          category: newTermDraft.discipline,
          discipline: newTermDraft.discipline,
          subcategory: newTermDraft.subcategory.trim(),
          term_scope: newTermDraft.term_scope,
          multilingual_equivalents: {
            fr: newTermDraft.fr.trim() || undefined,
            es: newTermDraft.es.trim() || undefined,
          },
          definition_en: newTermDraft.definition_en.trim(),
          definition_ar: newTermDraft.definition_ar.trim(),
          detailed_explanation: newTermDraft.detailed_explanation.trim() || undefined,
          source_reference: newTermDraft.source_reference.trim() || undefined,
          verified_at: newTermDraft.verified_at.trim() || undefined,
          review_status: 'approved',
        }),
      });
      if (res.status === 401) {
        handleUnauthorized();
        return;
      }
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Could not create terminology entry.');
      }
      setActionBanner({
        type: 'success',
        text: `Added terminology entry "${data.english_term}" (${data.arabic_term}).`,
      });
      setNewTermDraft({
        english_term: '',
        arabic_term: '',
        transliteration: '',
        egyptian_arabic: '',
        fr: '',
        es: '',
        discipline: newTermDraft.discipline,
        subcategory: '',
        term_scope: 'specialized',
        definition_en: '',
        definition_ar: '',
        detailed_explanation: '',
        source_reference: '',
        verified_at: new Date().toISOString().slice(0, 10),
      });
      setShowCreateTermForm(false);
      void fetchStats();
      void loadAdminCategories();
      void fetchManageTerms();
      if (onDataChanged) onDataChanged();
    } catch (err: any) {
      setActionBanner({ type: 'error', text: err.message || 'Could not add entry.' });
    } finally {
      setCreatingTerm(false);
    }
  }

  async function fetchManageTerms(statusOverride?: ReviewStatus | 'all') {
    setLoadingTerms(true);
    try {
      const params = new URLSearchParams();
      const targetStatus = statusOverride ?? manageFilterStatus;
      if (targetStatus !== 'all') {
        params.set('reviewStatus', targetStatus);
      }
      if (manageSearch.trim()) {
        params.set('q', manageSearch.trim());
      }
      params.set('limit', '150');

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
    if (!adminToken) return;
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
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({
          rawContent: pasteContent,
          targetCategory: selectedCategory,
          defaultSubcategory: selectedSubcategory || undefined,
          auditOnly,
        }),
      });

      if (res.status === 401) {
        handleUnauthorized();
        return;
      }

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
    if (!adminToken) return;
    try {
      const res = await fetch(`/api/terms/${id}/status`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({ status }),
      });
      if (res.status === 401) {
        handleUnauthorized();
        return;
      }
      if (res.ok) {
        setManageTerms((prev) =>
          prev.map((item) => (item.id === id ? { ...item, review_status: status } : item))
        );
        setActionBanner({ type: 'success', text: `Entry status updated to "${status}".` });
        void fetchStats();
        if (onDataChanged) onDataChanged();
      } else {
        const err = await res.json();
        setActionBanner({ type: 'error', text: err.error || 'Could not update entry status.' });
      }
    } catch (err: any) {
      setActionBanner({ type: 'error', text: err.message || 'Network error updating status.' });
    }
  }

  async function openEditTermModal(term: TermEntry) {
    if (!adminToken) return;
    setEditingTerm(term);
    setEditDraft({
      english_term: term.english_term,
      arabic_term: term.arabic_term,
      transliteration: term.transliteration,
      discipline: term.discipline || term.category,
      category: term.category,
      subcategory: term.subcategory || '',
      term_scope: term.term_scope || 'specialized',
      egyptian_arabic: term.egyptian_arabic || '',
      egyptian_transliteration: term.egyptian_transliteration || '',
      multilingual_equivalents: {
        fr: term.multilingual_equivalents?.fr || '',
        es: term.multilingual_equivalents?.es || '',
      },
      definition_en: term.definition_en || '',
      definition_ar: term.definition_ar || '',
      detailed_explanation: term.detailed_explanation || '',
      example_en: term.example_en || '',
      example_ar: term.example_ar || '',
      literal_translation: term.literal_translation || '',
      natural_standard_arabic: term.natural_standard_arabic || '',
      natural_egyptian_arabic: term.natural_egyptian_arabic || '',
      linguistic_context: term.linguistic_context || '',
      usage_notes: term.usage_notes || '',
      source_notes: term.source_notes || '',
      source_reference: term.source_reference || '',
      verified_at: term.verified_at || '',
      review_status: term.review_status,
      revision_reason: '',
    });
    setRevisions([]);
    setLoadingRevisions(true);
    try {
      const data = await fetchTermRevisions(term.id, adminToken);
      setRevisions(data.revisions || []);
    } catch {
      setRevisions([]);
    } finally {
      setLoadingRevisions(false);
    }
  }

  async function handleSaveEdit(e: FormEvent) {
    e.preventDefault();
    if (!adminToken || !editingTerm || savingEdit) return;
    setSavingEdit(true);
    try {
      const updated = await updateAdminTerm(editingTerm.id, editDraft, adminToken);
      setManageTerms((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
      setEditingTerm(updated);
      const revData = await fetchTermRevisions(updated.id, adminToken);
      setRevisions(revData.revisions || []);
      setActionBanner({
        type: 'success',
        text: `Saved updates for "${updated.english_term}" (previous state backed up in revisions).`,
      });
      void fetchStats();
      void loadAdminCategories();
      if (onDataChanged) onDataChanged();
    } catch (err: any) {
      setActionBanner({ type: 'error', text: err.message || 'Could not save changes.' });
    } finally {
      setSavingEdit(false);
    }
  }

  async function handleRollbackRevision(revisionId: number) {
    if (!adminToken || !editingTerm || savingEdit) return;
    setSavingEdit(true);
    try {
      const res = await rollbackTerm(editingTerm.id, revisionId, adminToken);
      setManageTerms((prev) => prev.map((item) => (item.id === res.term.id ? res.term : item)));
      setEditingTerm(res.term);
      setEditDraft({
        english_term: res.term.english_term,
        arabic_term: res.term.arabic_term,
        transliteration: res.term.transliteration,
        discipline: res.term.discipline || res.term.category,
        category: res.term.category,
        subcategory: res.term.subcategory || '',
        term_scope: res.term.term_scope || 'specialized',
        egyptian_arabic: res.term.egyptian_arabic || '',
        egyptian_transliteration: res.term.egyptian_transliteration || '',
        multilingual_equivalents: {
          fr: res.term.multilingual_equivalents?.fr || '',
          es: res.term.multilingual_equivalents?.es || '',
        },
        definition_en: res.term.definition_en || '',
        definition_ar: res.term.definition_ar || '',
        detailed_explanation: res.term.detailed_explanation || '',
        example_en: res.term.example_en || '',
        example_ar: res.term.example_ar || '',
        literal_translation: res.term.literal_translation || '',
        natural_standard_arabic: res.term.natural_standard_arabic || '',
        natural_egyptian_arabic: res.term.natural_egyptian_arabic || '',
        linguistic_context: res.term.linguistic_context || '',
        usage_notes: res.term.usage_notes || '',
        source_notes: res.term.source_notes || '',
        source_reference: res.term.source_reference || '',
        verified_at: res.term.verified_at || '',
        review_status: res.term.review_status,
        revision_reason: '',
      });
      setRevisions(res.revisions || []);
      setActionBanner({
        type: 'success',
        text: `Rolled back "${res.term.english_term}" to revision #${revisionId}.`,
      });
      void fetchStats();
      void loadAdminCategories();
      if (onDataChanged) onDataChanged();
    } catch (err: any) {
      setActionBanner({ type: 'error', text: err.message || 'Rollback failed.' });
    } finally {
      setSavingEdit(false);
    }
  }

  async function handleDeleteTerm(id: string, termName: string) {
    if (!adminToken) return;
    try {
      const res = await fetch(`/api/terms/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      if (res.status === 401) {
        handleUnauthorized();
        return;
      }
      if (res.ok) {
        setManageTerms((prev) => prev.filter((item) => item.id !== id));
        setConfirmDeleteId(null);
        setActionBanner({ type: 'success', text: `Deleted "${termName}" from the database.` });
        void fetchStats();
        if (onDataChanged) onDataChanged();
      } else {
        const err = await res.json();
        setActionBanner({ type: 'error', text: err.error || 'Failed to delete entry.' });
      }
    } catch (err: any) {
      setActionBanner({ type: 'error', text: err.message || 'Error deleting entry.' });
    }
  }

  async function handleBulkApprove() {
    if (!adminToken) return;
    setConfirmBulkApprove(false);
    try {
      const pendingTerms = manageTerms.filter((item) => item.review_status === 'needs_review');
      if (pendingTerms.length === 0) {
        setActionBanner({ type: 'success', text: 'No pending entries in the current list.' });
        return;
      }
      for (const item of pendingTerms) {
        const res = await fetch(`/api/terms/${item.id}/status`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${adminToken}`,
          },
          body: JSON.stringify({ status: 'approved' }),
        });
        if (res.status === 401) {
          handleUnauthorized();
          return;
        }
      }
      setActionBanner({
        type: 'success',
        text: `Approved ${pendingTerms.length} pending entries.`,
      });
      void fetchStats();
      void fetchManageTerms();
      if (onDataChanged) onDataChanged();
    } catch {
      setActionBanner({ type: 'error', text: 'Could not complete bulk approval.' });
    }
  }

  async function handleExportDownload(format: 'csv' | 'json') {
    if (!adminToken) return;
    setExportingFormat(format);
    setActionBanner(null);
    try {
      const res = await fetch(`/api/export?format=${format}`, {
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      if (res.status === 401) {
        handleUnauthorized();
        return;
      }
      if (!res.ok) {
        throw new Error('Failed to export terminology database.');
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `mawrid_arabic_terminology.${format}`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    } catch (err: any) {
      setActionBanner({ type: 'error', text: err.message || 'Export failed.' });
    } finally {
      setExportingFormat(null);
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F7FAFE] dark:bg-[#0D1622] text-[#263445] dark:text-[#F1F5F9]">
      {/* Dedicated Top Bar */}
      <header className="sticky top-0 z-40 border-b border-[#D6E4F0] dark:border-[#233852] bg-white/95 dark:bg-[#132030]/95 backdrop-blur-sm">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onBackToPublic}
              className="h-9 px-3 rounded-lg border border-[#D6E4F0] dark:border-[#233852] bg-[#EAF4FF] dark:bg-[#1A2B40] text-xs font-semibold text-[#123B5D] dark:text-[#60A5FA] hover:border-[#1769AA] inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Return to Public Site</span>
            </button>

            <div className="flex items-center gap-2 min-w-0">
              <Database className="w-4 h-4 text-[#1769AA] dark:text-[#38BDF8] shrink-0" />
              <div className="truncate">
                <h1 className="text-sm sm:text-base font-bold text-[#123B5D] dark:text-white truncate">
                  {t.adminTitle}
                </h1>
              </div>
            </div>
          </div>

          {isAuthenticated && (
            <button
              type="button"
              onClick={() => void handleLogout()}
              className="h-9 px-3 text-xs font-semibold rounded-lg border border-[#D6E4F0] dark:border-[#233852] bg-white dark:bg-[#0D1622] text-[#263445] dark:text-[#CBD5E1] hover:border-[#1769AA] inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>{t.adminLogoutBtn}</span>
            </button>
          )}
        </div>
      </header>

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-8">
        {!isAuthenticated ? (
          <div className="max-w-md mx-auto mt-8 rounded-2xl bg-white dark:bg-[#132030] border border-[#D6E4F0] dark:border-[#233852] shadow-sm p-6 sm:p-8 space-y-6">
            <div className="flex flex-col items-center text-center space-y-3">
              <div className="w-12 h-12 rounded-xl bg-[#EAF4FF] dark:bg-[#1A2B40] text-[#1769AA] dark:text-[#38BDF8] flex items-center justify-center">
                {configState === 'unconfigured' ? (
                  <ShieldCheck className="w-6 h-6" />
                ) : (
                  <Lock className="w-6 h-6" />
                )}
              </div>

              {configState === 'loading' ? (
                <p className="text-sm text-[#526377] dark:text-[#94A3B8]">
                  Checking administrator setup...
                </p>
              ) : configState === 'unconfigured' ? (
                <>
                  <h2 className="text-xl font-bold text-[#123B5D] dark:text-white">
                    Create Administrator Password
                  </h2>
                  <p className="text-xs text-[#526377] dark:text-[#94A3B8] leading-relaxed">
                    Set a private password (at least 8 characters) to lock this administration console.
                  </p>
                </>
              ) : (
                <>
                  <h2 className="text-xl font-bold text-[#123B5D] dark:text-white">
                    Administrator Sign In
                  </h2>
                  <p className="text-xs text-[#526377] dark:text-[#94A3B8] leading-relaxed">
                    {t.adminPasscodePrompt}
                  </p>
                </>
              )}
            </div>

            {configState === 'unconfigured' ? (
              <form onSubmit={handleSetupSubmit} className="space-y-3.5">
                <div>
                  <label className="block text-xs font-semibold text-[#435568] dark:text-[#CBD5E1] mb-1">
                    New Password
                  </label>
                  <div className="relative">
                    <Key className="pointer-events-none absolute start-3 top-3 w-4 h-4 text-[#526377]" />
                    <input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Minimum 8 characters..."
                      autoFocus
                      className="w-full h-10 ps-9 pe-3 rounded-lg border border-[#D6E4F0] dark:border-[#233852] bg-[#F7FAFE] dark:bg-[#0D1622] text-sm focus:outline-none focus:border-[#1769AA]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#435568] dark:text-[#CBD5E1] mb-1">
                    Confirm Password
                  </label>
                  <div className="relative">
                    <Key className="pointer-events-none absolute start-3 top-3 w-4 h-4 text-[#526377]" />
                    <input
                      type="password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Re-enter password..."
                      className="w-full h-10 ps-9 pe-3 rounded-lg border border-[#D6E4F0] dark:border-[#233852] bg-[#F7FAFE] dark:bg-[#0D1622] text-sm focus:outline-none focus:border-[#1769AA]"
                    />
                  </div>
                </div>

                {authError && (
                  <p role="alert" className="text-xs text-red-600 dark:text-red-400 font-medium">
                    {authError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={authSubmitting}
                  className="w-full h-10 rounded-lg bg-[#16A34A] hover:bg-[#15803D] disabled:opacity-60 text-white text-sm font-semibold transition-colors"
                >
                  {authSubmitting ? 'Saving...' : 'Save Password & Enter Console'}
                </button>
              </form>
            ) : configState === 'configured' ? (
              <form onSubmit={handleLoginSubmit} className="space-y-3.5">
                <div className="relative">
                  <Key className="pointer-events-none absolute start-3 top-3 w-4 h-4 text-[#526377]" />
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={t.adminPasscodePlaceholder}
                    autoFocus
                    className="w-full h-10 ps-9 pe-3 rounded-lg border border-[#D6E4F0] dark:border-[#233852] bg-[#F7FAFE] dark:bg-[#0D1622] text-sm focus:outline-none focus:border-[#1769AA]"
                  />
                </div>

                {authError && (
                  <p role="alert" className="text-xs text-red-600 dark:text-red-400 font-medium">
                    {authError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={authSubmitting}
                  className="w-full h-10 rounded-lg bg-[#16A34A] hover:bg-[#15803D] disabled:opacity-60 text-white text-sm font-semibold transition-colors"
                >
                  {authSubmitting ? 'Signing in...' : t.adminLoginBtn}
                </button>
              </form>
            ) : null}
          </div>
        ) : (
          <div className="rounded-2xl bg-white dark:bg-[#132030] border border-[#D6E4F0] dark:border-[#233852] shadow-sm overflow-hidden">
            {/* Sub-header */}
            <div className="px-6 py-4 border-b border-[#D6E4F0] dark:border-[#233852] bg-[#EAF4FF]/60 dark:bg-[#1A2B40]/60">
              <p className="text-xs text-[#435568] dark:text-[#CBD5E1]">{t.adminSubtitle}</p>
            </div>

            {/* Tabs */}
            <div className="px-6 border-b border-[#D6E4F0] dark:border-[#233852] flex items-center gap-4 overflow-x-auto bg-white dark:bg-[#132030]">
              {(
                [
                  { id: 'stats', label: t.adminTabStats },
                  { id: 'categories', label: t.adminTabCategories },
                  { id: 'import', label: t.adminTabImport },
                  { id: 'manage', label: t.adminTabManage },
                  { id: 'export', label: t.adminTabExport },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`py-3.5 px-2 text-xs font-semibold border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                    activeTab === tab.id
                      ? 'border-[#1769AA] dark:border-[#38BDF8] text-[#1769AA] dark:text-[#38BDF8]'
                      : 'border-transparent text-[#526377] dark:text-[#94A3B8] hover:text-[#123B5D] dark:hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="p-6 space-y-6">
              {actionBanner && (
                <div
                  className={`rounded-lg p-3 text-xs flex items-center justify-between border ${
                    actionBanner.type === 'success'
                      ? 'bg-[#16A34A]/10 text-[#15803D] dark:text-[#4ADE80] border-[#16A34A]/30'
                      : 'bg-rose-50 dark:bg-rose-950/30 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-900'
                  }`}
                >
                  <span>{actionBanner.text}</span>
                  <button type="button" onClick={() => setActionBanner(null)}>
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}

              {/* TAB 1: Stats */}
              {activeTab === 'stats' && (
                <div className="space-y-6">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    <div className="rounded-xl p-4 bg-[#EAF4FF]/70 dark:bg-[#1A2B40] border border-[#D6E4F0] dark:border-[#233852]">
                      <span className="text-xs text-[#526377] dark:text-[#94A3B8] block">
                        {t.adminTotalTerms}
                      </span>
                      <p className="text-2xl font-bold mt-1 tabular-nums text-[#123B5D] dark:text-white">
                        {stats ? stats.totalTerms : loadingStats ? '...' : 0}
                      </p>
                      {stats?.specializedCount !== undefined && (
                        <span className="text-[11px] text-[#1769AA] dark:text-[#38BDF8] mt-0.5 block tabular-nums">
                          {stats.specializedCount} specialised terms
                        </span>
                      )}
                    </div>

                    <div className="rounded-xl p-4 bg-[#16A34A]/8 dark:bg-[#22C55E]/10 border border-[#16A34A]/25">
                      <span className="text-xs text-[#15803D] dark:text-[#4ADE80] block font-medium">
                        {t.adminApprovedCount}
                      </span>
                      <p className="text-2xl font-bold mt-1 tabular-nums text-[#15803D] dark:text-[#4ADE80]">
                        {stats ? stats.approvedCount : loadingStats ? '...' : 0}
                      </p>
                    </div>

                    <div className="rounded-xl p-4 bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/50">
                      <span className="text-xs text-amber-800 dark:text-amber-300 block font-medium">
                        {t.adminNeedsReviewCount}
                      </span>
                      <p className="text-2xl font-bold mt-1 tabular-nums text-amber-800 dark:text-amber-300">
                        {stats ? stats.needsReviewCount : loadingStats ? '...' : 0}
                      </p>
                    </div>

                    <div className="rounded-xl p-4 bg-rose-50 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-900/50">
                      <span className="text-xs text-rose-700 dark:text-rose-300 block font-medium">
                        {t.adminFlaggedCount}
                      </span>
                      <p className="text-2xl font-bold mt-1 tabular-nums text-rose-700 dark:text-rose-300">
                        {stats ? stats.flaggedCount : loadingStats ? '...' : 0}
                      </p>
                    </div>
                  </div>

                  {/* Academic & Professional Disciplines Breakdown */}
                  <div className="rounded-xl border border-[#D6E4F0] dark:border-[#233852] overflow-hidden">
                    <div className="p-4 bg-[#EAF4FF]/60 dark:bg-[#1A2B40] border-b border-[#D6E4F0] dark:border-[#233852] flex items-center justify-between">
                      <h3 className="text-sm font-bold text-[#123B5D] dark:text-white">
                        Specialised Terminology by Academic Discipline
                      </h3>
                      <button
                        type="button"
                        onClick={() => {
                          void fetchStats();
                          void loadAdminCategories();
                        }}
                        className="text-xs text-[#1769AA] dark:text-[#38BDF8] hover:underline inline-flex items-center gap-1"
                      >
                        <RefreshCw className="w-3.5 h-3.5" />
                        <span>Refresh</span>
                      </button>
                    </div>
                    <div className="divide-y divide-[#D6E4F0] dark:divide-[#233852]">
                      {categories.map((cat) => {
                        const count = stats?.disciplineCounts?.[cat.name_en] ?? cat.term_count ?? 0;
                        return (
                          <div
                            key={cat.id}
                            className="p-3.5 flex items-center justify-between text-sm hover:bg-[#F7FAFE] dark:hover:bg-[#0D1622]"
                          >
                            <div className="flex items-center gap-2.5 flex-wrap">
                              <span className="font-semibold">{cat.name_en}</span>
                              <span className="text-xs font-arabic text-[#526377] dark:text-[#94A3B8]" dir="rtl">
                                ({cat.name_ar})
                              </span>
                            </div>
                            <span className="font-mono font-semibold tabular-nums text-xs text-[#1769AA] dark:text-[#38BDF8]">
                              {count} specialised terms
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Legacy Lexicon Source Breakdown */}
                  <div className="rounded-xl border border-[#D6E4F0] dark:border-[#233852] overflow-hidden">
                    <div className="p-4 bg-[#F7FAFE] dark:bg-[#0D1622] border-b border-[#D6E4F0] dark:border-[#233852]">
                      <h3 className="text-sm font-bold text-[#123B5D] dark:text-white">
                        Core Lexicon Collections (Preserved Source Categories)
                      </h3>
                    </div>
                    <div className="divide-y divide-[#D6E4F0] dark:divide-[#233852]">
                      {CATEGORY_LIST.map((cat) => {
                        const count = stats?.categoryBreakdown[cat.name] || 0;
                        return (
                          <div
                            key={cat.name}
                            className="p-3.5 flex items-center justify-between text-sm hover:bg-[#F7FAFE] dark:hover:bg-[#0D1622]"
                          >
                            <div className="flex items-center gap-2.5">
                              <span className="font-medium">{cat.name}</span>
                              <span className="text-xs font-arabic text-[#526377] dark:text-[#94A3B8]" dir="rtl">
                                ({cat.name_ar})
                              </span>
                            </div>
                            <span className="font-mono font-semibold tabular-nums text-xs text-[#526377] dark:text-[#94A3B8]">
                              {count} entries
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {/* TAB: Dynamic Disciplines & Categories Management */}
              {activeTab === 'categories' && (
                <div className="space-y-6">
                  <div className="rounded-xl border border-[#D6E4F0] dark:border-[#233852] p-5 bg-[#F7FAFE]/70 dark:bg-[#0D1622]/60 space-y-4">
                    <div className="flex items-center gap-2">
                      <FolderPlus className="w-4 h-4 text-[#1769AA] dark:text-[#38BDF8]" />
                      <h3 className="text-sm font-bold text-[#123B5D] dark:text-white">
                        Add Academic Discipline or Subfield Category
                      </h3>
                    </div>

                    <form onSubmit={handleCreateCategorySubmit} className="space-y-3 text-xs">
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                        <div>
                          <label className="font-semibold block mb-1">English Name *</label>
                          <input
                            type="text"
                            required
                            value={newCatEn}
                            onChange={(e) => setNewCatEn(e.target.value)}
                            placeholder="e.g. Maritime Law"
                            className="w-full h-9 px-3 rounded-lg border border-[#D6E4F0] dark:border-[#233852] bg-white dark:bg-[#132030]"
                          />
                        </div>
                        <div>
                          <label className="font-semibold block mb-1">Arabic Name *</label>
                          <input
                            type="text"
                            required
                            dir="rtl"
                            value={newCatAr}
                            onChange={(e) => setNewCatAr(e.target.value)}
                            placeholder="القانون البحري"
                            className="w-full h-9 px-3 rounded-lg border border-[#D6E4F0] dark:border-[#233852] bg-white dark:bg-[#132030] font-arabic text-base"
                          />
                        </div>
                        <div>
                          <label className="font-semibold block mb-1">French Name</label>
                          <input
                            type="text"
                            value={newCatFr}
                            onChange={(e) => setNewCatFr(e.target.value)}
                            placeholder="Droit maritime"
                            className="w-full h-9 px-3 rounded-lg border border-[#D6E4F0] dark:border-[#233852] bg-white dark:bg-[#132030]"
                          />
                        </div>
                        <div>
                          <label className="font-semibold block mb-1">Spanish Name</label>
                          <input
                            type="text"
                            value={newCatEs}
                            onChange={(e) => setNewCatEs(e.target.value)}
                            placeholder="Derecho marítimo"
                            className="w-full h-9 px-3 rounded-lg border border-[#D6E4F0] dark:border-[#233852] bg-white dark:bg-[#132030]"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="font-semibold block mb-1">Description (English)</label>
                          <input
                            type="text"
                            value={newCatDescEn}
                            onChange={(e) => setNewCatDescEn(e.target.value)}
                            placeholder="Short description of discipline scope..."
                            className="w-full h-9 px-3 rounded-lg border border-[#D6E4F0] dark:border-[#233852] bg-white dark:bg-[#132030]"
                          />
                        </div>
                        <div>
                          <label className="font-semibold block mb-1">Description (Arabic)</label>
                          <input
                            type="text"
                            dir="rtl"
                            value={newCatDescAr}
                            onChange={(e) => setNewCatDescAr(e.target.value)}
                            placeholder="وصف مختصر للتخصص..."
                            className="w-full h-9 px-3 rounded-lg border border-[#D6E4F0] dark:border-[#233852] bg-white dark:bg-[#132030] font-arabic"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="font-semibold block mb-1">
                          Subcategories (comma-separated)
                        </label>
                        <input
                          type="text"
                          value={newCatSubs}
                          onChange={(e) => setNewCatSubs(e.target.value)}
                          placeholder="e.g. Admiralty, Shipping Contracts, Marine Insurance"
                          className="w-full h-9 px-3 rounded-lg border border-[#D6E4F0] dark:border-[#233852] bg-white dark:bg-[#132030]"
                        />
                      </div>

                      <button
                        type="submit"
                        disabled={savingCategory}
                        className="h-9 px-4 rounded-lg bg-[#16A34A] hover:bg-[#15803D] disabled:opacity-50 text-white font-semibold inline-flex items-center gap-1.5"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>{savingCategory ? 'Saving...' : 'Create Discipline'}</span>
                      </button>
                    </form>
                  </div>

                  {/* Existing Disciplines List */}
                  <div className="rounded-xl border border-[#D6E4F0] dark:border-[#233852] overflow-hidden">
                    <div className="p-4 bg-[#EAF4FF]/60 dark:bg-[#1A2B40] border-b border-[#D6E4F0] dark:border-[#233852] flex items-center justify-between">
                      <h3 className="text-sm font-bold text-[#123B5D] dark:text-white flex items-center gap-2">
                        <Layers className="w-4 h-4 text-[#1769AA] dark:text-[#38BDF8]" />
                        <span>Active Terminology Disciplines ({categories.length})</span>
                      </h3>
                      {loadingCategories && (
                        <span className="text-xs text-[#526377]">Refreshing...</span>
                      )}
                    </div>

                    <div className="divide-y divide-[#D6E4F0] dark:divide-[#233852]">
                      {categories.map((cat) => {
                        const isEditing = editingCat?.id === cat.id;
                        return (
                          <div key={cat.id} className="p-4 space-y-3 text-xs">
                            {isEditing && editingCat ? (
                              <form onSubmit={handleSaveCategoryEdit} className="space-y-3">
                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                                  <input
                                    type="text"
                                    required
                                    value={editingCat.name_en}
                                    onChange={(e) =>
                                      setEditingCat({ ...editingCat, name_en: e.target.value })
                                    }
                                    className="h-9 px-2.5 rounded-lg border border-[#D6E4F0] dark:border-[#233852] bg-[#F7FAFE] dark:bg-[#0D1622]"
                                  />
                                  <input
                                    type="text"
                                    required
                                    dir="rtl"
                                    value={editingCat.name_ar}
                                    onChange={(e) =>
                                      setEditingCat({ ...editingCat, name_ar: e.target.value })
                                    }
                                    className="h-9 px-2.5 rounded-lg border border-[#D6E4F0] dark:border-[#233852] bg-[#F7FAFE] dark:bg-[#0D1622] font-arabic text-base"
                                  />
                                  <input
                                    type="text"
                                    placeholder="French name"
                                    value={editingCat.name_fr || ''}
                                    onChange={(e) =>
                                      setEditingCat({ ...editingCat, name_fr: e.target.value })
                                    }
                                    className="h-9 px-2.5 rounded-lg border border-[#D6E4F0] dark:border-[#233852] bg-[#F7FAFE] dark:bg-[#0D1622]"
                                  />
                                  <input
                                    type="text"
                                    placeholder="Spanish name"
                                    value={editingCat.name_es || ''}
                                    onChange={(e) =>
                                      setEditingCat({ ...editingCat, name_es: e.target.value })
                                    }
                                    className="h-9 px-2.5 rounded-lg border border-[#D6E4F0] dark:border-[#233852] bg-[#F7FAFE] dark:bg-[#0D1622]"
                                  />
                                </div>
                                <input
                                  type="text"
                                  placeholder="Subcategories (comma-separated)"
                                  value={editCatSubsText}
                                  onChange={(e) => setEditCatSubsText(e.target.value)}
                                  className="w-full h-9 px-2.5 rounded-lg border border-[#D6E4F0] dark:border-[#233852] bg-[#F7FAFE] dark:bg-[#0D1622]"
                                />
                                <div className="flex items-center gap-2">
                                  <button
                                    type="submit"
                                    disabled={savingCategory}
                                    className="h-8 px-3 rounded-lg bg-[#16A34A] text-white font-semibold"
                                  >
                                    Save
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setEditingCat(null)}
                                    className="h-8 px-3 rounded-lg border border-[#D6E4F0] dark:border-[#233852]"
                                  >
                                    Cancel
                                  </button>
                                </div>
                              </form>
                            ) : (
                              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                <div className="space-y-1 min-w-0">
                                  <div className="flex flex-wrap items-center gap-2">
                                    <span className="text-sm font-bold text-[#123B5D] dark:text-white">
                                      {cat.name_en}
                                    </span>
                                    <span
                                      className="font-arabic text-base font-semibold text-[#1769AA] dark:text-[#38BDF8]"
                                      dir="rtl"
                                    >
                                      {cat.name_ar}
                                    </span>
                                    {cat.name_fr && (
                                      <span className="text-[#526377] dark:text-[#94A3B8]">
                                        · FR: {cat.name_fr}
                                      </span>
                                    )}
                                    {cat.name_es && (
                                      <span className="text-[#526377] dark:text-[#94A3B8]">
                                        · ES: {cat.name_es}
                                      </span>
                                    )}
                                  </div>
                                  <p className="text-[#526377] dark:text-[#94A3B8]">
                                    {cat.description_en || 'No description'}
                                  </p>
                                  <p className="text-[11px] text-[#526377] dark:text-[#94A3B8]">
                                    Subcategories:{' '}
                                    {cat.subcategories.length > 0
                                      ? cat.subcategories.join(' · ')
                                      : 'None'}
                                  </p>
                                </div>

                                <div className="flex items-center gap-2 shrink-0">
                                  <span className="font-mono text-[11px] text-[#1769AA] dark:text-[#38BDF8]">
                                    {cat.term_count ?? 0} terms
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setEditingCat(cat);
                                      setEditCatSubsText(cat.subcategories.join(', '));
                                    }}
                                    className="h-7 px-2.5 rounded-md border border-[#D6E4F0] dark:border-[#233852] text-[#1769AA] dark:text-[#38BDF8] hover:border-[#1769AA] font-medium inline-flex items-center gap-1"
                                  >
                                    <Edit3 className="w-3 h-3" />
                                    <span>Edit</span>
                                  </button>

                                  {confirmDeleteCatId === cat.id ? (
                                    <div className="flex items-center gap-1">
                                      <button
                                        type="button"
                                        onClick={() => void handleDeleteCategory(cat.id, cat.name_en)}
                                        className="h-7 px-2 rounded-md bg-rose-600 text-white font-semibold"
                                      >
                                        Confirm
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => setConfirmDeleteCatId(null)}
                                        className="h-7 px-2 rounded-md border border-[#D6E4F0] dark:border-[#233852]"
                                      >
                                        Cancel
                                      </button>
                                    </div>
                                  ) : (
                                    <button
                                      type="button"
                                      onClick={() => setConfirmDeleteCatId(cat.id)}
                                      aria-label={`Delete ${cat.name_en}`}
                                      className="h-7 w-7 inline-flex items-center justify-center rounded-md text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  )}
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 2: Import */}
              {activeTab === 'import' && (
                <div className="space-y-5">
                  <div>
                    <h3 className="text-base font-bold text-[#123B5D] dark:text-white">
                      {t.adminImportHeader}
                    </h3>
                    <p className="text-xs text-[#526377] dark:text-[#94A3B8] mt-1">
                      {t.adminImportDesc}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs font-semibold block mb-1.5 text-[#526377] dark:text-[#94A3B8]">
                        {t.adminImportTargetCat}
                      </label>
                      <select
                        value={selectedCategory}
                        onChange={(e) => {
                          setSelectedCategory(e.target.value as CategoryName);
                          setSelectedSubcategory('');
                        }}
                        className="w-full h-10 px-3 rounded-lg border border-[#D6E4F0] dark:border-[#233852] bg-[#F7FAFE] dark:bg-[#0D1622] text-sm"
                      >
                        <optgroup label="Specialised Academic Disciplines">
                          {categories.map((c) => (
                            <option key={c.id} value={c.name_en}>
                              {c.name_en} ({c.name_ar})
                            </option>
                          ))}
                        </optgroup>
                        <optgroup label="Legacy Lexicon Collections">
                          {CATEGORY_LIST.map((c) => (
                            <option key={c.name} value={c.name}>
                              {c.name} ({c.name_ar})
                            </option>
                          ))}
                        </optgroup>
                      </select>
                    </div>

                    <div>
                      <label className="text-xs font-semibold block mb-1.5 text-[#526377] dark:text-[#94A3B8]">
                        Subcategory (Optional)
                      </label>
                      <input
                        type="text"
                        value={selectedSubcategory}
                        onChange={(e) => setSelectedSubcategory(e.target.value)}
                        placeholder="e.g. Public Transit, Vehicles, Roads"
                        className="w-full h-10 px-3 rounded-lg border border-[#D6E4F0] dark:border-[#233852] bg-[#F7FAFE] dark:bg-[#0D1622] text-sm"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-semibold text-[#526377] dark:text-[#94A3B8]">
                        {t.adminImportPasteLabel}
                      </label>
                      <label className="text-xs text-[#1769AA] dark:text-[#38BDF8] hover:underline cursor-pointer inline-flex items-center gap-1 font-medium">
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
                      placeholder={`Paste TSV/CSV or JSON array of vocabulary entries.\nExample TSV columns: English Term\\tArabic Term\\tSubcategory\\tTransliteration`}
                      className="w-full p-3 rounded-xl border border-[#D6E4F0] dark:border-[#233852] bg-[#F7FAFE] dark:bg-[#0D1622] font-mono text-xs leading-relaxed"
                    />
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      disabled={importing || !pasteContent.trim()}
                      onClick={() => void handleImportSubmit(true)}
                      className="h-10 px-4 rounded-lg border border-[#1769AA] text-[#1769AA] dark:text-[#38BDF8] hover:bg-[#EAF4FF] dark:hover:bg-[#1A2B40] text-xs font-semibold disabled:opacity-50"
                    >
                      {t.adminImportPreviewBtn}
                    </button>

                    <button
                      type="button"
                      disabled={importing || !pasteContent.trim()}
                      onClick={() => void handleImportSubmit(false)}
                      className="h-10 px-5 rounded-lg bg-[#16A34A] hover:bg-[#15803D] text-white text-xs font-semibold disabled:opacity-50 inline-flex items-center gap-2"
                    >
                      <Upload className="w-4 h-4" />
                      <span>{importing ? 'Processing...' : t.adminImportSubmitBtn}</span>
                    </button>
                  </div>

                  {importError && (
                    <div className="rounded-lg p-3 text-xs bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-red-700 dark:text-red-300">
                      {importError}
                    </div>
                  )}

                  {importReport && (
                    <div className="rounded-xl p-4 bg-[#EAF4FF]/60 dark:bg-[#1A2B40] border border-[#D6E4F0] dark:border-[#233852] space-y-3">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-[#123B5D] dark:text-white flex items-center gap-2">
                        <CheckCircle className="w-4 h-4 text-[#16A34A]" />
                        <span>Import Engine Report</span>
                      </h4>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                        <div className="p-2.5 rounded-lg bg-white dark:bg-[#132030] border border-[#D6E4F0] dark:border-[#233852]">
                          <span className="text-[#526377] dark:text-[#94A3B8] block">Processed</span>
                          <span className="font-bold text-base">{importReport.totalProcessed}</span>
                        </div>
                        <div className="p-2.5 rounded-lg bg-[#16A34A]/10 border border-[#16A34A]/25 text-[#15803D] dark:text-[#4ADE80]">
                          <span className="block">Added</span>
                          <span className="font-bold text-base">{importReport.importedCount}</span>
                        </div>
                        <div className="p-2.5 rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-200 text-amber-800 dark:text-amber-300">
                          <span className="block">Duplicates</span>
                          <span className="font-bold text-base">{importReport.duplicatesCount}</span>
                        </div>
                        <div className="p-2.5 rounded-lg bg-rose-50 dark:bg-rose-950/30 border border-rose-200 text-rose-700 dark:text-rose-300">
                          <span className="block">Flagged</span>
                          <span className="font-bold text-base">{importReport.flaggedCount}</span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* TAB 3: Manage */}
              {activeTab === 'manage' && (
                <div className="space-y-4">
                  <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
                    <div className="relative w-full sm:w-72">
                      <Search className="pointer-events-none absolute start-3 top-2.5 w-4 h-4 text-[#526377]" />
                      <input
                        type="search"
                        value={manageSearch}
                        onChange={(e) => setManageSearch(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') void fetchManageTerms();
                        }}
                        placeholder="Search English or Arabic..."
                        className="w-full h-9 ps-9 pe-3 rounded-lg border border-[#D6E4F0] dark:border-[#233852] bg-[#F7FAFE] dark:bg-[#0D1622] text-xs"
                      />
                    </div>

                    <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
                      <button
                        type="button"
                        onClick={() => setShowCreateTermForm((v) => !v)}
                        className="h-9 px-3 rounded-lg border border-[#16A34A] text-[#15803D] dark:text-[#4ADE80] hover:bg-[#16A34A]/10 text-xs font-semibold inline-flex items-center gap-1 whitespace-nowrap"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>{showCreateTermForm ? 'Hide New Term' : 'Add Specialised Term'}</span>
                      </button>

                      <select
                        value={manageFilterStatus}
                        onChange={(e) => {
                          const next = e.target.value as ReviewStatus | 'all';
                          setManageFilterStatus(next);
                          void fetchManageTerms(next);
                        }}
                        className="h-9 px-2.5 rounded-lg border border-[#D6E4F0] dark:border-[#233852] bg-[#F7FAFE] dark:bg-[#0D1622] text-xs font-medium"
                      >
                        <option value="all">All Statuses</option>
                        <option value="needs_review">Needs Review</option>
                        <option value="flagged">Flagged</option>
                        <option value="approved">Approved</option>
                      </select>

                      {confirmBulkApprove ? (
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => void handleBulkApprove()}
                            className="h-9 px-3 rounded-lg bg-[#16A34A] hover:bg-[#15803D] text-white text-xs font-semibold whitespace-nowrap"
                          >
                            Confirm Approve
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmBulkApprove(false)}
                            className="h-9 px-2.5 rounded-lg border border-[#D6E4F0] dark:border-[#233852] text-xs"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmBulkApprove(true)}
                          className="h-9 px-3 rounded-lg bg-[#1769AA] hover:bg-[#123B5D] text-white text-xs font-semibold whitespace-nowrap"
                        >
                          {t.adminBulkApproveBtn}
                        </button>
                      )}
                    </div>
                  </div>

                  {showCreateTermForm && (
                    <form
                      onSubmit={handleCreateTermSubmit}
                      className="rounded-xl border border-[#D6E4F0] dark:border-[#233852] bg-[#F7FAFE]/80 dark:bg-[#0D1622]/70 p-4 space-y-3 text-xs"
                    >
                      <h4 className="font-bold text-sm text-[#123B5D] dark:text-white">
                        Create New Specialised Terminology Record
                      </h4>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                        <div>
                          <label className="font-semibold block mb-1">English Term *</label>
                          <input
                            type="text"
                            required
                            value={newTermDraft.english_term}
                            onChange={(e) =>
                              setNewTermDraft({ ...newTermDraft, english_term: e.target.value })
                            }
                            className="w-full h-9 px-2.5 rounded-lg border border-[#D6E4F0] dark:border-[#233852] bg-white dark:bg-[#132030]"
                          />
                        </div>
                        <div>
                          <label className="font-semibold block mb-1">Arabic Term *</label>
                          <input
                            type="text"
                            required
                            dir="rtl"
                            value={newTermDraft.arabic_term}
                            onChange={(e) =>
                              setNewTermDraft({ ...newTermDraft, arabic_term: e.target.value })
                            }
                            className="w-full h-9 px-2.5 rounded-lg border border-[#D6E4F0] dark:border-[#233852] bg-white dark:bg-[#132030] font-arabic text-base"
                          />
                        </div>
                        <div>
                          <label className="font-semibold block mb-1">Transliteration</label>
                          <input
                            type="text"
                            value={newTermDraft.transliteration}
                            onChange={(e) =>
                              setNewTermDraft({ ...newTermDraft, transliteration: e.target.value })
                            }
                            className="w-full h-9 px-2.5 rounded-lg border border-[#D6E4F0] dark:border-[#233852] bg-white dark:bg-[#132030]"
                          />
                        </div>
                        <div>
                          <label className="font-semibold block mb-1">Academic Discipline</label>
                          <select
                            value={newTermDraft.discipline}
                            onChange={(e) =>
                              setNewTermDraft({ ...newTermDraft, discipline: e.target.value })
                            }
                            className="w-full h-9 px-2.5 rounded-lg border border-[#D6E4F0] dark:border-[#233852] bg-white dark:bg-[#132030]"
                          >
                            {categories.map((c) => (
                              <option key={c.id} value={c.name_en}>
                                {c.name_en}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="font-semibold block mb-1">Subcategory</label>
                          <input
                            type="text"
                            value={newTermDraft.subcategory}
                            onChange={(e) =>
                              setNewTermDraft({ ...newTermDraft, subcategory: e.target.value })
                            }
                            className="w-full h-9 px-2.5 rounded-lg border border-[#D6E4F0] dark:border-[#233852] bg-white dark:bg-[#132030]"
                          />
                        </div>
                        <div>
                          <label className="font-semibold block mb-1">Terminology Scope</label>
                          <select
                            value={newTermDraft.term_scope}
                            onChange={(e) =>
                              setNewTermDraft({
                                ...newTermDraft,
                                term_scope: e.target.value as TermScope,
                              })
                            }
                            className="w-full h-9 px-2.5 rounded-lg border border-[#D6E4F0] dark:border-[#233852] bg-white dark:bg-[#132030]"
                          >
                            <option value="specialized">Specialised Terminology</option>
                            <option value="general">General Lexicon</option>
                          </select>
                        </div>
                        <div>
                          <label className="font-semibold block mb-1">French Equivalent</label>
                          <input
                            type="text"
                            value={newTermDraft.fr}
                            onChange={(e) =>
                              setNewTermDraft({ ...newTermDraft, fr: e.target.value })
                            }
                            className="w-full h-9 px-2.5 rounded-lg border border-[#D6E4F0] dark:border-[#233852] bg-white dark:bg-[#132030]"
                          />
                        </div>
                        <div>
                          <label className="font-semibold block mb-1">Spanish Equivalent</label>
                          <input
                            type="text"
                            value={newTermDraft.es}
                            onChange={(e) =>
                              setNewTermDraft({ ...newTermDraft, es: e.target.value })
                            }
                            className="w-full h-9 px-2.5 rounded-lg border border-[#D6E4F0] dark:border-[#233852] bg-white dark:bg-[#132030]"
                          />
                        </div>
                        <div>
                          <label className="font-semibold block mb-1">Source / Reference</label>
                          <input
                            type="text"
                            value={newTermDraft.source_reference}
                            onChange={(e) =>
                              setNewTermDraft({ ...newTermDraft, source_reference: e.target.value })
                            }
                            className="w-full h-9 px-2.5 rounded-lg border border-[#D6E4F0] dark:border-[#233852] bg-white dark:bg-[#132030]"
                          />
                        </div>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="font-semibold block mb-1">Definition (English)</label>
                          <textarea
                            rows={2}
                            value={newTermDraft.definition_en}
                            onChange={(e) =>
                              setNewTermDraft({ ...newTermDraft, definition_en: e.target.value })
                            }
                            className="w-full p-2.5 rounded-lg border border-[#D6E4F0] dark:border-[#233852] bg-white dark:bg-[#132030]"
                          />
                        </div>
                        <div>
                          <label className="font-semibold block mb-1">Definition (Arabic)</label>
                          <textarea
                            rows={2}
                            dir="rtl"
                            value={newTermDraft.definition_ar}
                            onChange={(e) =>
                              setNewTermDraft({ ...newTermDraft, definition_ar: e.target.value })
                            }
                            className="w-full p-2.5 rounded-lg border border-[#D6E4F0] dark:border-[#233852] bg-white dark:bg-[#132030] font-arabic"
                          />
                        </div>
                      </div>
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setShowCreateTermForm(false)}
                          className="h-9 px-3 rounded-lg border border-[#D6E4F0] dark:border-[#233852]"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          disabled={creatingTerm}
                          className="h-9 px-4 rounded-lg bg-[#16A34A] hover:bg-[#15803D] disabled:opacity-50 text-white font-semibold"
                        >
                          {creatingTerm ? 'Saving...' : 'Save New Term'}
                        </button>
                      </div>
                    </form>
                  )}

                  <div className="rounded-xl border border-[#D6E4F0] dark:border-[#233852] overflow-hidden">
                    <div className="max-h-[420px] overflow-y-auto divide-y divide-[#D6E4F0] dark:divide-[#233852]">
                      {loadingTerms ? (
                        <div className="p-8 text-center text-xs text-[#526377]">
                          Loading records from SQLite...
                        </div>
                      ) : manageTerms.length === 0 ? (
                        <div className="p-8 text-center text-xs text-[#526377]">
                          No records match current filter.
                        </div>
                      ) : (
                        manageTerms.map((term) => (
                          <div
                            key={term.id}
                            className="p-3.5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs hover:bg-[#F7FAFE] dark:hover:bg-[#0D1622]"
                          >
                            <div className="space-y-0.5 min-w-0">
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="font-semibold text-sm text-[#123B5D] dark:text-white">
                                  {term.english_term}
                                </span>
                                <span
                                  className="font-arabic text-base font-bold text-[#1769AA] dark:text-[#38BDF8]"
                                  dir="rtl"
                                >
                                  {term.arabic_term}
                                </span>
                                <span className="text-[11px] font-medium text-[#15803D] dark:text-[#4ADE80]">
                                  [{term.term_scope === 'specialized' ? 'Specialised' : 'General'}]
                                </span>
                              </div>
                              <div className="text-[#526377] dark:text-[#94A3B8] flex flex-wrap items-center gap-1.5">
                                <span>{term.discipline || term.category}</span>
                                {term.subcategory && (
                                  <>
                                    <span>·</span>
                                    <span>{term.subcategory}</span>
                                  </>
                                )}
                                {term.egyptian_arabic && (
                                  <>
                                    <span>·</span>
                                    <span className="text-[#1769AA] dark:text-[#38BDF8]">
                                      🇪🇬 {term.egyptian_arabic}
                                    </span>
                                  </>
                                )}
                              </div>
                            </div>

                            <div className="flex items-center gap-1.5 shrink-0 self-end sm:self-auto">
                              <button
                                type="button"
                                onClick={() => void openEditTermModal(term)}
                                className="h-7 px-2.5 rounded-md border border-[#D6E4F0] dark:border-[#233852] text-[#1769AA] dark:text-[#38BDF8] hover:border-[#1769AA] text-[11px] font-medium inline-flex items-center gap-1"
                              >
                                <Edit3 className="w-3 h-3" />
                                <span>Edit / Revisions</span>
                              </button>

                              {term.review_status !== 'approved' && (
                                <button
                                  type="button"
                                  onClick={() => void handleUpdateStatus(term.id, 'approved')}
                                  className="h-7 px-2.5 rounded-md bg-[#16A34A] hover:bg-[#15803D] text-white font-medium text-[11px]"
                                >
                                  Approve
                                </button>
                              )}

                              {term.review_status !== 'flagged' && (
                                <button
                                  type="button"
                                  onClick={() => void handleUpdateStatus(term.id, 'flagged')}
                                  className="h-7 px-2.5 rounded-md border border-rose-300 dark:border-rose-900 text-rose-600 dark:text-rose-400 text-[11px] font-medium"
                                >
                                  Flag
                                </button>
                              )}

                              {confirmDeleteId === term.id ? (
                                <div className="flex items-center gap-1">
                                  <button
                                    type="button"
                                    onClick={() => void handleDeleteTerm(term.id, term.english_term)}
                                    className="h-7 px-2 rounded-md bg-rose-600 text-white text-[11px] font-semibold"
                                  >
                                    Delete
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setConfirmDeleteId(null)}
                                    className="h-7 px-2 rounded-md border border-[#D6E4F0] dark:border-[#233852] text-[11px]"
                                  >
                                    Cancel
                                  </button>
                                </div>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(term.id)}
                                  aria-label={`Delete ${term.english_term}`}
                                  className="h-7 w-7 inline-flex items-center justify-center rounded-md text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 4: Export */}
              {activeTab === 'export' && (
                <div className="space-y-4 max-w-lg">
                  <h3 className="text-base font-bold text-[#123B5D] dark:text-white">
                    Export Vocabulary Database
                  </h3>
                  <p className="text-xs text-[#435568] dark:text-[#CBD5E1] leading-relaxed">
                    Download the complete terminology database stored in SQLite. Exports include vocalized
                    Standard Arabic, Egyptian colloquial forms, plurals, verb conjugations, and notes.
                  </p>

                  <div className="pt-2 flex flex-wrap gap-3">
                    <button
                      type="button"
                      disabled={exportingFormat !== null}
                      onClick={() => void handleExportDownload('csv')}
                      className="h-11 px-5 rounded-xl bg-[#16A34A] hover:bg-[#15803D] disabled:opacity-60 text-white text-xs font-semibold inline-flex items-center gap-2 transition-colors"
                    >
                      <Download className="w-4 h-4" />
                      <span>
                        {exportingFormat === 'csv' ? 'Preparing CSV...' : t.adminExportCsvBtn}
                      </span>
                    </button>

                    <button
                      type="button"
                      disabled={exportingFormat !== null}
                      onClick={() => void handleExportDownload('json')}
                      className="h-11 px-5 rounded-xl border border-[#D6E4F0] dark:border-[#233852] bg-[#EAF4FF] dark:bg-[#1A2B40] text-[#123B5D] dark:text-white hover:border-[#1769AA] text-xs font-semibold inline-flex items-center gap-2 transition-colors"
                    >
                      <FileText className="w-4 h-4" />
                      <span>
                        {exportingFormat === 'json' ? 'Preparing JSON...' : t.adminExportJsonBtn}
                      </span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      {/* Edit & Revision Rollback Modal */}
      {editingTerm && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) setEditingTerm(null);
          }}
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
        >
          <div className="w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white dark:bg-[#132030] border border-[#D6E4F0] dark:border-[#233852] shadow-2xl p-6 space-y-5 my-auto">
            <div className="flex items-start justify-between gap-3 border-b border-[#D6E4F0] dark:border-[#233852] pb-3">
              <div>
                <h2 className="text-base font-bold text-[#123B5D] dark:text-white">
                  Edit Entry & Linguistic Audit: {editingTerm.english_term}
                </h2>
                <p className="text-xs text-[#526377] dark:text-[#94A3B8]">
                  Every saved edit automatically stores a backup snapshot in revision history so you can safely roll back.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditingTerm(null)}
                className="h-8 w-8 rounded-lg inline-flex items-center justify-center border border-[#D6E4F0] dark:border-[#233852]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold block mb-1">English Term</label>
                  <input
                    type="text"
                    required
                    value={editDraft.english_term || ''}
                    onChange={(e) => setEditDraft({ ...editDraft, english_term: e.target.value })}
                    className="w-full h-9 px-3 rounded-lg border border-[#D6E4F0] dark:border-[#233852] bg-[#F7FAFE] dark:bg-[#0D1622]"
                  />
                </div>
                <div>
                  <label className="font-semibold block mb-1">Standard Arabic (تَشْكِيل)</label>
                  <input
                    type="text"
                    required
                    dir="rtl"
                    value={editDraft.arabic_term || ''}
                    onChange={(e) => setEditDraft({ ...editDraft, arabic_term: e.target.value })}
                    className="w-full h-9 px-3 rounded-lg border border-[#D6E4F0] dark:border-[#233852] bg-[#F7FAFE] dark:bg-[#0D1622] font-arabic text-base"
                  />
                </div>
                <div>
                  <label className="font-semibold block mb-1">Transliteration</label>
                  <input
                    type="text"
                    value={editDraft.transliteration || ''}
                    onChange={(e) => setEditDraft({ ...editDraft, transliteration: e.target.value })}
                    className="w-full h-9 px-3 rounded-lg border border-[#D6E4F0] dark:border-[#233852] bg-[#F7FAFE] dark:bg-[#0D1622]"
                  />
                </div>
                <div>
                  <label className="font-semibold block mb-1">Academic Discipline</label>
                  <select
                    value={editDraft.discipline || editDraft.category || ''}
                    onChange={(e) =>
                      setEditDraft({
                        ...editDraft,
                        discipline: e.target.value,
                        category: e.target.value,
                      })
                    }
                    className="w-full h-9 px-3 rounded-lg border border-[#D6E4F0] dark:border-[#233852] bg-[#F7FAFE] dark:bg-[#0D1622]"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.name_en}>
                        {c.name_en} ({c.name_ar})
                      </option>
                    ))}
                    {CATEGORY_LIST.map((c) => (
                      <option key={c.name} value={c.name}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="font-semibold block mb-1">Terminology Scope</label>
                  <select
                    value={editDraft.term_scope || 'specialized'}
                    onChange={(e) =>
                      setEditDraft({ ...editDraft, term_scope: e.target.value as TermScope })
                    }
                    className="w-full h-9 px-3 rounded-lg border border-[#D6E4F0] dark:border-[#233852] bg-[#F7FAFE] dark:bg-[#0D1622]"
                  >
                    <option value="specialized">Specialised Terminology</option>
                    <option value="general">General Lexicon</option>
                  </select>
                </div>
                <div>
                  <label className="font-semibold block mb-1">Subcategory</label>
                  <input
                    type="text"
                    value={editDraft.subcategory || ''}
                    onChange={(e) => setEditDraft({ ...editDraft, subcategory: e.target.value })}
                    className="w-full h-9 px-3 rounded-lg border border-[#D6E4F0] dark:border-[#233852] bg-[#F7FAFE] dark:bg-[#0D1622]"
                  />
                </div>
                <div>
                  <label className="font-semibold block mb-1">French Equivalent</label>
                  <input
                    type="text"
                    value={editDraft.multilingual_equivalents?.fr || ''}
                    onChange={(e) =>
                      setEditDraft({
                        ...editDraft,
                        multilingual_equivalents: {
                          ...editDraft.multilingual_equivalents,
                          fr: e.target.value,
                        },
                      })
                    }
                    className="w-full h-9 px-3 rounded-lg border border-[#D6E4F0] dark:border-[#233852] bg-[#F7FAFE] dark:bg-[#0D1622]"
                  />
                </div>
                <div>
                  <label className="font-semibold block mb-1">Spanish Equivalent</label>
                  <input
                    type="text"
                    value={editDraft.multilingual_equivalents?.es || ''}
                    onChange={(e) =>
                      setEditDraft({
                        ...editDraft,
                        multilingual_equivalents: {
                          ...editDraft.multilingual_equivalents,
                          es: e.target.value,
                        },
                      })
                    }
                    className="w-full h-9 px-3 rounded-lg border border-[#D6E4F0] dark:border-[#233852] bg-[#F7FAFE] dark:bg-[#0D1622]"
                  />
                </div>
                <div>
                  <label className="font-semibold block mb-1">Egyptian Arabic (العامية)</label>
                  <input
                    type="text"
                    dir="rtl"
                    value={editDraft.egyptian_arabic || ''}
                    onChange={(e) => setEditDraft({ ...editDraft, egyptian_arabic: e.target.value })}
                    className="w-full h-9 px-3 rounded-lg border border-[#D6E4F0] dark:border-[#233852] bg-[#F7FAFE] dark:bg-[#0D1622] font-arabic text-base"
                  />
                </div>
                <div>
                  <label className="font-semibold block mb-1">Natural Standard Arabic Distinction</label>
                  <input
                    type="text"
                    dir="rtl"
                    value={editDraft.natural_standard_arabic || ''}
                    onChange={(e) =>
                      setEditDraft({ ...editDraft, natural_standard_arabic: e.target.value })
                    }
                    className="w-full h-9 px-3 rounded-lg border border-[#D6E4F0] dark:border-[#233852] bg-[#F7FAFE] dark:bg-[#0D1622] font-arabic text-base"
                  />
                </div>
                <div>
                  <label className="font-semibold block mb-1">Natural Egyptian Distinction</label>
                  <input
                    type="text"
                    dir="rtl"
                    value={editDraft.natural_egyptian_arabic || ''}
                    onChange={(e) =>
                      setEditDraft({ ...editDraft, natural_egyptian_arabic: e.target.value })
                    }
                    className="w-full h-9 px-3 rounded-lg border border-[#D6E4F0] dark:border-[#233852] bg-[#F7FAFE] dark:bg-[#0D1622] font-arabic text-base"
                  />
                </div>
                <div>
                  <label className="font-semibold block mb-1">Source / Reference</label>
                  <input
                    type="text"
                    value={editDraft.source_reference || ''}
                    onChange={(e) =>
                      setEditDraft({ ...editDraft, source_reference: e.target.value })
                    }
                    className="w-full h-9 px-3 rounded-lg border border-[#D6E4F0] dark:border-[#233852] bg-[#F7FAFE] dark:bg-[#0D1622]"
                  />
                </div>
                <div>
                  <label className="font-semibold block mb-1">Date of Verification</label>
                  <input
                    type="text"
                    value={editDraft.verified_at || ''}
                    onChange={(e) => setEditDraft({ ...editDraft, verified_at: e.target.value })}
                    placeholder="YYYY-MM-DD"
                    className="w-full h-9 px-3 rounded-lg border border-[#D6E4F0] dark:border-[#233852] bg-[#F7FAFE] dark:bg-[#0D1622]"
                  />
                </div>
                <div>
                  <label className="font-semibold block mb-1">Literal Meaning (if distinct)</label>
                  <input
                    type="text"
                    value={editDraft.literal_translation || ''}
                    onChange={(e) =>
                      setEditDraft({ ...editDraft, literal_translation: e.target.value })
                    }
                    className="w-full h-9 px-3 rounded-lg border border-[#D6E4F0] dark:border-[#233852] bg-[#F7FAFE] dark:bg-[#0D1622]"
                  />
                </div>
                <div>
                  <label className="font-semibold block mb-1">Review Status</label>
                  <select
                    value={editDraft.review_status || 'needs_review'}
                    onChange={(e) =>
                      setEditDraft({ ...editDraft, review_status: e.target.value as ReviewStatus })
                    }
                    className="w-full h-9 px-3 rounded-lg border border-[#D6E4F0] dark:border-[#233852] bg-[#F7FAFE] dark:bg-[#0D1622]"
                  >
                    <option value="approved">Approved</option>
                    <option value="needs_review">Needs Review</option>
                    <option value="flagged">Flagged</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold block mb-1">Definition (English)</label>
                  <textarea
                    rows={2}
                    value={editDraft.definition_en || ''}
                    onChange={(e) => setEditDraft({ ...editDraft, definition_en: e.target.value })}
                    className="w-full p-2.5 rounded-lg border border-[#D6E4F0] dark:border-[#233852] bg-[#F7FAFE] dark:bg-[#0D1622]"
                  />
                </div>
                <div>
                  <label className="font-semibold block mb-1">Definition (Arabic)</label>
                  <textarea
                    rows={2}
                    dir="rtl"
                    value={editDraft.definition_ar || ''}
                    onChange={(e) => setEditDraft({ ...editDraft, definition_ar: e.target.value })}
                    className="w-full p-2.5 rounded-lg border border-[#D6E4F0] dark:border-[#233852] bg-[#F7FAFE] dark:bg-[#0D1622] font-arabic"
                  />
                </div>
              </div>

              <div>
                <label className="font-semibold block mb-1">Detailed Explanation & Disciplinary Context</label>
                <textarea
                  rows={2}
                  value={editDraft.detailed_explanation || ''}
                  onChange={(e) =>
                    setEditDraft({ ...editDraft, detailed_explanation: e.target.value })
                  }
                  className="w-full p-2.5 rounded-lg border border-[#D6E4F0] dark:border-[#233852] bg-[#F7FAFE] dark:bg-[#0D1622]"
                />
              </div>

              <div>
                <label className="font-semibold block mb-1">Linguistic Context / Nuance Explanation</label>
                <textarea
                  rows={2}
                  value={editDraft.linguistic_context || ''}
                  onChange={(e) =>
                    setEditDraft({ ...editDraft, linguistic_context: e.target.value })
                  }
                  className="w-full p-2.5 rounded-lg border border-[#D6E4F0] dark:border-[#233852] bg-[#F7FAFE] dark:bg-[#0D1622]"
                />
              </div>

              <div>
                <label className="font-semibold block mb-1">Revision Note (logged in history)</label>
                <input
                  type="text"
                  value={editDraft.revision_reason || ''}
                  onChange={(e) => setEditDraft({ ...editDraft, revision_reason: e.target.value })}
                  placeholder="e.g. Verified MSA vs. Egyptian vocalization"
                  className="w-full h-9 px-3 rounded-lg border border-[#D6E4F0] dark:border-[#233852] bg-[#F7FAFE] dark:bg-[#0D1622]"
                />
              </div>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditingTerm(null)}
                  className="h-9 px-4 rounded-lg border border-[#D6E4F0] dark:border-[#233852] font-medium"
                >
                  Close
                </button>
                <button
                  type="submit"
                  disabled={savingEdit}
                  className="h-9 px-4 rounded-lg bg-[#16A34A] hover:bg-[#15803D] disabled:opacity-50 text-white font-semibold"
                >
                  {savingEdit ? 'Saving...' : 'Save Revision'}
                </button>
              </div>
            </form>

            {/* Revision History & Rollback */}
            <div className="pt-4 border-t border-[#D6E4F0] dark:border-[#233852] space-y-2.5 text-xs">
              <h3 className="font-bold text-[#123B5D] dark:text-white flex items-center gap-1.5">
                <History className="w-4 h-4 text-[#1769AA] dark:text-[#38BDF8]" />
                <span>Revision History & Safe Rollback</span>
              </h3>

              {loadingRevisions ? (
                <p className="text-[#526377]">Loading revision history...</p>
              ) : revisions.length === 0 ? (
                <p className="text-[#526377]">No prior edits logged for this entry yet.</p>
              ) : (
                <div className="max-h-44 overflow-y-auto divide-y divide-[#D6E4F0] dark:divide-[#233852] rounded-xl border border-[#D6E4F0] dark:border-[#233852]">
                  {revisions.map((rev) => (
                    <div key={rev.id} className="p-2.5 flex items-center justify-between gap-3">
                      <div className="min-w-0 space-y-0.5">
                        <p className="font-semibold text-[#123B5D] dark:text-white truncate">
                          {rev.reason}
                        </p>
                        <p className="text-[11px] text-[#526377] dark:text-[#94A3B8]">
                          Snapshot: {rev.previous_snapshot.arabic_term} ({rev.previous_snapshot.english_term}) · {rev.created_at}
                        </p>
                      </div>
                      <button
                        type="button"
                        disabled={savingEdit}
                        onClick={() => void handleRollbackRevision(rev.id)}
                        className="h-7 px-2.5 rounded-md border border-[#1769AA] text-[#1769AA] dark:text-[#38BDF8] hover:bg-[#EAF4FF] dark:hover:bg-[#1A2B40] font-semibold inline-flex items-center gap-1 shrink-0"
                      >
                        <RotateCcw className="w-3 h-3" />
                        <span>Restore</span>
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
