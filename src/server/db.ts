import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { DatabaseSync } from 'node:sqlite';
import { STARTER_TERMS } from '../data/glossaryData.ts';
import { ALL_SOURCE_EXPANDED_TERMS } from '../data/sourceVocabulary.ts';
import { CategoryName, ImportReport, ReviewStatus, TermEntry } from '../types/glossary.ts';
import { normalizeArabic, slugifyTerm } from '../utils/arabic.ts';

const DB_DIR = path.resolve(process.cwd(), 'data');
const DB_PATH = path.join(DB_DIR, 'terminology.db');

let dbInstance: DatabaseSync | null = null;

export function getDatabase(): DatabaseSync {
  if (dbInstance) return dbInstance;

  if (!fs.existsSync(DB_DIR)) {
    fs.mkdirSync(DB_DIR, { recursive: true });
  }

  const db = new DatabaseSync(DB_PATH);
  db.exec('PRAGMA journal_mode = WAL;');
  db.exec('PRAGMA synchronous = NORMAL;');

  db.exec(`
    CREATE TABLE IF NOT EXISTS terms (
      id TEXT PRIMARY KEY,
      slug TEXT UNIQUE NOT NULL,
      category TEXT NOT NULL,
      subcategory TEXT NOT NULL DEFAULT 'General',
      english_term TEXT NOT NULL,
      english_meanings TEXT,
      arabic_term TEXT NOT NULL,
      arabic_normalized TEXT NOT NULL,
      transliteration TEXT NOT NULL,
      egyptian_arabic TEXT,
      egyptian_transliteration TEXT,
      plural TEXT,
      plural_transliteration TEXT,
      verb_form TEXT,
      part_of_speech TEXT NOT NULL,
      definition_en TEXT NOT NULL,
      definition_ar TEXT NOT NULL,
      example_en TEXT NOT NULL,
      example_ar TEXT NOT NULL,
      synonyms_en TEXT,
      synonyms_ar TEXT,
      idioms TEXT,
      usage_notes TEXT,
      source_notes TEXT,
      review_status TEXT NOT NULL DEFAULT 'approved',
      is_ai_generated INTEGER NOT NULL DEFAULT 0,
      is_term_of_day INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE INDEX IF NOT EXISTS idx_terms_category ON terms(category);
    CREATE INDEX IF NOT EXISTS idx_terms_subcategory ON terms(subcategory);
    CREATE INDEX IF NOT EXISTS idx_terms_ar_norm ON terms(arabic_normalized);
    CREATE INDEX IF NOT EXISTS idx_terms_en ON terms(english_term);
    CREATE INDEX IF NOT EXISTS idx_terms_status ON terms(review_status);

    CREATE TABLE IF NOT EXISTS admin_credentials (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      password_hash TEXT NOT NULL,
      salt TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
  `);

  // Non-destructive seeding of starter and source terms
  seedStarterTerms(db);

  dbInstance = db;
  return dbInstance;
}

export function hasDbAdminCredentials(): boolean {
  const db = getDatabase();
  const row = db.prepare('SELECT id FROM admin_credentials WHERE id = 1').get();
  return Boolean(row);
}

export function claimDbAdminPassword(password: string): boolean {
  const db = getDatabase();
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  const stmt = db.prepare(`
    INSERT OR IGNORE INTO admin_credentials (id, password_hash, salt)
    VALUES (1, ?, ?)
  `);
  const result = stmt.run(derived, salt);
  return Number(result.changes) > 0;
}

export function verifyDbAdminPassword(password: string): boolean {
  const db = getDatabase();
  const row = db
    .prepare('SELECT password_hash, salt FROM admin_credentials WHERE id = 1')
    .get() as { password_hash: string; salt: string } | undefined;
  if (!row) return false;
  try {
    const derived = crypto.scryptSync(password, row.salt, 64);
    const stored = Buffer.from(row.password_hash, 'hex');
    if (derived.length !== stored.length) return false;
    return crypto.timingSafeEqual(derived, stored);
  } catch {
    return false;
  }
}

export function computeNormalizedArabic(term: Partial<TermEntry>): string {
  const parts: string[] = [
    term.arabic_term || '',
    term.plural || '',
    term.egyptian_arabic || '',
  ];
  if (typeof term.verb_form === 'object' && term.verb_form) {
    if (term.verb_form.past) parts.push(term.verb_form.past);
    if (term.verb_form.present) parts.push(term.verb_form.present);
    if (term.verb_form.masdar) parts.push(term.verb_form.masdar);
  }
  return normalizeArabic(parts.filter(Boolean).join(' '));
}

function seedStarterTerms(db: DatabaseSync): void {
  const existingRows = db
    .prepare('SELECT id, slug, LOWER(english_term) as en_lower, arabic_normalized FROM terms')
    .all() as Array<{ id: string; slug: string; en_lower: string; arabic_normalized: string }>;

  const seenIds = new Set<string>();
  const seenSlugs = new Set<string>();
  const seenEnglish = new Set<string>();
  const seenArabic = new Set<string>();

  for (const r of existingRows) {
    if (r.id) seenIds.add(r.id);
    if (r.slug) seenSlugs.add(r.slug);
    if (r.en_lower) seenEnglish.add(r.en_lower);
    if (r.arabic_normalized) seenArabic.add(r.arabic_normalized);
  }

  const insertStmt = db.prepare(`
    INSERT OR IGNORE INTO terms (
      id, slug, category, subcategory, english_term, english_meanings,
      arabic_term, arabic_normalized, transliteration,
      egyptian_arabic, egyptian_transliteration,
      plural, plural_transliteration, verb_form,
      part_of_speech, definition_en, definition_ar, example_en, example_ar,
      synonyms_en, synonyms_ar, idioms, usage_notes, source_notes,
      review_status, is_ai_generated, is_term_of_day
    ) VALUES (
      ?, ?, ?, ?, ?, ?,
      ?, ?, ?,
      ?, ?,
      ?, ?, ?,
      ?, ?, ?, ?, ?,
      ?, ?, ?, ?, ?,
      ?, ?, ?
    )
  `);

  const combinedSeed = [...STARTER_TERMS, ...ALL_SOURCE_EXPANDED_TERMS];

  db.exec('BEGIN IMMEDIATE;');
  try {
    for (const term of combinedSeed) {
      const enLower = (term.english_term || '').trim().toLowerCase();
      const arNorm = computeNormalizedArabic(term);
      if (!enLower || !arNorm) continue;
      if (
        seenIds.has(term.id) ||
        seenSlugs.has(term.slug) ||
        seenEnglish.has(enLower) ||
        seenArabic.has(arNorm)
      ) {
        continue;
      }

      seenIds.add(term.id);
      seenSlugs.add(term.slug);
      seenEnglish.add(enLower);
      seenArabic.add(arNorm);

      insertStmt.run(
        term.id,
        term.slug,
        term.category,
        term.subcategory || 'General',
        term.english_term,
        JSON.stringify(term.english_meanings || []),
        term.arabic_term,
        arNorm,
        term.transliteration,
        term.egyptian_arabic || null,
        term.egyptian_transliteration || null,
        term.plural || null,
        term.plural_transliteration || null,
        term.verb_form ? JSON.stringify(term.verb_form) : null,
        term.part_of_speech,
        term.definition_en,
        term.definition_ar,
        term.example_en,
        term.example_ar,
        JSON.stringify(term.synonyms_en || []),
        JSON.stringify(term.synonyms_ar || []),
        JSON.stringify(term.idioms || []),
        term.usage_notes || '',
        term.source_notes || null,
        term.review_status,
        term.is_ai_generated ? 1 : 0,
        term.is_term_of_day ? 1 : 0
      );
    }
    db.exec('COMMIT;');
  } catch (err) {
    db.exec('ROLLBACK;');
    throw err;
  }
}

export interface GetTermsOptions {
  query?: string;
  category?: string;
  subcategory?: string;
  partOfSpeech?: string;
  reviewStatus?: string;
  hasEgyptian?: boolean;
  hasPlural?: boolean;
  hasVerbForm?: boolean;
  page?: number;
  limit?: number;
  sortBy?: 'english' | 'created' | 'category';
  sortOrder?: 'asc' | 'desc';
}

export function parseDbRow(row: any): TermEntry {
  let verbFormParsed: any = undefined;
  if (row.verb_form) {
    try {
      verbFormParsed = JSON.parse(row.verb_form);
    } catch {
      verbFormParsed = row.verb_form;
    }
  }

  let englishMeanings: string[] = [];
  if (row.english_meanings) {
    try {
      englishMeanings = JSON.parse(row.english_meanings);
    } catch {}
  }

  let synonymsEn: string[] = [];
  if (row.synonyms_en) {
    try {
      synonymsEn = JSON.parse(row.synonyms_en);
    } catch {}
  }

  let synonymsAr: string[] = [];
  if (row.synonyms_ar) {
    try {
      synonymsAr = JSON.parse(row.synonyms_ar);
    } catch {}
  }

  let idioms: any[] = [];
  if (row.idioms) {
    try {
      idioms = JSON.parse(row.idioms);
    } catch {}
  }

  return {
    id: String(row.id),
    slug: String(row.slug),
    category: row.category as CategoryName,
    subcategory: String(row.subcategory || 'General'),
    english_term: String(row.english_term),
    english_meanings: englishMeanings,
    arabic_term: String(row.arabic_term),
    transliteration: String(row.transliteration || ''),
    egyptian_arabic: row.egyptian_arabic || undefined,
    egyptian_transliteration: row.egyptian_transliteration || undefined,
    plural: row.plural || undefined,
    plural_transliteration: row.plural_transliteration || undefined,
    verb_form: verbFormParsed,
    part_of_speech: String(row.part_of_speech),
    definition_en: String(row.definition_en || ''),
    definition_ar: String(row.definition_ar || ''),
    example_en: String(row.example_en || ''),
    example_ar: String(row.example_ar || ''),
    synonyms_en: synonymsEn,
    synonyms_ar: synonymsAr,
    idioms,
    usage_notes: String(row.usage_notes || ''),
    source_notes: row.source_notes || undefined,
    review_status: (row.review_status as ReviewStatus) || 'approved',
    is_ai_generated: Boolean(row.is_ai_generated),
    is_term_of_day: Boolean(row.is_term_of_day),
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

export function queryTerms(options: GetTermsOptions = {}) {
  const db = getDatabase();
  const conditions: string[] = [];
  const params: any[] = [];

  if (options.query && options.query.trim()) {
    const qRaw = options.query.trim().toLowerCase();
    const qNorm = normalizeArabic(options.query);
    conditions.push(`(
      LOWER(english_term) LIKE ? OR
      LOWER(COALESCE(english_meanings, '')) LIKE ? OR
      LOWER(transliteration) LIKE ? OR
      arabic_normalized LIKE ? OR
      LOWER(COALESCE(egyptian_arabic, '')) LIKE ? OR
      LOWER(COALESCE(egyptian_transliteration, '')) LIKE ? OR
      LOWER(COALESCE(plural, '')) LIKE ? OR
      LOWER(definition_en) LIKE ?
    )`);
    params.push(
      `%${qRaw}%`,
      `%${qRaw}%`,
      `%${qRaw}%`,
      `%${qNorm}%`,
      `%${qRaw}%`,
      `%${qRaw}%`,
      `%${qRaw}%`,
      `%${qRaw}%`
    );
  }

  if (options.category && options.category.trim()) {
    conditions.push('category = ?');
    params.push(options.category.trim());
  }

  if (options.subcategory && options.subcategory.trim()) {
    conditions.push('subcategory = ?');
    params.push(options.subcategory.trim());
  }

  if (options.partOfSpeech && options.partOfSpeech.trim()) {
    conditions.push('LOWER(part_of_speech) = ?');
    params.push(options.partOfSpeech.trim().toLowerCase());
  }

  if (options.reviewStatus && options.reviewStatus.trim()) {
    conditions.push('review_status = ?');
    params.push(options.reviewStatus.trim());
  }

  if (options.hasEgyptian) {
    conditions.push("(egyptian_arabic IS NOT NULL AND egyptian_arabic != '')");
  }

  if (options.hasPlural) {
    conditions.push("(plural IS NOT NULL AND plural != '')");
  }

  if (options.hasVerbForm) {
    conditions.push("(verb_form IS NOT NULL AND verb_form != '')");
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

  // Total matching count
  const countStmt = db.prepare(`SELECT COUNT(*) as total FROM terms ${whereClause}`);
  const totalRow = countStmt.get(...params) as { total: number };
  const total = totalRow.total;

  const page = Math.max(1, options.page || 1);
  const limit = Math.max(1, Math.min(10000, options.limit || 12));
  const offset = (page - 1) * limit;

  let orderCol = 'created_at';
  if (options.sortBy === 'english') orderCol = 'english_term';
  if (options.sortBy === 'category') orderCol = 'category';
  const orderDir = options.sortOrder === 'asc' ? 'ASC' : 'DESC';

  const selectStmt = db.prepare(`
    SELECT * FROM terms
    ${whereClause}
    ORDER BY ${orderCol} ${orderDir}
    LIMIT ? OFFSET ?
  `);

  const rows = selectStmt.all(...params, limit, offset);
  const terms = rows.map(parseDbRow);

  return {
    terms,
    total,
    page,
    limit,
    totalPages: Math.max(1, Math.ceil(total / limit)),
  };
}

export function getTermById(id: string): TermEntry | null {
  const db = getDatabase();
  const row = db.prepare('SELECT * FROM terms WHERE id = ?').get(id);
  return row ? parseDbRow(row) : null;
}

export function findDuplicates(englishTerm: string, arabicTerm: string): TermEntry[] {
  const db = getDatabase();
  const en = englishTerm.trim().toLowerCase();
  const arNorm = normalizeArabic(arabicTerm);

  const rows = db
    .prepare(
      `SELECT * FROM terms WHERE LOWER(english_term) = ? OR arabic_normalized = ?`
    )
    .all(en, arNorm);
  return rows.map(parseDbRow);
}

export function insertTerm(entry: Partial<TermEntry>): TermEntry {
  const db = getDatabase();
  const id = entry.id || `term-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
  const category = (entry.category as CategoryName) || 'Education';
  const subcategory = entry.subcategory || 'General';
  const englishTerm = (entry.english_term || 'Untitled Term').trim();
  const slug = entry.slug || slugifyTerm(category, englishTerm);
  const arabicTerm = (entry.arabic_term || '').trim();
  const arabicNormalized = computeNormalizedArabic(entry);

  const stmt = db.prepare(`
    INSERT INTO terms (
      id, slug, category, subcategory, english_term, english_meanings,
      arabic_term, arabic_normalized, transliteration,
      egyptian_arabic, egyptian_transliteration,
      plural, plural_transliteration, verb_form,
      part_of_speech, definition_en, definition_ar, example_en, example_ar,
      synonyms_en, synonyms_ar, idioms, usage_notes, source_notes,
      review_status, is_ai_generated, is_term_of_day, updated_at
    ) VALUES (
      ?, ?, ?, ?, ?, ?,
      ?, ?, ?,
      ?, ?,
      ?, ?, ?,
      ?, ?, ?, ?, ?,
      ?, ?, ?, ?, ?,
      ?, ?, ?, CURRENT_TIMESTAMP
    )
  `);

  stmt.run(
    id,
    slug,
    category,
    subcategory,
    englishTerm,
    JSON.stringify(entry.english_meanings || []),
    arabicTerm,
    arabicNormalized,
    entry.transliteration || '',
    entry.egyptian_arabic || null,
    entry.egyptian_transliteration || null,
    entry.plural || null,
    entry.plural_transliteration || null,
    entry.verb_form ? JSON.stringify(entry.verb_form) : null,
    entry.part_of_speech || 'noun',
    entry.definition_en || '',
    entry.definition_ar || '',
    entry.example_en || '',
    entry.example_ar || '',
    JSON.stringify(entry.synonyms_en || []),
    JSON.stringify(entry.synonyms_ar || []),
    JSON.stringify(entry.idioms || []),
    entry.usage_notes || '',
    entry.source_notes || null,
    entry.review_status || 'needs_review',
    entry.is_ai_generated ? 1 : 0,
    entry.is_term_of_day ? 1 : 0
  );

  return getTermById(id)!;
}

export function updateTerm(id: string, updates: Partial<TermEntry>): TermEntry | null {
  const db = getDatabase();
  const existing = getTermById(id);
  if (!existing) return null;

  const englishTerm = updates.english_term !== undefined ? updates.english_term.trim() : existing.english_term;
  const category = (updates.category as CategoryName) || existing.category;
  const subcategory = updates.subcategory !== undefined ? updates.subcategory.trim() : existing.subcategory;
  const arabicTerm = updates.arabic_term !== undefined ? updates.arabic_term.trim() : existing.arabic_term;
  const arabicNormalized = normalizeArabic(arabicTerm);

  const stmt = db.prepare(`
    UPDATE terms SET
      category = ?,
      subcategory = ?,
      english_term = ?,
      english_meanings = ?,
      arabic_term = ?,
      arabic_normalized = ?,
      transliteration = ?,
      egyptian_arabic = ?,
      egyptian_transliteration = ?,
      plural = ?,
      plural_transliteration = ?,
      verb_form = ?,
      part_of_speech = ?,
      definition_en = ?,
      definition_ar = ?,
      example_en = ?,
      example_ar = ?,
      synonyms_en = ?,
      synonyms_ar = ?,
      idioms = ?,
      usage_notes = ?,
      source_notes = ?,
      review_status = ?,
      updated_at = CURRENT_TIMESTAMP
    WHERE id = ?
  `);

  stmt.run(
    category,
    subcategory,
    englishTerm,
    JSON.stringify(updates.english_meanings ?? existing.english_meanings ?? []),
    arabicTerm,
    arabicNormalized,
    updates.transliteration ?? existing.transliteration,
    updates.egyptian_arabic !== undefined ? updates.egyptian_arabic : existing.egyptian_arabic || null,
    updates.egyptian_transliteration !== undefined ? updates.egyptian_transliteration : existing.egyptian_transliteration || null,
    updates.plural !== undefined ? updates.plural : existing.plural || null,
    updates.plural_transliteration !== undefined ? updates.plural_transliteration : existing.plural_transliteration || null,
    updates.verb_form !== undefined ? (updates.verb_form ? JSON.stringify(updates.verb_form) : null) : (existing.verb_form ? JSON.stringify(existing.verb_form) : null),
    updates.part_of_speech ?? existing.part_of_speech,
    updates.definition_en ?? existing.definition_en,
    updates.definition_ar ?? existing.definition_ar,
    updates.example_en ?? existing.example_en,
    updates.example_ar ?? existing.example_ar,
    JSON.stringify(updates.synonyms_en ?? existing.synonyms_en ?? []),
    JSON.stringify(updates.synonyms_ar ?? existing.synonyms_ar ?? []),
    JSON.stringify(updates.idioms ?? existing.idioms ?? []),
    updates.usage_notes ?? existing.usage_notes,
    updates.source_notes !== undefined ? updates.source_notes : existing.source_notes || null,
    updates.review_status ?? existing.review_status,
    id
  );

  return getTermById(id);
}

export function deleteTerm(id: string): boolean {
  const db = getDatabase();
  const stmt = db.prepare('DELETE FROM terms WHERE id = ?');
  stmt.run(id);
  return true;
}

export function importTerms(
  items: Array<Partial<TermEntry>>,
  options: { updateDuplicates?: boolean; defaultStatus?: ReviewStatus } = {}
): ImportReport {
  let importedCount = 0;
  let duplicatesCount = 0;
  let flaggedCount = 0;
  let skippedCount = 0;

  for (const item of items) {
    if (!item.english_term && !item.arabic_term) {
      skippedCount++;
      continue;
    }

    const en = (item.english_term || '').trim();
    const ar = (item.arabic_term || '').trim();

    // Check for duplicate
    const matches = findDuplicates(en, ar);
    const isDup = matches.length > 0;

    if (isDup) {
      duplicatesCount++;
      if (options.updateDuplicates && matches[0]) {
        updateTerm(matches[0].id, {
          ...item,
          review_status: item.review_status || 'needs_review',
        });
        importedCount++;
      } else {
        skippedCount++;
      }
      continue;
    }

    // Check if entry looks incomplete or corrupted -> flag for manual review
    const isCorruptedOrIncomplete =
      !en ||
      !ar ||
      ar.length < 2 ||
      item.definition_en === undefined ||
      item.definition_ar === undefined;

    const status: ReviewStatus = isCorruptedOrIncomplete
      ? 'flagged'
      : options.defaultStatus || (item.review_status as ReviewStatus) || 'needs_review';

    if (status === 'flagged') {
      flaggedCount++;
    }

    insertTerm({
      ...item,
      review_status: status,
      source_notes: item.source_notes || (isCorruptedOrIncomplete ? 'Flagged on import: incomplete or requires lexical review.' : undefined),
    });
    importedCount++;
  }

  return {
    totalProcessed: items.length,
    importedCount,
    duplicatesCount,
    flaggedCount,
    skippedCount,
  };
}

export function getDatabaseStats() {
  const db = getDatabase();

  const totalRow = db.prepare('SELECT COUNT(*) as total FROM terms').get() as { total: number };
  const approvedRow = db.prepare("SELECT COUNT(*) as c FROM terms WHERE review_status = 'approved'").get() as { c: number };
  const needsReviewRow = db.prepare("SELECT COUNT(*) as c FROM terms WHERE review_status = 'needs_review'").get() as { c: number };
  const flaggedRow = db.prepare("SELECT COUNT(*) as c FROM terms WHERE review_status = 'flagged'").get() as { c: number };

  const egyptianRow = db.prepare("SELECT COUNT(*) as c FROM terms WHERE egyptian_arabic IS NOT NULL AND egyptian_arabic != ''").get() as { c: number };
  const pluralRow = db.prepare("SELECT COUNT(*) as c FROM terms WHERE plural IS NOT NULL AND plural != ''").get() as { c: number };
  const verbFormRow = db.prepare("SELECT COUNT(*) as c FROM terms WHERE verb_form IS NOT NULL AND verb_form != ''").get() as { c: number };

  const catRows = db.prepare('SELECT category, COUNT(*) as count FROM terms GROUP BY category').all() as Array<{ category: string; count: number }>;
  const categoryCounts: Record<string, number> = {};
  for (const row of catRows) {
    categoryCounts[row.category] = row.count;
  }

  const subcatRows = db.prepare('SELECT category, subcategory, COUNT(*) as count FROM terms GROUP BY category, subcategory').all() as Array<{ category: string; subcategory: string; count: number }>;

  return {
    totalTerms: totalRow.total,
    approvedCount: approvedRow.c,
    needsReviewCount: needsReviewRow.c,
    flaggedCount: flaggedRow.c,
    hasEgyptianCount: egyptianRow.c,
    hasPluralCount: pluralRow.c,
    hasVerbFormCount: verbFormRow.c,
    categoryCounts,
    categoryBreakdown: categoryCounts,
    subcategories: subcatRows,
  };
}

export function exportDatabase(format: 'json' | 'csv' = 'json', category?: string): string {
  const db = getDatabase();
  let query = 'SELECT * FROM terms';
  const params: any[] = [];
  if (category) {
    query += ' WHERE category = ?';
    params.push(category);
  }
  query += ' ORDER BY category ASC, subcategory ASC, english_term ASC';

  const rows = db.prepare(query).all(...params).map(parseDbRow);

  if (format === 'json') {
    return JSON.stringify(rows, null, 2);
  }

  // CSV format
  const headers = [
    'id',
    'category',
    'subcategory',
    'english_term',
    'arabic_term',
    'transliteration',
    'egyptian_arabic',
    'egyptian_transliteration',
    'plural',
    'part_of_speech',
    'definition_en',
    'definition_ar',
    'example_en',
    'example_ar',
    'usage_notes',
    'source_notes',
    'review_status',
  ];

  const escapeCsv = (val: any) => {
    if (val === undefined || val === null) return '""';
    const str = String(val).replace(/"/g, '""');
    return `"${str}"`;
  };

  const lines = [headers.join(',')];
  for (const t of rows) {
    lines.push([
      escapeCsv(t.id),
      escapeCsv(t.category),
      escapeCsv(t.subcategory),
      escapeCsv(t.english_term),
      escapeCsv(t.arabic_term),
      escapeCsv(t.transliteration),
      escapeCsv(t.egyptian_arabic || ''),
      escapeCsv(t.egyptian_transliteration || ''),
      escapeCsv(t.plural || ''),
      escapeCsv(t.part_of_speech),
      escapeCsv(t.definition_en),
      escapeCsv(t.definition_ar),
      escapeCsv(t.example_en),
      escapeCsv(t.example_ar),
      escapeCsv(t.usage_notes),
      escapeCsv(t.source_notes || ''),
      escapeCsv(t.review_status),
    ].join(','));
  }

  return lines.join('\n');
}
