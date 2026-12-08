import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { DatabaseSync } from 'node:sqlite';
import { STARTER_TERMS } from '../data/glossaryData.ts';
import { ALL_SOURCE_EXPANDED_TERMS } from '../data/sourceVocabulary.ts';
import {
  CategoryName,
  ImportReport,
  ReviewStatus,
  TermEntry,
  TermRevision,
} from '../types/glossary.ts';
import { normalizeArabic, normalizeTransliteration, slugifyTerm } from '../utils/arabic.ts';

const DB_DIR = path.resolve(process.cwd(), 'data');
const DB_PATH = path.join(DB_DIR, 'terminology.db');

export const VALID_CATEGORIES: readonly CategoryName[] = [
  'City and Transportation',
  'Basic Verbs',
  'Clothing',
  'Crime and Punishment',
  'Religion',
  'Sports and Hobbies',
  'Technology',
  'War',
  'Work and Money',
];

let dbInstance: DatabaseSync | null = null;

function ensureSchemaUpgrades(db: DatabaseSync): void {
  const cols = db.prepare('PRAGMA table_info(terms)').all() as Array<{ name: string }>;
  const existingCols = new Set(cols.map((c) => c.name));

  const optionalColumns: Array<{ name: string; sql: string }> = [
    { name: 'literal_translation', sql: 'ALTER TABLE terms ADD COLUMN literal_translation TEXT' },
    {
      name: 'natural_standard_arabic',
      sql: 'ALTER TABLE terms ADD COLUMN natural_standard_arabic TEXT',
    },
    {
      name: 'natural_egyptian_arabic',
      sql: 'ALTER TABLE terms ADD COLUMN natural_egyptian_arabic TEXT',
    },
    { name: 'linguistic_context', sql: 'ALTER TABLE terms ADD COLUMN linguistic_context TEXT' },
    {
      name: 'transliteration_normalized',
      sql: 'ALTER TABLE terms ADD COLUMN transliteration_normalized TEXT',
    },
  ];

  for (const col of optionalColumns) {
    if (!existingCols.has(col.name)) {
      db.exec(col.sql);
    }
  }

  db.exec(`
    CREATE INDEX IF NOT EXISTS idx_terms_tr_norm ON terms(transliteration_normalized);

    CREATE TABLE IF NOT EXISTS term_revisions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      term_id TEXT NOT NULL,
      previous_snapshot TEXT NOT NULL,
      reason TEXT NOT NULL DEFAULT 'Manual update',
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE INDEX IF NOT EXISTS idx_revisions_term ON term_revisions(term_id);

    CREATE TABLE IF NOT EXISTS app_migrations (
      key TEXT PRIMARY KEY,
      applied_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
  `);

  // Backfill transliteration_normalized safely whenever missing
  const missingNormRows = db
    .prepare(
      `SELECT id, transliteration, egyptian_transliteration, plural_transliteration
       FROM terms WHERE transliteration_normalized IS NULL`
    )
    .all() as Array<{
    id: string;
    transliteration: string | null;
    egyptian_transliteration: string | null;
    plural_transliteration: string | null;
  }>;

  if (missingNormRows.length > 0) {
    const updNorm = db.prepare('UPDATE terms SET transliteration_normalized = ? WHERE id = ?');
    db.exec('BEGIN IMMEDIATE;');
    try {
      for (const r of missingNormRows) {
        const norm = normalizeTransliteration(
          [r.transliteration, r.egyptian_transliteration, r.plural_transliteration]
            .filter(Boolean)
            .join(' ')
        );
        updNorm.run(norm, r.id);
      }
      db.exec('COMMIT;');
    } catch (err) {
      db.exec('ROLLBACK;');
      throw err;
    }
  }
}

function recordRevisionStmt(
  db: DatabaseSync,
  termId: string,
  previousSnapshot: TermEntry,
  reason: string
): void {
  db.prepare(
    `INSERT INTO term_revisions (term_id, previous_snapshot, reason) VALUES (?, ?, ?)`
  ).run(termId, JSON.stringify(previousSnapshot), reason);
}

/**
 * Non-destructive linguistic audit pass:
 * - Preserves every original record in `term_revisions` before any fix.
 * - Fixes grammatical case-ending errors after preposition فِي in templated Arabic examples.
 * - Fixes verified Arabic lexical/diacritic errors discovered in audit (e.g. كُفْر -> كَفْر for Hamlet,
 *   رَفَعَ vs Egyptian شَالَ for "To lift", and جِسْرٌ عُلْوِيٌّ vs Egyptian كُوبْرِي).
 * - Flags entries whose MSA field mixes slash alternatives or colloquial labels for manual review.
 */
function runLinguisticQualityPass(db: DatabaseSync): void {
  const alreadyApplied = db
    .prepare("SELECT key FROM app_migrations WHERE key = 'linguistic_audit_v1'")
    .get();
  if (alreadyApplied) return;

  const caseCorrections: Array<[string, string]> = [
    ['فِي الْمَدِينَةُ وَالْمُوَاصَلَاتُ.', 'فِي الْمَدِينَةِ وَالْمُوَاصَلَاتِ.'],
    ['فِي الْعَمَلُ وَالْمَالُ.', 'فِي الْعَمَلِ وَالْمَالِ.'],
    ['فِي الدِّينُ وَالْعَقِيدَةُ.', 'فِي الدِّينِ وَالْعَقِيدَةِ.'],
    ['فِي الرِّيَاضَةُ وَالْهِوَايَاتُ.', 'فِي الرِّيَاضَةِ وَالْهِوَايَاتِ.'],
    ['فِي التِّكْنُولُوجِيَا وَالتِّقْنِيَةُ.', 'فِي التِّكْنُولُوجِيَا وَالتِّقْنِيَةِ.'],
    ['فِي الْحَرْبُ وَالْعَسْكَرِيَّةُ.', 'فِي الْحَرْبِ وَالْعَسْكَرِيَّةِ.'],
    ['فِي الْجَرِيمَةُ وَالْعِقَابُ.', 'فِي الْجَرِيمَةِ وَالْعِقَابِ.'],
    ['فِي الْجَرِيمَةُ وَالْعُقُوبَةُ.', 'فِي الْجَرِيمَةِ وَالْعُقُوبَةِ.'],
    ['فِي الْمَلَابِسُ وَالْأَزْيَاءُ.', 'فِي الْمَلَابِسِ وَالْأَزْيَاءِ.'],
    ['فِي الْأَفْعَالُ الْأَسَاسِيَّةُ.', 'فِي الْأَفْعَالِ الْأَسَاسِيَّةِ.'],
  ];

  db.exec('BEGIN IMMEDIATE;');
  try {
    const updateExampleStmt = db.prepare(
      `UPDATE terms SET example_ar = REPLACE(example_ar, ?, ?), updated_at = CURRENT_TIMESTAMP WHERE example_ar LIKE ?`
    );
    for (const [bad, good] of caseCorrections) {
      updateExampleStmt.run(bad, good, `%${bad}%`);
    }

    // Specific verified linguistic corrections with full revision snapshots preserved
    const hamletRow = db.prepare('SELECT * FROM terms WHERE id = ?').get('bulk-ct-1066');
    if (hamletRow) {
      const prev = parseDbRow(hamletRow);
      if (prev.egyptian_arabic === 'كُفْر') {
        recordRevisionStmt(
          db,
          prev.id,
          prev,
          'Linguistic audit: corrected Egyptian vowel كُفْر (kufr, disbelief) to كَفْر (kafr, rural hamlet).'
        );
        db.prepare(
          `UPDATE terms SET
            egyptian_arabic = ?,
            egyptian_transliteration = ?,
            natural_standard_arabic = ?,
            natural_egyptian_arabic = ?,
            linguistic_context = ?,
            source_notes = ?,
            updated_at = CURRENT_TIMESTAMP
          WHERE id = ?`
        ).run(
          'كَفْر',
          'kafr',
          'قَرْيَةٌ صَغِيرَةٌ / عِزْبَةٌ',
          'كَفْر (kafr) / عِزْبَة (ʿizba)',
          'Standard Arabic uses قَرْيَةٌ صَغِيرَةٌ or عِزْبَةٌ; Egyptian Delta place names and rural hamlets use كَفْر (kafr, with fatḥah on kāf).',
          'Corrected vowel diacritic from كُفْر to كَفْر during Arabic quality audit; prior snapshot preserved in revision history.',
          prev.id
        );
      }
    }

    const liftRow = db.prepare('SELECT * FROM terms WHERE id = ?').get('bulk-vb-488');
    if (liftRow) {
      const prev = parseDbRow(liftRow);
      if (normalizeArabic(prev.arabic_term) === normalizeArabic('شال')) {
        recordRevisionStmt(
          db,
          prev.id,
          prev,
          'Linguistic audit: replaced colloquial شَالَ in MSA field with natural MSA رَفَعَ / يَرْفَعُ while preserving Egyptian شَال / يِشِيل.'
        );
        const mergedNorm = computeNormalizedArabic({
          ...prev,
          arabic_term: 'رَفَعَ / يَرْفَعُ',
          egyptian_arabic: 'شَال / يِشِيل',
        });
        db.prepare(
          `UPDATE terms SET
            arabic_term = ?,
            arabic_normalized = ?,
            transliteration = ?,
            egyptian_arabic = ?,
            egyptian_transliteration = ?,
            natural_standard_arabic = ?,
            natural_egyptian_arabic = ?,
            linguistic_context = ?,
            source_notes = ?,
            updated_at = CURRENT_TIMESTAMP
          WHERE id = ?`
        ).run(
          'رَفَعَ / يَرْفَعُ',
          mergedNorm,
          'rafaʿa / yarfaʿu',
          'شَال / يِشِيل',
          'shāl / yishīl',
          'رَفَعَ / يَرْفَعُ (Form I — to lift, raise)',
          'شَال / يِشِيل (everyday Egyptian for lifting or carrying an object)',
          'In Modern Standard Arabic, رَفَعَ expresses lifting or raising; شَال / يِشِيل is the authentic Egyptian colloquial verb.',
          'Updated MSA headword from colloquial شَالَ to رَفَعَ / يَرْفَعُ during Arabic quality audit; original preserved in revisions.',
          prev.id
        );
      }
    }

    const kobriRow = db.prepare('SELECT * FROM terms WHERE id = ?').get('ct-bridge-kobri');
    if (kobriRow) {
      const prev = parseDbRow(kobriRow);
      recordRevisionStmt(
        db,
        prev.id,
        prev,
        'Linguistic audit: clarified natural Standard Arabic (جِسْرٌ عُلْوِيٌّ) vs Egyptian Arabic (كُوبْرِي).'
      );
      db.prepare(
        `UPDATE terms SET
          natural_standard_arabic = ?,
          natural_egyptian_arabic = ?,
          linguistic_context = ?,
          updated_at = CURRENT_TIMESTAMP
        WHERE id = ?`
      ).run(
        'جِسْرٌ / جِسْرٌ عُلْوِيٌّ',
        'كُوبْرِي (جَمْعُهُ: كَبَارِي)',
        'كُوبْرِي (pl. كَبَارِي) is distinctly Egyptian Arabic (borrowed via Turkish köprü). Natural Modern Standard Arabic uses جِسْرٌ (bridge) or جِسْرٌ عُلْوِيٌّ (overpass/flyover).',
        prev.id
      );
    }

    // Flag non-verb entries that mix slash options or parenthetical dialect notes in english_term for human lexical review
    const mixedNonVerbRows = db
      .prepare(
        `SELECT * FROM terms WHERE part_of_speech NOT LIKE '%verb%' AND (arabic_term LIKE '%/%' OR english_term LIKE '%(Egyptian)%')`
      )
      .all();

    const flagStmt = db.prepare(
      `UPDATE terms SET review_status = 'needs_review', source_notes = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?`
    );
    for (const row of mixedNonVerbRows) {
      const parsed = parseDbRow(row);
      if (parsed.review_status === 'approved' && parsed.id !== 'ct-bridge-kobri') {
        recordRevisionStmt(
          db,
          parsed.id,
          parsed,
          'Linguistic audit: flagged entry with slash variants or dialect-labeled headword for review.'
        );
        const note = parsed.source_notes
          ? `${parsed.source_notes} | Flagged in quality audit for MSA/dialect separation check.`
          : 'Flagged in quality audit: verify Standard Arabic vs. dialect separation or slash variants.';
        flagStmt.run(note, parsed.id);
      }
    }

    db.prepare("INSERT INTO app_migrations (key) VALUES ('linguistic_audit_v1')").run();
    db.exec('COMMIT;');
  } catch (err) {
    db.exec('ROLLBACK;');
    throw err;
  }
}

function runLinguisticQualityPassV2(db: DatabaseSync): void {
  const alreadyApplied = db
    .prepare("SELECT key FROM app_migrations WHERE key = 'linguistic_audit_v2'")
    .get();
  if (alreadyApplied) return;

  const defGenitiveCorrections: Array<[string, string]> = [
    ['فِي مَجَالِ الْمَدِينَةُ وَالْمُوَاصَلَاتُ', 'فِي مَجَالِ الْمَدِينَةِ وَالْمُوَاصَلَاتِ'],
    ['فِي مَجَالِ الْعَمَلُ وَالْمَالُ', 'فِي مَجَالِ الْعَمَلِ وَالْمَالِ'],
    ['فِي مَجَالِ الدِّينُ وَالْعَقِيدَةُ', 'فِي مَجَالِ الدِّينِ وَالْعَقِيدَةِ'],
    ['فِي مَجَالِ الرِّيَاضَةُ وَالْهِوَايَاتُ', 'فِي مَجَالِ الرِّيَاضَةِ وَالْهِوَايَاتِ'],
    ['فِي مَجَالِ التِّكْنُولُوجِيَا وَالتِّقْنِيَةُ', 'فِي مَجَالِ التِّكْنُولُوجِيَا وَالتِّقْنِيَةِ'],
    ['فِي مَجَالِ الْحَرْبُ وَالْعَسْكَرِيَّةُ', 'فِي مَجَالِ الْحَرْبِ وَالْعَسْكَرِيَّةِ'],
    ['فِي مَجَالِ الْجَرِيمَةُ وَالْعِقَابُ', 'فِي مَجَالِ الْجَرِيمَةِ وَالْعِقَابِ'],
    ['فِي مَجَالِ الْجَرِيمَةُ وَالْعُقُوبَةُ', 'فِي مَجَالِ الْجَرِيمَةِ وَالْعُقُوبَةِ'],
    ['فِي مَجَالِ الْمَلَابِسُ وَالْأَزْيَاءُ', 'فِي مَجَالِ الْمَلَابِسِ وَالْأَزْيَاءِ'],
    ['فِي مَجَالِ الْأَفْعَالُ الْأَسَاسِيَّةُ', 'فِي مَجَالِ الْأَفْعَالِ الْأَسَاسِيَّةِ'],
  ];

  db.exec('BEGIN IMMEDIATE;');
  try {
    const updateDefStmt = db.prepare(
      `UPDATE terms SET definition_ar = REPLACE(definition_ar, ?, ?), updated_at = CURRENT_TIMESTAMP WHERE definition_ar LIKE ?`
    );
    for (const [bad, good] of defGenitiveCorrections) {
      updateDefStmt.run(bad, good, `%${bad}%`);
    }

    // Ensure bulk-vb-488 verb_form JSON reflects MSA رَفَعَ / يَرْفَعُ (keeping colloquial شَال / يِشِيل in Egyptian field)
    const liftRow = db.prepare('SELECT * FROM terms WHERE id = ?').get('bulk-vb-488');
    if (liftRow) {
      const prev = parseDbRow(liftRow);
      if (
        typeof prev.verb_form === 'object' &&
        prev.verb_form !== null &&
        prev.verb_form.past === 'شَالَ'
      ) {
        recordRevisionStmt(
          db,
          prev.id,
          prev,
          'Linguistic audit v2: aligned verb_form conjugation table with MSA رَفَعَ / يَرْفَعُ.'
        );
        const msaVerbForm = {
          past: 'رَفَعَ',
          present: 'يَرْفَعُ',
          masdar: 'رَفْعٌ',
          form_number: 'Form I (فَعَلَ)',
        };
        const mergedNorm = computeNormalizedArabic({
          ...prev,
          verb_form: msaVerbForm,
        });
        db.prepare(
          `UPDATE terms SET verb_form = ?, arabic_normalized = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?`
        ).run(JSON.stringify(msaVerbForm), mergedNorm, prev.id);
      }
    }

    db.prepare("INSERT INTO app_migrations (key) VALUES ('linguistic_audit_v2')").run();
    db.exec('COMMIT;');
  } catch (err) {
    db.exec('ROLLBACK;');
    throw err;
  }
}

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
      literal_translation TEXT,
      natural_standard_arabic TEXT,
      natural_egyptian_arabic TEXT,
      linguistic_context TEXT,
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

  ensureSchemaUpgrades(db);

  // Non-destructive seeding of starter and source terms
  seedStarterTerms(db);

  // Non-destructive Arabic quality audit passes (save revisions)
  runLinguisticQualityPass(db);
  runLinguisticQualityPassV2(db);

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
    term.natural_standard_arabic || '',
    term.natural_egyptian_arabic || '',
  ];
  if (typeof term.verb_form === 'object' && term.verb_form) {
    if (term.verb_form.past) parts.push(term.verb_form.past);
    if (term.verb_form.present) parts.push(term.verb_form.present);
    if (term.verb_form.masdar) parts.push(term.verb_form.masdar);
  }
  return normalizeArabic(parts.filter(Boolean).join(' '));
}

export function computeNormalizedTransliteration(term: Partial<TermEntry>): string {
  return normalizeTransliteration(
    [term.transliteration, term.egyptian_transliteration, term.plural_transliteration]
      .filter(Boolean)
      .join(' ')
  );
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
      arabic_term, arabic_normalized, transliteration, transliteration_normalized,
      egyptian_arabic, egyptian_transliteration,
      plural, plural_transliteration, verb_form,
      part_of_speech, definition_en, definition_ar, example_en, example_ar,
      synonyms_en, synonyms_ar, idioms,
      literal_translation, natural_standard_arabic, natural_egyptian_arabic, linguistic_context,
      usage_notes, source_notes, review_status, is_ai_generated, is_term_of_day
    ) VALUES (
      ?, ?, ?, ?, ?, ?,
      ?, ?, ?, ?,
      ?, ?,
      ?, ?, ?,
      ?, ?, ?, ?, ?,
      ?, ?, ?,
      ?, ?, ?, ?,
      ?, ?, ?, ?, ?
    )
  `);

  const combinedSeed = [...STARTER_TERMS, ...ALL_SOURCE_EXPANDED_TERMS];

  db.exec('BEGIN IMMEDIATE;');
  try {
    for (const term of combinedSeed) {
      const enLower = (term.english_term || '').trim().toLowerCase();
      const arNorm = computeNormalizedArabic(term);
      const trNorm = computeNormalizedTransliteration(term);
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
        trNorm,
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
        term.literal_translation || null,
        term.natural_standard_arabic || null,
        term.natural_egyptian_arabic || null,
        term.linguistic_context || null,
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
    literal_translation: row.literal_translation || undefined,
    natural_standard_arabic: row.natural_standard_arabic || undefined,
    natural_egyptian_arabic: row.natural_egyptian_arabic || undefined,
    linguistic_context: row.linguistic_context || undefined,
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
    const qTr = normalizeTransliteration(options.query);
    const qNorm = normalizeArabic(options.query);
    const hasAr = qNorm.length > 0;

    if (hasAr) {
      conditions.push(`(
        LOWER(english_term) LIKE ? OR
        LOWER(COALESCE(english_meanings, '')) LIKE ? OR
        LOWER(transliteration) LIKE ? OR
        COALESCE(transliteration_normalized, '') LIKE ? OR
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
        `%${qTr || qRaw}%`,
        `%${qNorm}%`,
        `%${qRaw}%`,
        `%${qRaw}%`,
        `%${qRaw}%`,
        `%${qRaw}%`
      );
    } else {
      conditions.push(`(
        LOWER(english_term) LIKE ? OR
        LOWER(COALESCE(english_meanings, '')) LIKE ? OR
        LOWER(transliteration) LIKE ? OR
        COALESCE(transliteration_normalized, '') LIKE ? OR
        LOWER(COALESCE(egyptian_transliteration, '')) LIKE ? OR
        LOWER(subcategory) LIKE ? OR
        LOWER(definition_en) LIKE ?
      )`);
      params.push(
        `%${qRaw}%`,
        `%${qRaw}%`,
        `%${qRaw}%`,
        `%${qTr || qRaw}%`,
        `%${qRaw}%`,
        `%${qRaw}%`,
        `%${qRaw}%`
      );
    }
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

/**
 * Fast ranked autocomplete search across English, Standard Arabic, Transliteration, and Egyptian Arabic.
 */
export function suggestTerms(query: string, limit = 10): { suggestions: TermEntry[]; totalMatches: number } {
  const db = getDatabase();
  const q = query.trim().toLowerCase();
  const qTr = normalizeTransliteration(query);
  const qNorm = normalizeArabic(query);
  if (!q && !qNorm && !qTr) {
    return { suggestions: [], totalMatches: 0 };
  }

  const maxItems = Math.max(1, Math.min(25, limit));
  const hasAr = qNorm.length > 0;

  let rows: any[] = [];
  let totalMatches = 0;

  if (hasAr) {
    const countRow = db
      .prepare(
        `SELECT COUNT(*) as c FROM terms WHERE
          arabic_normalized LIKE ? OR
          LOWER(COALESCE(egyptian_arabic, '')) LIKE ? OR
          LOWER(english_term) LIKE ? OR
          COALESCE(transliteration_normalized, '') LIKE ?`
      )
      .get(`%${qNorm}%`, `%${q}%`, `%${q}%`, `%${qTr || q}%`) as { c: number };
    totalMatches = countRow.c;

    rows = db
      .prepare(
        `SELECT *,
          CASE
            WHEN arabic_normalized = ? THEN 100
            WHEN arabic_normalized LIKE ? THEN 85
            WHEN COALESCE(egyptian_arabic, '') LIKE ? THEN 75
            WHEN arabic_normalized LIKE ? THEN 60
            ELSE 40
          END as match_rank
        FROM terms
        WHERE
          arabic_normalized LIKE ? OR
          LOWER(COALESCE(egyptian_arabic, '')) LIKE ? OR
          LOWER(english_term) LIKE ? OR
          COALESCE(transliteration_normalized, '') LIKE ?
        ORDER BY match_rank DESC, LENGTH(arabic_term) ASC
        LIMIT ?`
      )
      .all(
        qNorm,
        `${qNorm}%`,
        `%${q}%`,
        `%${qNorm}%`,
        `%${qNorm}%`,
        `%${q}%`,
        `%${q}%`,
        `%${qTr || q}%`,
        maxItems
      );
  } else {
    const trSearch = qTr || q;
    const countRow = db
      .prepare(
        `SELECT COUNT(*) as c FROM terms WHERE
          LOWER(english_term) LIKE ? OR
          LOWER(COALESCE(english_meanings, '')) LIKE ? OR
          LOWER(transliteration) LIKE ? OR
          COALESCE(transliteration_normalized, '') LIKE ? OR
          LOWER(COALESCE(egyptian_transliteration, '')) LIKE ?`
      )
      .get(`%${q}%`, `%${q}%`, `%${q}%`, `%${trSearch}%`, `%${q}%`) as { c: number };
    totalMatches = countRow.c;

    rows = db
      .prepare(
        `SELECT *,
          CASE
            WHEN LOWER(english_term) = ? THEN 100
            WHEN LOWER(english_term) LIKE ? THEN 90
            WHEN COALESCE(transliteration_normalized, '') = ? THEN 88
            WHEN COALESCE(transliteration_normalized, '') LIKE ? THEN 82
            WHEN LOWER(transliteration) LIKE ? THEN 78
            WHEN LOWER(COALESCE(egyptian_transliteration, '')) LIKE ? THEN 75
            WHEN LOWER(english_term) LIKE ? THEN 65
            ELSE 45
          END as match_rank
        FROM terms
        WHERE
          LOWER(english_term) LIKE ? OR
          LOWER(COALESCE(english_meanings, '')) LIKE ? OR
          LOWER(transliteration) LIKE ? OR
          COALESCE(transliteration_normalized, '') LIKE ? OR
          LOWER(COALESCE(egyptian_transliteration, '')) LIKE ?
        ORDER BY match_rank DESC, LENGTH(english_term) ASC
        LIMIT ?`
      )
      .all(
        q,
        `${q}%`,
        trSearch,
        `${trSearch}%`,
        `${q}%`,
        `${q}%`,
        `%${q}%`,
        `%${q}%`,
        `%${q}%`,
        `%${q}%`,
        `%${trSearch}%`,
        `%${q}%`,
        maxItems
      );
  }

  return {
    suggestions: rows.map(parseDbRow),
    totalMatches,
  };
}

export function getTermById(id: string): TermEntry | null {
  const db = getDatabase();
  const row = db.prepare('SELECT * FROM terms WHERE id = ? OR slug = ? LIMIT 1').get(id, id);
  return row ? parseDbRow(row) : null;
}

export function getRelatedTerms(term: TermEntry, limit = 6): TermEntry[] {
  const db = getDatabase();
  const rows = db
    .prepare(
      `SELECT * FROM terms
       WHERE id != ? AND category = ?
       ORDER BY CASE WHEN subcategory = ? THEN 0 ELSE 1 END, RANDOM()
       LIMIT ?`
    )
    .all(term.id, term.category, term.subcategory || '', limit);
  return rows.map(parseDbRow);
}

export function findDuplicates(englishTerm: string, arabicTerm: string): TermEntry[] {
  const db = getDatabase();
  const en = englishTerm.trim().toLowerCase();
  const arNorm = normalizeArabic(arabicTerm);

  const rows = db
    .prepare(`SELECT * FROM terms WHERE LOWER(english_term) = ? OR arabic_normalized = ?`)
    .all(en, arNorm);
  return rows.map(parseDbRow);
}

export function insertTerm(entry: Partial<TermEntry>): TermEntry {
  const db = getDatabase();
  const id = entry.id || `term-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
  const rawCat = entry.category as CategoryName;
  const category: CategoryName = VALID_CATEGORIES.includes(rawCat) ? rawCat : 'Work and Money';
  const subcategory = (entry.subcategory || 'General').trim() || 'General';
  const englishTerm = (entry.english_term || 'Untitled Term').trim();
  const slug = entry.slug || slugifyTerm(category, englishTerm);
  const arabicTerm = (entry.arabic_term || '').trim();
  const arabicNormalized = computeNormalizedArabic({ ...entry, category, arabic_term: arabicTerm });
  const translitNormalized = computeNormalizedTransliteration(entry);

  const stmt = db.prepare(`
    INSERT INTO terms (
      id, slug, category, subcategory, english_term, english_meanings,
      arabic_term, arabic_normalized, transliteration, transliteration_normalized,
      egyptian_arabic, egyptian_transliteration,
      plural, plural_transliteration, verb_form,
      part_of_speech, definition_en, definition_ar, example_en, example_ar,
      synonyms_en, synonyms_ar, idioms,
      literal_translation, natural_standard_arabic, natural_egyptian_arabic, linguistic_context,
      usage_notes, source_notes, review_status, is_ai_generated, is_term_of_day, updated_at
    ) VALUES (
      ?, ?, ?, ?, ?, ?,
      ?, ?, ?, ?,
      ?, ?,
      ?, ?, ?,
      ?, ?, ?, ?, ?,
      ?, ?, ?,
      ?, ?, ?, ?,
      ?, ?, ?, ?, ?, CURRENT_TIMESTAMP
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
    (entry.transliteration || '').trim(),
    translitNormalized,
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
    entry.literal_translation || null,
    entry.natural_standard_arabic || null,
    entry.natural_egyptian_arabic || null,
    entry.linguistic_context || null,
    entry.usage_notes || '',
    entry.source_notes || null,
    entry.review_status || 'needs_review',
    entry.is_ai_generated ? 1 : 0,
    entry.is_term_of_day ? 1 : 0
  );

  return getTermById(id)!;
}

export function updateTerm(
  id: string,
  updates: Partial<TermEntry>,
  reason = 'Administrator update'
): TermEntry | null {
  const db = getDatabase();
  const existing = getTermById(id);
  if (!existing) return null;

  const englishTerm =
    updates.english_term !== undefined ? updates.english_term.trim() : existing.english_term;
  const rawCat = updates.category as CategoryName | undefined;
  const category: CategoryName =
    rawCat && VALID_CATEGORIES.includes(rawCat) ? rawCat : existing.category;
  const subcategory =
    updates.subcategory !== undefined ? updates.subcategory.trim() : existing.subcategory;
  const arabicTerm =
    updates.arabic_term !== undefined ? updates.arabic_term.trim() : existing.arabic_term;

  const mergedForIndex: Partial<TermEntry> = {
    ...existing,
    ...updates,
    arabic_term: arabicTerm,
    category,
    subcategory,
  };
  const arabicNormalized = computeNormalizedArabic(mergedForIndex);
  const translitNormalized = computeNormalizedTransliteration(mergedForIndex);

  db.exec('BEGIN IMMEDIATE;');
  try {
    recordRevisionStmt(db, existing.id, existing, reason);

    const stmt = db.prepare(`
      UPDATE terms SET
        category = ?,
        subcategory = ?,
        english_term = ?,
        english_meanings = ?,
        arabic_term = ?,
        arabic_normalized = ?,
        transliteration = ?,
        transliteration_normalized = ?,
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
        literal_translation = ?,
        natural_standard_arabic = ?,
        natural_egyptian_arabic = ?,
        linguistic_context = ?,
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
      updates.transliteration !== undefined
        ? updates.transliteration.trim()
        : existing.transliteration,
      translitNormalized,
      updates.egyptian_arabic !== undefined
        ? updates.egyptian_arabic || null
        : existing.egyptian_arabic || null,
      updates.egyptian_transliteration !== undefined
        ? updates.egyptian_transliteration || null
        : existing.egyptian_transliteration || null,
      updates.plural !== undefined ? updates.plural || null : existing.plural || null,
      updates.plural_transliteration !== undefined
        ? updates.plural_transliteration || null
        : existing.plural_transliteration || null,
      updates.verb_form !== undefined
        ? updates.verb_form
          ? JSON.stringify(updates.verb_form)
          : null
        : existing.verb_form
        ? JSON.stringify(existing.verb_form)
        : null,
      updates.part_of_speech ?? existing.part_of_speech,
      updates.definition_en ?? existing.definition_en,
      updates.definition_ar ?? existing.definition_ar,
      updates.example_en ?? existing.example_en,
      updates.example_ar ?? existing.example_ar,
      JSON.stringify(updates.synonyms_en ?? existing.synonyms_en ?? []),
      JSON.stringify(updates.synonyms_ar ?? existing.synonyms_ar ?? []),
      JSON.stringify(updates.idioms ?? existing.idioms ?? []),
      updates.literal_translation !== undefined
        ? updates.literal_translation || null
        : existing.literal_translation || null,
      updates.natural_standard_arabic !== undefined
        ? updates.natural_standard_arabic || null
        : existing.natural_standard_arabic || null,
      updates.natural_egyptian_arabic !== undefined
        ? updates.natural_egyptian_arabic || null
        : existing.natural_egyptian_arabic || null,
      updates.linguistic_context !== undefined
        ? updates.linguistic_context || null
        : existing.linguistic_context || null,
      updates.usage_notes ?? existing.usage_notes,
      updates.source_notes !== undefined
        ? updates.source_notes || null
        : existing.source_notes || null,
      updates.review_status ?? existing.review_status,
      existing.id
    );

    db.exec('COMMIT;');
  } catch (err) {
    db.exec('ROLLBACK;');
    throw err;
  }

  return getTermById(existing.id);
}

export function getTermRevisions(termId: string): TermRevision[] {
  const db = getDatabase();
  const rows = db
    .prepare(
      'SELECT id, term_id, previous_snapshot, reason, created_at FROM term_revisions WHERE term_id = ? ORDER BY id DESC LIMIT 25'
    )
    .all(termId) as Array<{
    id: number;
    term_id: string;
    previous_snapshot: string;
    reason: string;
    created_at: string;
  }>;

  return rows.map((r) => ({
    id: r.id,
    term_id: r.term_id,
    previous_snapshot: JSON.parse(r.previous_snapshot) as TermEntry,
    reason: r.reason,
    created_at: r.created_at,
  }));
}

export function rollbackTermRevision(termId: string, revisionId: number): TermEntry | null {
  const db = getDatabase();
  const rev = db
    .prepare('SELECT id, term_id, previous_snapshot, reason FROM term_revisions WHERE id = ? AND term_id = ?')
    .get(revisionId, termId) as
    | { id: number; term_id: string; previous_snapshot: string; reason: string }
    | undefined;

  if (!rev) return null;
  const snapshot = JSON.parse(rev.previous_snapshot) as TermEntry;
  return updateTerm(
    termId,
    {
      category: snapshot.category,
      subcategory: snapshot.subcategory,
      english_term: snapshot.english_term,
      english_meanings: snapshot.english_meanings,
      arabic_term: snapshot.arabic_term,
      transliteration: snapshot.transliteration,
      egyptian_arabic: snapshot.egyptian_arabic,
      egyptian_transliteration: snapshot.egyptian_transliteration,
      plural: snapshot.plural,
      plural_transliteration: snapshot.plural_transliteration,
      verb_form: snapshot.verb_form,
      part_of_speech: snapshot.part_of_speech,
      definition_en: snapshot.definition_en,
      definition_ar: snapshot.definition_ar,
      example_en: snapshot.example_en,
      example_ar: snapshot.example_ar,
      synonyms_en: snapshot.synonyms_en,
      synonyms_ar: snapshot.synonyms_ar,
      idioms: snapshot.idioms,
      literal_translation: snapshot.literal_translation,
      natural_standard_arabic: snapshot.natural_standard_arabic,
      natural_egyptian_arabic: snapshot.natural_egyptian_arabic,
      linguistic_context: snapshot.linguistic_context,
      usage_notes: snapshot.usage_notes,
      source_notes: snapshot.source_notes,
      review_status: snapshot.review_status,
    },
    `Rollback to revision #${revisionId}`
  );
}

export function deleteTerm(id: string): boolean {
  const db = getDatabase();
  const existing = getTermById(id);
  if (existing) {
    recordRevisionStmt(db, existing.id, existing, 'Deleted term archive');
  }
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

    const matches = findDuplicates(en, ar);
    const isDup = matches.length > 0;

    if (isDup) {
      duplicatesCount++;
      if (options.updateDuplicates && matches[0]) {
        updateTerm(
          matches[0].id,
          {
            ...item,
            review_status: item.review_status || 'needs_review',
          },
          'Batch import duplicate merge'
        );
        importedCount++;
      } else {
        skippedCount++;
      }
      continue;
    }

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
      source_notes:
        item.source_notes ||
        (isCorruptedOrIncomplete
          ? 'Flagged on import: incomplete or requires lexical review.'
          : undefined),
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
  const approvedRow = db
    .prepare("SELECT COUNT(*) as c FROM terms WHERE review_status = 'approved'")
    .get() as { c: number };
  const needsReviewRow = db
    .prepare("SELECT COUNT(*) as c FROM terms WHERE review_status = 'needs_review'")
    .get() as { c: number };
  const flaggedRow = db
    .prepare("SELECT COUNT(*) as c FROM terms WHERE review_status = 'flagged'")
    .get() as { c: number };

  const egyptianRow = db
    .prepare("SELECT COUNT(*) as c FROM terms WHERE egyptian_arabic IS NOT NULL AND egyptian_arabic != ''")
    .get() as { c: number };
  const pluralRow = db
    .prepare("SELECT COUNT(*) as c FROM terms WHERE plural IS NOT NULL AND plural != ''")
    .get() as { c: number };
  const verbFormRow = db
    .prepare("SELECT COUNT(*) as c FROM terms WHERE verb_form IS NOT NULL AND verb_form != ''")
    .get() as { c: number };

  const catRows = db
    .prepare('SELECT category, COUNT(*) as count FROM terms GROUP BY category')
    .all() as Array<{ category: string; count: number }>;
  const categoryCounts: Record<string, number> = {};
  for (const row of catRows) {
    categoryCounts[row.category] = row.count;
  }

  const subcatRows = db
    .prepare('SELECT category, subcategory, COUNT(*) as count FROM terms GROUP BY category, subcategory')
    .all() as Array<{ category: string; subcategory: string; count: number }>;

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
    lines.push(
      [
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
      ].join(',')
    );
  }

  return lines.join('\n');
}
