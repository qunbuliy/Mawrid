import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { DatabaseSync } from 'node:sqlite';
import { STARTER_TERMS } from '../data/glossaryData.ts';
import { ALL_SOURCE_EXPANDED_TERMS } from '../data/sourceVocabulary.ts';
import { SPECIALIZED_DISCIPLINES, SPECIALIZED_SEED_TERMS } from '../data/disciplinesData.ts';
import {
  CategoryName,
  CategoryRecord,
  ImportReport,
  MultilingualEquivalents,
  ReviewStatus,
  SearchLanguageScope,
  TermEntry,
  TermRevision,
  TermScope,
  TieredSearchResult,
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
  'Media and Communication',
  'Technology and Artificial Intelligence',
  'Medicine and Health Sciences',
  'Law',
  'Economics and Business',
  'Education',
  'Political Science and International Relations',
  'Islamic Studies',
  'Engineering',
  'Social Sciences',
];

let dbInstance: DatabaseSync | null = null;

export function normalizeMultilingual(text: string): string {
  if (!text) return '';
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[’‘`']/g, "'")
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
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

export function computeNormalizedMultilingual(eq?: MultilingualEquivalents): string {
  if (!eq || typeof eq !== 'object') return '';
  return normalizeMultilingual(
    Object.values(eq)
      .filter((v): v is string => typeof v === 'string' && v.trim().length > 0)
      .join(' | ')
  );
}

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
    { name: 'discipline', sql: 'ALTER TABLE terms ADD COLUMN discipline TEXT' },
    { name: 'term_scope', sql: "ALTER TABLE terms ADD COLUMN term_scope TEXT NOT NULL DEFAULT 'general'" },
    { name: 'multilingual_equivalents', sql: 'ALTER TABLE terms ADD COLUMN multilingual_equivalents TEXT' },
    { name: 'multilingual_normalized', sql: 'ALTER TABLE terms ADD COLUMN multilingual_normalized TEXT' },
    { name: 'detailed_explanation', sql: 'ALTER TABLE terms ADD COLUMN detailed_explanation TEXT' },
    { name: 'source_reference', sql: 'ALTER TABLE terms ADD COLUMN source_reference TEXT' },
    { name: 'verified_at', sql: 'ALTER TABLE terms ADD COLUMN verified_at TEXT' },
  ];

  for (const col of optionalColumns) {
    if (!existingCols.has(col.name)) {
      db.exec(col.sql);
    }
  }

  db.exec(`
    CREATE INDEX IF NOT EXISTS idx_terms_tr_norm ON terms(transliteration_normalized);
    CREATE INDEX IF NOT EXISTS idx_terms_discipline ON terms(discipline);
    CREATE INDEX IF NOT EXISTS idx_terms_scope ON terms(term_scope);
    CREATE INDEX IF NOT EXISTS idx_terms_multi_norm ON terms(multilingual_normalized);

    CREATE TABLE IF NOT EXISTS categories (
      id TEXT PRIMARY KEY,
      slug TEXT UNIQUE NOT NULL,
      name_en TEXT NOT NULL,
      name_ar TEXT NOT NULL,
      name_fr TEXT,
      name_es TEXT,
      description_en TEXT NOT NULL,
      description_ar TEXT NOT NULL,
      subcategories TEXT NOT NULL DEFAULT '[]',
      icon TEXT NOT NULL DEFAULT 'book-open',
      is_featured INTEGER NOT NULL DEFAULT 1,
      display_order INTEGER NOT NULL DEFAULT 100,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE INDEX IF NOT EXISTS idx_categories_slug ON categories(slug);
    CREATE INDEX IF NOT EXISTS idx_categories_order ON categories(display_order);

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

function seedCategories(db: DatabaseSync): void {
  const insertCat = db.prepare(`
    INSERT OR IGNORE INTO categories (
      id, slug, name_en, name_ar, name_fr, name_es,
      description_en, description_ar, subcategories, icon, is_featured, display_order
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  db.exec('BEGIN IMMEDIATE;');
  try {
    for (const d of SPECIALIZED_DISCIPLINES) {
      insertCat.run(
        d.id,
        d.slug,
        d.name_en,
        d.name_ar,
        d.name_fr || null,
        d.name_es || null,
        d.description_en,
        d.description_ar,
        JSON.stringify(d.subcategories || []),
        d.icon || 'book-open',
        d.is_featured ? 1 : 0,
        d.display_order
      );
    }
    db.exec('COMMIT;');
  } catch (err) {
    db.exec('ROLLBACK;');
    throw err;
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

export function inferDisciplineAndScope(
  category: string,
  subcategory: string,
  explicitDiscipline?: string,
  explicitScope?: TermScope
): { discipline: string; term_scope: TermScope } {
  const cat = (category || '').trim();
  const sub = (subcategory || '').trim();

  if (explicitDiscipline && explicitScope) {
    return { discipline: explicitDiscipline, term_scope: explicitScope };
  }

  // Already one of the 10 specialized disciplines
  const disciplineMatch = SPECIALIZED_DISCIPLINES.find(
    (d) => d.name_en.toLowerCase() === cat.toLowerCase()
  );
  if (disciplineMatch) {
    return {
      discipline: explicitDiscipline || disciplineMatch.name_en,
      term_scope: explicitScope || 'specialized',
    };
  }

  // Careful, accurate domain classification without breaking existing `category`
  if (cat === 'Technology') {
    if (
      [
        'Telecommunications',
        'Semiconductors',
        'Infrastructure',
        'Energy Tech',
        'Space Tech',
        'Electronics',
      ].includes(sub)
    ) {
      return { discipline: 'Engineering', term_scope: 'specialized' };
    }
    if (sub === 'HealthTech') {
      return { discipline: 'Medicine and Health Sciences', term_scope: 'specialized' };
    }
    if (sub === 'EdTech') {
      return { discipline: 'Education', term_scope: 'specialized' };
    }
    if (sub === 'Fintech') {
      return { discipline: 'Economics and Business', term_scope: 'specialized' };
    }
    if (['Accessories', 'Tech Verbs'].includes(sub)) {
      return {
        discipline: 'Technology and Artificial Intelligence',
        term_scope: 'general',
      };
    }
    return {
      discipline: 'Technology and Artificial Intelligence',
      term_scope: 'specialized',
    };
  }

  if (cat === 'Crime and Punishment') {
    if (sub === 'Criminology') {
      return { discipline: 'Social Sciences', term_scope: 'specialized' };
    }
    if (sub.includes('Verbs')) {
      return { discipline: 'Law', term_scope: 'general' };
    }
    return { discipline: 'Law', term_scope: 'specialized' };
  }

  if (cat === 'Work and Money') {
    if (sub === 'Journalism & Media') {
      return { discipline: 'Media and Communication', term_scope: 'specialized' };
    }
    if (sub === 'Corporate Law' || sub === 'Contracts') {
      return { discipline: 'Law', term_scope: 'specialized' };
    }
    if (
      [
        'Professions',
        'Workplace & Office',
        'Workplace Verbs',
        'Financial Verbs',
        'Trade Verbs',
        'Economics Verbs',
        'Real Estate Verbs',
      ].includes(sub)
    ) {
      return { discipline: 'Economics and Business', term_scope: 'general' };
    }
    return { discipline: 'Economics and Business', term_scope: 'specialized' };
  }

  if (cat === 'Religion') {
    if (sub === 'Islamic Education') {
      return { discipline: 'Education', term_scope: 'specialized' };
    }
    if (sub === 'Islamic Governance') {
      return {
        discipline: 'Political Science and International Relations',
        term_scope: 'specialized',
      };
    }
    if (sub === 'Islamic Finance') {
      return { discipline: 'Economics and Business', term_scope: 'specialized' };
    }
    if (sub === 'Religious Verbs') {
      return { discipline: 'Islamic Studies', term_scope: 'general' };
    }
    return { discipline: 'Islamic Studies', term_scope: 'specialized' };
  }

  if (cat === 'War') {
    if (
      [
        'Diplomacy & Peace',
        'International Security',
        'Humanitarian Law',
        'Law of War',
        'Treaties & International Law',
        'Peacekeeping & Diplomacy',
        'Arms Control',
        'Defense Policy',
        'Strategy',
        'Conflict & Strategy',
      ].includes(sub)
    ) {
      return {
        discipline: 'Political Science and International Relations',
        term_scope: 'specialized',
      };
    }
    if (sub === 'Military Medicine') {
      return { discipline: 'Medicine and Health Sciences', term_scope: 'specialized' };
    }
    return {
      discipline: 'Political Science and International Relations',
      term_scope: 'general',
    };
  }

  // Ordinary vocabulary categories preserved intact as general lexicon
  return {
    discipline: explicitDiscipline || cat,
    term_scope: explicitScope || 'general',
  };
}

function runDisciplineClassificationMigration(db: DatabaseSync): void {
  const alreadyApplied = db
    .prepare("SELECT key FROM app_migrations WHERE key = 'terminology_disciplines_v3'")
    .get();
  if (alreadyApplied) return;

  const rows = db
    .prepare(
      `SELECT id, category, subcategory, discipline, term_scope, multilingual_equivalents, review_status, created_at, updated_at
       FROM terms`
    )
    .all() as Array<{
    id: string;
    category: string;
    subcategory: string;
    discipline: string | null;
    term_scope: string | null;
    multilingual_equivalents: string | null;
    review_status: string;
    created_at: string;
    updated_at: string;
  }>;

  const upd = db.prepare(`
    UPDATE terms SET
      discipline = ?,
      term_scope = ?,
      multilingual_normalized = COALESCE(multilingual_normalized, ?),
      verified_at = COALESCE(verified_at, ?)
    WHERE id = ?
  `);

  db.exec('BEGIN IMMEDIATE;');
  try {
    for (const r of rows) {
      const inferred = inferDisciplineAndScope(
        r.category,
        r.subcategory,
        r.discipline || undefined,
        r.term_scope === 'specialized' || r.term_scope === 'general'
          ? (r.term_scope as TermScope)
          : undefined
      );
      let multiNorm = '';
      if (r.multilingual_equivalents) {
        try {
          multiNorm = computeNormalizedMultilingual(JSON.parse(r.multilingual_equivalents));
        } catch {}
      }
      const verifiedDate =
        r.review_status === 'approved'
          ? (r.updated_at || r.created_at || '2026-12-08').slice(0, 10)
          : null;
      upd.run(inferred.discipline, inferred.term_scope, multiNorm || null, verifiedDate, r.id);
    }

    db.prepare("INSERT INTO app_migrations (key) VALUES ('terminology_disciplines_v3')").run();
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
      discipline TEXT,
      subcategory TEXT NOT NULL DEFAULT 'General',
      term_scope TEXT NOT NULL DEFAULT 'general',
      english_term TEXT NOT NULL,
      english_meanings TEXT,
      arabic_term TEXT NOT NULL,
      arabic_normalized TEXT NOT NULL,
      transliteration TEXT NOT NULL,
      egyptian_arabic TEXT,
      egyptian_transliteration TEXT,
      multilingual_equivalents TEXT,
      multilingual_normalized TEXT,
      plural TEXT,
      plural_transliteration TEXT,
      verb_form TEXT,
      part_of_speech TEXT NOT NULL,
      definition_en TEXT NOT NULL,
      definition_ar TEXT NOT NULL,
      detailed_explanation TEXT,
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
      source_reference TEXT,
      verified_at TEXT,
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
  seedCategories(db);
  seedStarterTerms(db);
  runLinguisticQualityPass(db);
  runLinguisticQualityPassV2(db);
  runDisciplineClassificationMigration(db);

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
      id, slug, category, discipline, subcategory, term_scope, english_term, english_meanings,
      arabic_term, arabic_normalized, transliteration, transliteration_normalized,
      egyptian_arabic, egyptian_transliteration, multilingual_equivalents, multilingual_normalized,
      plural, plural_transliteration, verb_form,
      part_of_speech, definition_en, definition_ar, detailed_explanation, example_en, example_ar,
      synonyms_en, synonyms_ar, idioms,
      literal_translation, natural_standard_arabic, natural_egyptian_arabic, linguistic_context,
      usage_notes, source_notes, source_reference, verified_at, review_status, is_ai_generated, is_term_of_day
    ) VALUES (
      ?, ?, ?, ?, ?, ?, ?, ?,
      ?, ?, ?, ?,
      ?, ?, ?, ?,
      ?, ?, ?,
      ?, ?, ?, ?, ?, ?,
      ?, ?, ?,
      ?, ?, ?, ?,
      ?, ?, ?, ?, ?, ?, ?
    )
  `);

  const combinedSeed = [...SPECIALIZED_SEED_TERMS, ...STARTER_TERMS, ...ALL_SOURCE_EXPANDED_TERMS];

  db.exec('BEGIN IMMEDIATE;');
  try {
    for (const term of combinedSeed) {
      const enLower = (term.english_term || '').trim().toLowerCase();
      const arNorm = computeNormalizedArabic(term);
      const trNorm = computeNormalizedTransliteration(term);
      const multiNorm = computeNormalizedMultilingual(term.multilingual_equivalents);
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

      const inferred = inferDisciplineAndScope(
        term.category,
        term.subcategory || 'General',
        term.discipline,
        term.term_scope
      );

      insertStmt.run(
        term.id,
        term.slug,
        term.category,
        inferred.discipline,
        term.subcategory || 'General',
        inferred.term_scope,
        term.english_term,
        JSON.stringify(term.english_meanings || []),
        term.arabic_term,
        arNorm,
        term.transliteration,
        trNorm,
        term.egyptian_arabic || null,
        term.egyptian_transliteration || null,
        term.multilingual_equivalents ? JSON.stringify(term.multilingual_equivalents) : null,
        multiNorm || null,
        term.plural || null,
        term.plural_transliteration || null,
        term.verb_form ? JSON.stringify(term.verb_form) : null,
        term.part_of_speech,
        term.definition_en,
        term.definition_ar,
        term.detailed_explanation || null,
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
        term.source_reference || null,
        term.verified_at || (term.review_status === 'approved' ? '2026-12-08' : null),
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

export function isValidCategoryOrDiscipline(name: string): boolean {
  const trimmed = (name || '').trim();
  if (!trimmed) return false;
  if ((VALID_CATEGORIES as readonly string[]).includes(trimmed)) return true;
  const db = getDatabase();
  const row = db
    .prepare('SELECT id FROM categories WHERE LOWER(name_en) = LOWER(?) OR LOWER(slug) = LOWER(?) LIMIT 1')
    .get(trimmed, trimmed);
  return Boolean(row);
}

function parseCategoryRow(row: any, termCount?: number): CategoryRecord {
  let subcategories: string[] = [];
  if (row.subcategories) {
    try {
      const parsed = JSON.parse(row.subcategories);
      if (Array.isArray(parsed)) subcategories = parsed.map(String);
    } catch {}
  }
  return {
    id: String(row.id),
    slug: String(row.slug),
    name_en: String(row.name_en),
    name_ar: String(row.name_ar),
    name_fr: row.name_fr || undefined,
    name_es: row.name_es || undefined,
    description_en: String(row.description_en || ''),
    description_ar: String(row.description_ar || ''),
    subcategories,
    icon: String(row.icon || 'book-open'),
    is_featured: Boolean(row.is_featured),
    display_order: Number(row.display_order || 100),
    term_count: termCount,
  };
}

export function getCategories(includeCounts = true): CategoryRecord[] {
  const db = getDatabase();
  const rows = db
    .prepare('SELECT * FROM categories ORDER BY display_order ASC, name_en ASC')
    .all() as any[];

  if (!includeCounts) {
    return rows.map((r) => parseCategoryRow(r));
  }

  const countRows = db
    .prepare(
      `SELECT COALESCE(discipline, category) as disc, COUNT(*) as c
       FROM terms
       WHERE term_scope = 'specialized'
       GROUP BY COALESCE(discipline, category)`
    )
    .all() as Array<{ disc: string; c: number }>;

  const countMap = new Map<string, number>();
  for (const cr of countRows) {
    countMap.set(cr.disc, cr.c);
  }

  return rows.map((r) => parseCategoryRow(r, countMap.get(String(r.name_en)) || 0));
}

export function getCategoryBySlug(slugOrId: string): CategoryRecord | null {
  const db = getDatabase();
  const row = db
    .prepare('SELECT * FROM categories WHERE slug = ? OR id = ? OR LOWER(name_en) = LOWER(?) LIMIT 1')
    .get(slugOrId, slugOrId, slugOrId) as any;
  if (!row) return null;
  const countRow = db
    .prepare(
      `SELECT COUNT(*) as c FROM terms WHERE (discipline = ? OR category = ?) AND term_scope = 'specialized'`
    )
    .get(row.name_en, row.name_en) as { c: number };
  return parseCategoryRow(row, countRow.c);
}

export function createCategory(input: {
  name_en: string;
  name_ar: string;
  name_fr?: string;
  name_es?: string;
  description_en?: string;
  description_ar?: string;
  subcategories?: string[];
  icon?: string;
  is_featured?: boolean;
  display_order?: number;
}): CategoryRecord {
  const db = getDatabase();
  const nameEn = input.name_en.trim();
  const nameAr = input.name_ar.trim();
  const baseSlug = slugifyTerm('disc', nameEn).replace(/^disc-/, '') || `category-${Date.now()}`;

  const existing = db
    .prepare('SELECT id FROM categories WHERE slug = ? OR LOWER(name_en) = LOWER(?)')
    .get(baseSlug, nameEn);
  if (existing) {
    throw new Error('A category or discipline with this name already exists.');
  }

  const id = baseSlug;
  const subcategories = Array.isArray(input.subcategories)
    ? input.subcategories.map((s) => s.trim()).filter(Boolean)
    : [];

  db.prepare(
    `INSERT INTO categories (
      id, slug, name_en, name_ar, name_fr, name_es,
      description_en, description_ar, subcategories, icon, is_featured, display_order
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    id,
    baseSlug,
    nameEn,
    nameAr,
    input.name_fr?.trim() || null,
    input.name_es?.trim() || null,
    (input.description_en || '').trim() || `Specialized multilingual terminology in ${nameEn}.`,
    (input.description_ar || '').trim() || `مصطلحات علمية ومهنية متخصصة في مجال ${nameAr}.`,
    JSON.stringify(subcategories),
    (input.icon || 'book-open').trim(),
    input.is_featured === false ? 0 : 1,
    typeof input.display_order === 'number' ? input.display_order : 50
  );

  return getCategoryBySlug(baseSlug)!;
}

export function updateCategory(
  idOrSlug: string,
  updates: Partial<{
    name_en: string;
    name_ar: string;
    name_fr: string;
    name_es: string;
    description_en: string;
    description_ar: string;
    subcategories: string[];
    icon: string;
    is_featured: boolean;
    display_order: number;
  }>
): CategoryRecord | null {
  const db = getDatabase();
  const existing = getCategoryBySlug(idOrSlug);
  if (!existing) return null;

  const nameEn = updates.name_en !== undefined ? updates.name_en.trim() : existing.name_en;
  const nameAr = updates.name_ar !== undefined ? updates.name_ar.trim() : existing.name_ar;
  const subcategories =
    updates.subcategories !== undefined
      ? updates.subcategories.map((s) => s.trim()).filter(Boolean)
      : existing.subcategories;

  db.exec('BEGIN IMMEDIATE;');
  try {
    db.prepare(
      `UPDATE categories SET
        name_en = ?,
        name_ar = ?,
        name_fr = ?,
        name_es = ?,
        description_en = ?,
        description_ar = ?,
        subcategories = ?,
        icon = ?,
        is_featured = ?,
        display_order = ?,
        updated_at = CURRENT_TIMESTAMP
      WHERE id = ?`
    ).run(
      nameEn,
      nameAr,
      updates.name_fr !== undefined ? updates.name_fr.trim() || null : existing.name_fr || null,
      updates.name_es !== undefined ? updates.name_es.trim() || null : existing.name_es || null,
      updates.description_en !== undefined ? updates.description_en.trim() : existing.description_en,
      updates.description_ar !== undefined ? updates.description_ar.trim() : existing.description_ar,
      JSON.stringify(subcategories),
      updates.icon !== undefined ? updates.icon.trim() : existing.icon,
      updates.is_featured !== undefined
        ? updates.is_featured
          ? 1
          : 0
        : existing.is_featured
        ? 1
        : 0,
      updates.display_order !== undefined ? updates.display_order : existing.display_order,
      existing.id
    );

    if (nameEn !== existing.name_en) {
      db.prepare('UPDATE terms SET discipline = ? WHERE discipline = ?').run(nameEn, existing.name_en);
      db.prepare('UPDATE terms SET category = ? WHERE category = ?').run(nameEn, existing.name_en);
    }

    db.exec('COMMIT;');
  } catch (err) {
    db.exec('ROLLBACK;');
    throw err;
  }

  return getCategoryBySlug(existing.id);
}

export function deleteCategory(idOrSlug: string): { deleted: boolean; reason?: string } {
  const db = getDatabase();
  const existing = getCategoryBySlug(idOrSlug);
  if (!existing) return { deleted: false, reason: 'Category not found.' };

  const countRow = db
    .prepare('SELECT COUNT(*) as c FROM terms WHERE discipline = ? OR category = ?')
    .get(existing.name_en, existing.name_en) as { c: number };

  if (countRow.c > 0) {
    return {
      deleted: false,
      reason: `Cannot delete "${existing.name_en}" while ${countRow.c} terms remain assigned to it.`,
    };
  }

  db.prepare('DELETE FROM categories WHERE id = ?').run(existing.id);
  return { deleted: true };
}

export interface GetTermsOptions {
  query?: string;
  category?: string;
  discipline?: string;
  subcategory?: string;
  partOfSpeech?: string;
  reviewStatus?: string;
  termScope?: TermScope | 'all';
  language?: SearchLanguageScope;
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

  let multilingualEquivalents: MultilingualEquivalents | undefined = undefined;
  if (row.multilingual_equivalents) {
    try {
      const parsed = JSON.parse(row.multilingual_equivalents);
      if (parsed && typeof parsed === 'object') {
        multilingualEquivalents = parsed;
      }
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
    discipline: row.discipline ? String(row.discipline) : String(row.category),
    subcategory: String(row.subcategory || 'General'),
    term_scope: (row.term_scope === 'specialized' ? 'specialized' : 'general') as TermScope,
    english_term: String(row.english_term),
    english_meanings: englishMeanings,
    arabic_term: String(row.arabic_term),
    transliteration: String(row.transliteration || ''),
    egyptian_arabic: row.egyptian_arabic || undefined,
    egyptian_transliteration: row.egyptian_transliteration || undefined,
    multilingual_equivalents: multilingualEquivalents,
    plural: row.plural || undefined,
    plural_transliteration: row.plural_transliteration || undefined,
    verb_form: verbFormParsed,
    part_of_speech: String(row.part_of_speech),
    definition_en: String(row.definition_en || ''),
    definition_ar: String(row.definition_ar || ''),
    detailed_explanation: row.detailed_explanation || undefined,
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
    source_reference: row.source_reference || undefined,
    verified_at: row.verified_at || undefined,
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
    const qMulti = normalizeMultilingual(options.query);
    const hasAr = qNorm.length > 0;
    const lang = options.language || 'all';

    if (lang === 'en') {
      conditions.push(`(
        LOWER(english_term) LIKE ? OR
        LOWER(COALESCE(english_meanings, '')) LIKE ? OR
        LOWER(COALESCE(synonyms_en, '')) LIKE ? OR
        LOWER(definition_en) LIKE ?
      )`);
      params.push(`%${qRaw}%`, `%${qRaw}%`, `%${qRaw}%`, `%${qRaw}%`);
    } else if (lang === 'ar') {
      conditions.push(`(
        arabic_normalized LIKE ? OR
        LOWER(COALESCE(plural, '')) LIKE ? OR
        LOWER(COALESCE(synonyms_ar, '')) LIKE ? OR
        LOWER(definition_ar) LIKE ?
      )`);
      params.push(`%${qNorm || qRaw}%`, `%${qRaw}%`, `%${qRaw}%`, `%${qRaw}%`);
    } else if (lang === 'egyptian') {
      conditions.push(`(
        LOWER(COALESCE(egyptian_arabic, '')) LIKE ? OR
        LOWER(COALESCE(egyptian_transliteration, '')) LIKE ? OR
        LOWER(COALESCE(natural_egyptian_arabic, '')) LIKE ?
      )`);
      params.push(`%${qRaw}%`, `%${qTr || qRaw}%`, `%${qRaw}%`);
    } else if (lang === 'fr' || lang === 'es') {
      conditions.push(`COALESCE(multilingual_normalized, '') LIKE ?`);
      params.push(`%${qMulti || qRaw}%`);
    } else if (hasAr) {
      conditions.push(`(
        LOWER(english_term) LIKE ? OR
        LOWER(COALESCE(english_meanings, '')) LIKE ? OR
        LOWER(transliteration) LIKE ? OR
        COALESCE(transliteration_normalized, '') LIKE ? OR
        arabic_normalized LIKE ? OR
        LOWER(COALESCE(egyptian_arabic, '')) LIKE ? OR
        LOWER(COALESCE(egyptian_transliteration, '')) LIKE ? OR
        COALESCE(multilingual_normalized, '') LIKE ? OR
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
        `%${qMulti || qRaw}%`,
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
        COALESCE(multilingual_normalized, '') LIKE ? OR
        LOWER(subcategory) LIKE ? OR
        LOWER(definition_en) LIKE ?
      )`);
      params.push(
        `%${qRaw}%`,
        `%${qRaw}%`,
        `%${qRaw}%`,
        `%${qTr || qRaw}%`,
        `%${qRaw}%`,
        `%${qMulti || qRaw}%`,
        `%${qRaw}%`,
        `%${qRaw}%`
      );
    }
  }

  const targetCat = (options.discipline || options.category || '').trim();
  if (targetCat) {
    conditions.push('(discipline = ? OR category = ?)');
    params.push(targetCat, targetCat);
  }

  if (options.subcategory && options.subcategory.trim()) {
    conditions.push('subcategory = ?');
    params.push(options.subcategory.trim());
  }

  if (options.termScope && options.termScope !== 'all') {
    conditions.push('term_scope = ?');
    params.push(options.termScope);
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
    ORDER BY CASE WHEN term_scope = 'specialized' THEN 0 ELSE 1 END, ${orderCol} ${orderDir}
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

function splitSegments(value: string | undefined): string[] {
  if (!value) return [];
  return value
    .split(/[/,;؛،|]+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

function hasExactMatchForTerm(
  term: TermEntry,
  qRaw: string,
  qArNorm: string,
  qTrNorm: string,
  qMultiNorm: string,
  language: SearchLanguageScope
): boolean {
  const enLower = term.english_term.trim().toLowerCase();
  const enSegments = splitSegments(enLower);
  const enMeanings = (term.english_meanings || []).map((m) => m.trim().toLowerCase());
  const arNormMain = normalizeArabic(term.arabic_term);
  const arSegments = splitSegments(term.arabic_term).map(normalizeArabic);
  const arSyn = (term.synonyms_ar || []).map(normalizeArabic);
  const trSegments = splitSegments(term.transliteration).map(normalizeTransliteration);
  const egArSegments = splitSegments(term.egyptian_arabic).map(normalizeArabic);
  const egTrSegments = splitSegments(term.egyptian_transliteration).map(normalizeTransliteration);
  const frEq = normalizeMultilingual(term.multilingual_equivalents?.fr || '');
  const esEq = normalizeMultilingual(term.multilingual_equivalents?.es || '');

  if (language === 'en' || language === 'all') {
    if (
      qRaw &&
      (enLower === qRaw || enSegments.includes(qRaw) || enMeanings.includes(qRaw))
    ) {
      return true;
    }
  }

  if ((language === 'ar' || language === 'all') && qArNorm) {
    if (arNormMain === qArNorm || arSegments.includes(qArNorm) || arSyn.includes(qArNorm)) {
      return true;
    }
  }

  if ((language === 'egyptian' || language === 'all') && (qArNorm || qTrNorm)) {
    if (qArNorm && egArSegments.includes(qArNorm)) return true;
    if (qTrNorm && egTrSegments.includes(qTrNorm)) return true;
  }

  if ((language === 'fr' || language === 'all') && qMultiNorm) {
    if (frEq && (frEq === qMultiNorm || splitSegments(frEq).includes(qMultiNorm))) return true;
  }

  if ((language === 'es' || language === 'all') && qMultiNorm) {
    if (esEq && (esEq === qMultiNorm || splitSegments(esEq).includes(qMultiNorm))) return true;
  }

  if (language === 'all' && qTrNorm && trSegments.includes(qTrNorm)) {
    return true;
  }

  return false;
}

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function scoreRelatedTerm(
  term: TermEntry,
  qRaw: string,
  qArNorm: string,
  qTrNorm: string,
  qMultiNorm: string,
  language: SearchLanguageScope
): number {
  let score = 0;
  const enLower = term.english_term.trim().toLowerCase();
  const arNormMain = normalizeArabic(term.arabic_term);
  const trNorm = normalizeTransliteration(term.transliteration);
  const egArNorm = normalizeArabic(term.egyptian_arabic || '');
  const egTrNorm = normalizeTransliteration(term.egyptian_transliteration || '');
  const frNorm = normalizeMultilingual(term.multilingual_equivalents?.fr || '');
  const esNorm = normalizeMultilingual(term.multilingual_equivalents?.es || '');
  const synEn = (term.synonyms_en || []).join(' ').toLowerCase();
  const synAr = normalizeArabic((term.synonyms_ar || []).join(' '));
  const defEn = (term.definition_en || '').toLowerCase();
  const defAr = normalizeArabic(term.definition_ar || '');

  const wordRegex = qRaw.length >= 2 ? new RegExp(`\\b${escapeRegExp(qRaw)}\\b`, 'i') : null;

  if (language === 'en' || language === 'all') {
    if (qRaw && enLower.startsWith(qRaw)) score = Math.max(score, 90);
    else if (wordRegex && wordRegex.test(enLower)) score = Math.max(score, 86);
    else if (qRaw && enLower.includes(qRaw)) score = Math.max(score, 80); // e.g., "woman" -> "Businesswoman"
    else if (qRaw && synEn.includes(qRaw)) score = Math.max(score, 68);
    else if (qRaw && (term.english_meanings || []).join(' ').toLowerCase().includes(qRaw)) {
      score = Math.max(score, 66);
    } else if (wordRegex && wordRegex.test(defEn)) score = Math.max(score, 45);
    else if (qRaw && defEn.includes(qRaw)) score = Math.max(score, 32);
  }

  if ((language === 'ar' || language === 'all') && qArNorm) {
    if (arNormMain.startsWith(qArNorm)) score = Math.max(score, 90);
    else if (arNormMain.includes(qArNorm)) score = Math.max(score, 82);
    else if (synAr.includes(qArNorm)) score = Math.max(score, 68);
    else if (defAr.includes(qArNorm)) score = Math.max(score, 38);
  }

  if ((language === 'egyptian' || language === 'all') && (qArNorm || qTrNorm)) {
    if (qArNorm && egArNorm.includes(qArNorm)) score = Math.max(score, 76);
    if (qTrNorm && egTrNorm.includes(qTrNorm)) score = Math.max(score, 72);
  }

  if ((language === 'fr' || language === 'all') && qMultiNorm) {
    if (frNorm.startsWith(qMultiNorm)) score = Math.max(score, 88);
    else if (frNorm.includes(qMultiNorm)) score = Math.max(score, 74);
  }

  if ((language === 'es' || language === 'all') && qMultiNorm) {
    if (esNorm.startsWith(qMultiNorm)) score = Math.max(score, 88);
    else if (esNorm.includes(qMultiNorm)) score = Math.max(score, 74);
  }

  if (language === 'all' && qTrNorm) {
    if (trNorm.startsWith(qTrNorm)) score = Math.max(score, 78);
    else if (trNorm.includes(qTrNorm)) score = Math.max(score, 64);
  }

  if (score > 0 && term.term_scope === 'specialized') {
    score += 5;
  }

  return score;
}

function boundedLevenshtein(a: string, b: string, maxDist = 3): number {
  if (Math.abs(a.length - b.length) > maxDist) return maxDist + 1;
  const dp: number[] = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let prev = dp[0];
    dp[0] = i;
    let rowMin = dp[0];
    for (let j = 1; j <= b.length; j++) {
      const temp = dp[j];
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[j] = Math.min(dp[j] + 1, dp[j - 1] + 1, prev + cost);
      prev = temp;
      if (dp[j] < rowMin) rowMin = dp[j];
    }
    if (rowMin > maxDist) return maxDist + 1;
  }
  return dp[b.length];
}

/**
 * 3-Tier Intelligent Multilingual Search Engine:
 * - Strictly separates Exact Matches, Related Terms, and Suggested Terminology.
 * - Never labels a compound or partial substring match (e.g. "woman" -> "Businesswoman") as an exact translation.
 */
export function searchTerminologyTiered(options: {
  query: string;
  category?: string;
  discipline?: string;
  subcategory?: string;
  language?: SearchLanguageScope;
  termScope?: TermScope | 'all';
  limit?: number;
}): TieredSearchResult {
  const db = getDatabase();
  const rawQuery = (options.query || '').trim();
  const language: SearchLanguageScope = options.language || 'all';
  const maxPerTier = Math.max(1, Math.min(60, options.limit || 24));

  if (!rawQuery) {
    return {
      query: '',
      language,
      noExactMatch: false,
      exactMatches: [],
      relatedTerms: [],
      suggestedTerms: [],
      totalRelated: 0,
    };
  }

  const qRaw = rawQuery.toLowerCase();
  const qArNorm = normalizeArabic(rawQuery);
  const qTrNorm = normalizeTransliteration(rawQuery);
  const qMultiNorm = normalizeMultilingual(rawQuery);

  const filterConds: string[] = [];
  const filterParams: any[] = [];
  const targetCat = (options.discipline || options.category || '').trim();
  if (targetCat) {
    filterConds.push('(discipline = ? OR category = ?)');
    filterParams.push(targetCat, targetCat);
  }
  if (options.subcategory && options.subcategory.trim()) {
    filterConds.push('subcategory = ?');
    filterParams.push(options.subcategory.trim());
  }
  if (options.termScope && options.termScope !== 'all') {
    filterConds.push('term_scope = ?');
    filterParams.push(options.termScope);
  }

  // Broad SQL pre-filter so we inspect candidates fast without scanning unrelated rows unnecessarily
  const likeConds: string[] = [];
  const likeParams: any[] = [];

  if (qRaw.length >= 1) {
    if (language === 'en' || language === 'all') {
      likeConds.push(
        "LOWER(english_term) LIKE ? OR LOWER(COALESCE(english_meanings, '')) LIKE ? OR LOWER(COALESCE(synonyms_en, '')) LIKE ? OR LOWER(definition_en) LIKE ?"
      );
      likeParams.push(`%${qRaw}%`, `%${qRaw}%`, `%${qRaw}%`, `%${qRaw}%`);
    }
    if ((language === 'ar' || language === 'all') && qArNorm) {
      likeConds.push(
        "arabic_normalized LIKE ? OR LOWER(COALESCE(synonyms_ar, '')) LIKE ? OR LOWER(definition_ar) LIKE ?"
      );
      likeParams.push(`%${qArNorm}%`, `%${qRaw}%`, `%${qRaw}%`);
    }
    if ((language === 'egyptian' || language === 'all') && (qArNorm || qTrNorm || qRaw)) {
      likeConds.push(
        "LOWER(COALESCE(egyptian_arabic, '')) LIKE ? OR LOWER(COALESCE(egyptian_transliteration, '')) LIKE ?"
      );
      likeParams.push(`%${qRaw}%`, `%${qTrNorm || qRaw}%`);
    }
    if (language === 'fr' || language === 'es' || language === 'all') {
      likeConds.push("COALESCE(multilingual_normalized, '') LIKE ?");
      likeParams.push(`%${qMultiNorm || qRaw}%`);
    }
    if (language === 'all' && qTrNorm) {
      likeConds.push("COALESCE(transliteration_normalized, '') LIKE ?");
      likeParams.push(`%${qTrNorm}%`);
    }
  }

  const baseWhere = [
    ...filterConds,
    likeConds.length > 0 ? `(${likeConds.join(' OR ')})` : '1=1',
  ].join(' AND ');

  const candidateRows = db
    .prepare(`SELECT * FROM terms WHERE ${baseWhere} LIMIT 300`)
    .all(...filterParams, ...likeParams);

  const exactMatches: TermEntry[] = [];
  const scoredRelated: Array<{ term: TermEntry; score: number }> = [];
  const matchedIds = new Set<string>();

  for (const row of candidateRows) {
    const term = parseDbRow(row);
    if (hasExactMatchForTerm(term, qRaw, qArNorm, qTrNorm, qMultiNorm, language)) {
      exactMatches.push(term);
      matchedIds.add(term.id);
    } else {
      const s = scoreRelatedTerm(term, qRaw, qArNorm, qTrNorm, qMultiNorm, language);
      if (s > 0) {
        scoredRelated.push({ term, score: s });
        matchedIds.add(term.id);
      }
    }
  }

  exactMatches.sort((a, b) => {
    const scopeDiff = (a.term_scope === 'specialized' ? 0 : 1) - (b.term_scope === 'specialized' ? 0 : 1);
    if (scopeDiff !== 0) return scopeDiff;
    return a.english_term.length - b.english_term.length;
  });

  scoredRelated.sort((a, b) => b.score - a.score || a.term.english_term.length - b.term.english_term.length);
  const relatedTerms = scoredRelated.slice(0, maxPerTier).map((x) => x.term);

  // Add same-discipline / same-subcategory academic terms when exact match exists and related list is sparse
  const suggestedTerms: TermEntry[] = [];
  const suggestedIds = new Set<string>(matchedIds);

  if (exactMatches.length > 0 && relatedTerms.length < 4) {
    const primary = exactMatches[0];
    const domainRows = db
      .prepare(
        `SELECT * FROM terms
         WHERE (discipline = ? OR category = ?)
         ORDER BY CASE WHEN subcategory = ? THEN 0 ELSE 1 END,
                  CASE WHEN term_scope = 'specialized' THEN 0 ELSE 1 END,
                  english_term ASC
         LIMIT 12`
      )
      .all(primary.discipline || primary.category, primary.category, primary.subcategory || '');

    for (const r of domainRows) {
      const t = parseDbRow(r);
      if (!suggestedIds.has(t.id) && suggestedTerms.length < 6) {
        suggestedIds.add(t.id);
        suggestedTerms.push(t);
      }
    }
  } else if (exactMatches.length === 0 && qRaw.length >= 3) {
    // Orthographic / prefix fuzzy suggestions (avoiding arbitrary noise on gibberish)
    const prefix3 = qArNorm.length >= 3 ? qArNorm.slice(0, 3) : (qMultiNorm || qRaw).slice(0, 3);
    const fuzzyFilterWhere = filterConds.length > 0 ? `AND ${filterConds.join(' AND ')}` : '';
    const fuzzyCandidates = qArNorm.length >= 3
      ? db
          .prepare(
            `SELECT * FROM terms
             WHERE arabic_normalized LIKE ? ${fuzzyFilterWhere}
             ORDER BY CASE WHEN term_scope = 'specialized' THEN 0 ELSE 1 END
             LIMIT 120`
          )
          .all(`%${prefix3}%`, ...filterParams)
      : db
          .prepare(
            `SELECT * FROM terms
             WHERE (LOWER(english_term) LIKE ? OR COALESCE(multilingual_normalized, '') LIKE ? OR COALESCE(transliteration_normalized, '') LIKE ?) ${fuzzyFilterWhere}
             ORDER BY CASE WHEN term_scope = 'specialized' THEN 0 ELSE 1 END
             LIMIT 120`
          )
          .all(`${prefix3}%`, `%${prefix3}%`, `${prefix3}%`, ...filterParams);

    const rankedSuggestions: Array<{ term: TermEntry; dist: number }> = [];
    for (const r of fuzzyCandidates) {
      const t = parseDbRow(r);
      if (suggestedIds.has(t.id)) continue;
      if (qArNorm.length >= 3) {
        const dist = boundedLevenshtein(qArNorm, normalizeArabic(t.arabic_term), 3);
        if (dist <= 3) rankedSuggestions.push({ term: t, dist });
      } else {
        const target =
          language === 'fr'
            ? normalizeMultilingual(t.multilingual_equivalents?.fr || t.english_term)
            : language === 'es'
            ? normalizeMultilingual(t.multilingual_equivalents?.es || t.english_term)
            : t.english_term.toLowerCase();
        const dist = boundedLevenshtein(qRaw, target, 3);
        const samePrefix = target.startsWith(prefix3);
        if (dist <= 3 || samePrefix) {
          rankedSuggestions.push({ term: t, dist: samePrefix ? Math.min(dist, 2) : dist });
        }
      }
    }
    rankedSuggestions.sort(
      (a, b) =>
        a.dist - b.dist ||
        (a.term.term_scope === 'specialized' ? 0 : 1) - (b.term.term_scope === 'specialized' ? 0 : 1)
    );
    for (const item of rankedSuggestions.slice(0, 6)) {
      suggestedIds.add(item.term.id);
      suggestedTerms.push(item.term);
    }
  }

  return {
    query: rawQuery,
    language,
    noExactMatch: exactMatches.length === 0,
    exactMatches: exactMatches.slice(0, maxPerTier),
    relatedTerms,
    suggestedTerms,
    totalRelated: scoredRelated.length,
  };
}

/**
 * Legacy fast ranked autocomplete helper (also uses tiered prioritization so exact matches lead).
 */
export function suggestTerms(query: string, limit = 10): { suggestions: TermEntry[]; totalMatches: number } {
  const tiered = searchTerminologyTiered({ query, limit });
  const combined = [...tiered.exactMatches, ...tiered.relatedTerms, ...tiered.suggestedTerms];
  const maxItems = Math.max(1, Math.min(25, limit));
  return {
    suggestions: combined.slice(0, maxItems),
    totalMatches: tiered.exactMatches.length + tiered.totalRelated,
  };
}

export function getTermById(id: string): TermEntry | null {
  const db = getDatabase();
  const row = db.prepare('SELECT * FROM terms WHERE id = ? OR slug = ? LIMIT 1').get(id, id);
  return row ? parseDbRow(row) : null;
}

export function getRelatedTerms(term: TermEntry, limit = 6): TermEntry[] {
  const db = getDatabase();
  const targetDisc = term.discipline || term.category;
  const rows = db
    .prepare(
      `SELECT * FROM terms
       WHERE id != ? AND (discipline = ? OR category = ?)
       ORDER BY
         CASE WHEN term_scope = ? THEN 0 ELSE 1 END,
         CASE WHEN subcategory = ? THEN 0 ELSE 1 END,
         RANDOM()
       LIMIT ?`
    )
    .all(term.id, targetDisc, term.category, term.term_scope || 'specialized', term.subcategory || '', limit);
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
  const rawCat = String(entry.category || entry.discipline || 'Economics and Business').trim();
  const category: CategoryName = isValidCategoryOrDiscipline(rawCat)
    ? rawCat
    : 'Economics and Business';
  const subcategory = (entry.subcategory || 'General').trim() || 'General';
  const englishTerm = (entry.english_term || 'Untitled Term').trim();
  const slug = entry.slug || slugifyTerm(category, englishTerm);
  const arabicTerm = (entry.arabic_term || '').trim();
  const arabicNormalized = computeNormalizedArabic({ ...entry, category, arabic_term: arabicTerm });
  const translitNormalized = computeNormalizedTransliteration(entry);
  const multiNormalized = computeNormalizedMultilingual(entry.multilingual_equivalents);
  const inferred = inferDisciplineAndScope(
    category,
    subcategory,
    entry.discipline,
    entry.term_scope
  );
  const reviewStatus: ReviewStatus = entry.review_status || 'needs_review';
  const verifiedAt =
    entry.verified_at || (reviewStatus === 'approved' ? new Date().toISOString().slice(0, 10) : null);

  const stmt = db.prepare(`
    INSERT INTO terms (
      id, slug, category, discipline, subcategory, term_scope, english_term, english_meanings,
      arabic_term, arabic_normalized, transliteration, transliteration_normalized,
      egyptian_arabic, egyptian_transliteration, multilingual_equivalents, multilingual_normalized,
      plural, plural_transliteration, verb_form,
      part_of_speech, definition_en, definition_ar, detailed_explanation, example_en, example_ar,
      synonyms_en, synonyms_ar, idioms,
      literal_translation, natural_standard_arabic, natural_egyptian_arabic, linguistic_context,
      usage_notes, source_notes, source_reference, verified_at, review_status, is_ai_generated, is_term_of_day, updated_at
    ) VALUES (
      ?, ?, ?, ?, ?, ?, ?, ?,
      ?, ?, ?, ?,
      ?, ?, ?, ?,
      ?, ?, ?,
      ?, ?, ?, ?, ?, ?,
      ?, ?, ?,
      ?, ?, ?, ?,
      ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP
    )
  `);

  stmt.run(
    id,
    slug,
    category,
    inferred.discipline,
    subcategory,
    inferred.term_scope,
    englishTerm,
    JSON.stringify(entry.english_meanings || []),
    arabicTerm,
    arabicNormalized,
    (entry.transliteration || '').trim(),
    translitNormalized,
    entry.egyptian_arabic || null,
    entry.egyptian_transliteration || null,
    entry.multilingual_equivalents ? JSON.stringify(entry.multilingual_equivalents) : null,
    multiNormalized || null,
    entry.plural || null,
    entry.plural_transliteration || null,
    entry.verb_form ? JSON.stringify(entry.verb_form) : null,
    entry.part_of_speech || 'noun',
    entry.definition_en || '',
    entry.definition_ar || '',
    entry.detailed_explanation || null,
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
    entry.source_reference || null,
    verifiedAt,
    reviewStatus,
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
  const rawCat = updates.category ? String(updates.category).trim() : undefined;
  const category: CategoryName =
    rawCat && isValidCategoryOrDiscipline(rawCat) ? rawCat : existing.category;
  const subcategory =
    updates.subcategory !== undefined ? updates.subcategory.trim() : existing.subcategory;
  const discipline =
    updates.discipline !== undefined
      ? updates.discipline.trim() || category
      : existing.discipline || category;
  const termScope: TermScope =
    updates.term_scope !== undefined
      ? updates.term_scope
      : existing.term_scope || 'general';
  const arabicTerm =
    updates.arabic_term !== undefined ? updates.arabic_term.trim() : existing.arabic_term;

  const mergedMulti =
    updates.multilingual_equivalents !== undefined
      ? updates.multilingual_equivalents
      : existing.multilingual_equivalents;

  const mergedForIndex: Partial<TermEntry> = {
    ...existing,
    ...updates,
    arabic_term: arabicTerm,
    category,
    discipline,
    subcategory,
    multilingual_equivalents: mergedMulti,
  };
  const arabicNormalized = computeNormalizedArabic(mergedForIndex);
  const translitNormalized = computeNormalizedTransliteration(mergedForIndex);
  const multiNormalized = computeNormalizedMultilingual(mergedMulti);

  const nextStatus = updates.review_status ?? existing.review_status;
  const nextVerifiedAt =
    updates.verified_at !== undefined
      ? updates.verified_at || null
      : nextStatus === 'approved' && !existing.verified_at
      ? new Date().toISOString().slice(0, 10)
      : existing.verified_at || null;

  db.exec('BEGIN IMMEDIATE;');
  try {
    recordRevisionStmt(db, existing.id, existing, reason);

    const stmt = db.prepare(`
      UPDATE terms SET
        category = ?,
        discipline = ?,
        subcategory = ?,
        term_scope = ?,
        english_term = ?,
        english_meanings = ?,
        arabic_term = ?,
        arabic_normalized = ?,
        transliteration = ?,
        transliteration_normalized = ?,
        egyptian_arabic = ?,
        egyptian_transliteration = ?,
        multilingual_equivalents = ?,
        multilingual_normalized = ?,
        plural = ?,
        plural_transliteration = ?,
        verb_form = ?,
        part_of_speech = ?,
        definition_en = ?,
        definition_ar = ?,
        detailed_explanation = ?,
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
        source_reference = ?,
        verified_at = ?,
        review_status = ?,
        updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `);

    stmt.run(
      category,
      discipline,
      subcategory,
      termScope,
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
      mergedMulti ? JSON.stringify(mergedMulti) : null,
      multiNormalized || null,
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
      updates.detailed_explanation !== undefined
        ? updates.detailed_explanation || null
        : existing.detailed_explanation || null,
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
      updates.source_reference !== undefined
        ? updates.source_reference || null
        : existing.source_reference || null,
      nextVerifiedAt,
      nextStatus,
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
      discipline: snapshot.discipline,
      subcategory: snapshot.subcategory,
      term_scope: snapshot.term_scope,
      english_term: snapshot.english_term,
      english_meanings: snapshot.english_meanings,
      arabic_term: snapshot.arabic_term,
      transliteration: snapshot.transliteration,
      egyptian_arabic: snapshot.egyptian_arabic,
      egyptian_transliteration: snapshot.egyptian_transliteration,
      multilingual_equivalents: snapshot.multilingual_equivalents,
      plural: snapshot.plural,
      plural_transliteration: snapshot.plural_transliteration,
      verb_form: snapshot.verb_form,
      part_of_speech: snapshot.part_of_speech,
      definition_en: snapshot.definition_en,
      definition_ar: snapshot.definition_ar,
      detailed_explanation: snapshot.detailed_explanation,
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
      source_reference: snapshot.source_reference,
      verified_at: snapshot.verified_at,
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
  const specializedRow = db
    .prepare("SELECT COUNT(*) as c FROM terms WHERE term_scope = 'specialized'")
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

  const discRows = db
    .prepare("SELECT COALESCE(discipline, category) as disc, COUNT(*) as count FROM terms WHERE term_scope = 'specialized' GROUP BY COALESCE(discipline, category)")
    .all() as Array<{ disc: string; count: number }>;
  const disciplineCounts: Record<string, number> = {};
  for (const row of discRows) {
    disciplineCounts[row.disc] = row.count;
  }

  const subcatRows = db
    .prepare('SELECT category, subcategory, COUNT(*) as count FROM terms GROUP BY category, subcategory')
    .all() as Array<{ category: string; subcategory: string; count: number }>;

  return {
    totalTerms: totalRow.total,
    specializedCount: specializedRow.c,
    approvedCount: approvedRow.c,
    needsReviewCount: needsReviewRow.c,
    flaggedCount: flaggedRow.c,
    hasEgyptianCount: egyptianRow.c,
    hasPluralCount: pluralRow.c,
    hasVerbFormCount: verbFormRow.c,
    categoryCounts,
    disciplineCounts,
    categoryBreakdown: categoryCounts,
    subcategories: subcatRows,
  };
}

export function exportDatabase(format: 'json' | 'csv' = 'json', category?: string): string {
  const db = getDatabase();
  let query = 'SELECT * FROM terms';
  const params: any[] = [];
  if (category) {
    query += ' WHERE discipline = ? OR category = ?';
    params.push(category, category);
  }
  query += ' ORDER BY discipline ASC, category ASC, subcategory ASC, english_term ASC';

  const rows = db.prepare(query).all(...params).map(parseDbRow);

  if (format === 'json') {
    return JSON.stringify(rows, null, 2);
  }

  const headers = [
    'id',
    'category',
    'discipline',
    'subcategory',
    'term_scope',
    'english_term',
    'arabic_term',
    'transliteration',
    'french_equivalent',
    'spanish_equivalent',
    'egyptian_arabic',
    'egyptian_transliteration',
    'plural',
    'part_of_speech',
    'definition_en',
    'definition_ar',
    'detailed_explanation',
    'example_en',
    'example_ar',
    'usage_notes',
    'source_reference',
    'verified_at',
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
        escapeCsv(t.discipline || t.category),
        escapeCsv(t.subcategory),
        escapeCsv(t.term_scope || 'general'),
        escapeCsv(t.english_term),
        escapeCsv(t.arabic_term),
        escapeCsv(t.transliteration),
        escapeCsv(t.multilingual_equivalents?.fr || ''),
        escapeCsv(t.multilingual_equivalents?.es || ''),
        escapeCsv(t.egyptian_arabic || ''),
        escapeCsv(t.egyptian_transliteration || ''),
        escapeCsv(t.plural || ''),
        escapeCsv(t.part_of_speech),
        escapeCsv(t.definition_en),
        escapeCsv(t.definition_ar),
        escapeCsv(t.detailed_explanation || ''),
        escapeCsv(t.example_en),
        escapeCsv(t.example_ar),
        escapeCsv(t.usage_notes),
        escapeCsv(t.source_reference || ''),
        escapeCsv(t.verified_at || ''),
        escapeCsv(t.review_status),
      ].join(',')
    );
  }

  return lines.join('\n');
}
