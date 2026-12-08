import 'dotenv/config';
import crypto from 'crypto';
import express, { NextFunction, Request, Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { ThinkingLevel, Type } from '@google/genai';
import {
  formatClientGeminiError,
  generateContentWithResilience,
  getGeminiClient,
} from './src/server/geminiClient.ts';
import {
  claimDbAdminPassword,
  deleteTerm,
  exportDatabase,
  findDuplicates,
  getDatabase,
  getDatabaseStats,
  getRelatedTerms,
  getTermById,
  getTermRevisions,
  hasDbAdminCredentials,
  importTerms,
  insertTerm,
  queryTerms,
  rollbackTermRevision,
  suggestTerms,
  updateTerm,
  verifyDbAdminPassword,
} from './src/server/db.ts';
import { CategoryName, ReviewStatus, TermEntry } from './src/types/glossary.ts';
import {
  SAMPLE_READING_DOCUMENTS,
  handleDeepExplanation,
  handleOcrExtraction,
  handlePronunciationFeedback,
  handleReaderChat,
} from './src/server/readerRoutes.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);

const CONFIGURED_ADMIN_SECRET = (process.env.ADMIN_SECRET || '').trim();
const CONFIGURED_ADMIN_PASSWORD_HASH = (process.env.ADMIN_PASSWORD_HASH || '').trim();
const TOKEN_SECRET =
  (process.env.SECRET_KEY || '').trim() || crypto.randomBytes(32).toString('hex');
const ADMIN_TOKEN_TTL_MS = 8 * 60 * 60 * 1000;
const revokedTokenIds = new Set<string>();

function timingSafeCompareText(a: string, b: string): boolean {
  const da = crypto.createHash('sha256').update(a).digest();
  const db = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(da, db);
}

function verifyConfiguredPasswordHash(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length === 3 && parts[0] === 'scrypt') {
    const [, salt, hashHex] = parts;
    try {
      const derived = crypto.scryptSync(password, salt, 64);
      const expected = Buffer.from(hashHex, 'hex');
      if (derived.length !== expected.length) return false;
      return crypto.timingSafeEqual(derived, expected);
    } catch {
      return false;
    }
  }
  if (parts.length === 2) {
    const [salt, hashHex] = parts;
    try {
      const derived = crypto.scryptSync(password, salt, 64);
      const expected = Buffer.from(hashHex, 'hex');
      if (derived.length !== expected.length) return false;
      return crypto.timingSafeEqual(derived, expected);
    } catch {
      return false;
    }
  }
  const shaHex = crypto.createHash('sha256').update(password).digest('hex');
  return timingSafeCompareText(shaHex, storedHash);
}

function getAdminConfigMode(): 'env' | 'db' | 'unconfigured' {
  if (CONFIGURED_ADMIN_SECRET || CONFIGURED_ADMIN_PASSWORD_HASH) return 'env';
  if (hasDbAdminCredentials()) return 'db';
  return 'unconfigured';
}

function verifyAdminPassword(password: string): boolean {
  if (!password) return false;
  if (CONFIGURED_ADMIN_PASSWORD_HASH) {
    return verifyConfiguredPasswordHash(password, CONFIGURED_ADMIN_PASSWORD_HASH);
  }
  if (CONFIGURED_ADMIN_SECRET) {
    return timingSafeCompareText(password, CONFIGURED_ADMIN_SECRET);
  }
  return verifyDbAdminPassword(password);
}

function createAdminToken(): string {
  const now = Date.now();
  const payload = {
    role: 'admin',
    jti: crypto.randomBytes(12).toString('hex'),
    iat: now,
    exp: now + ADMIN_TOKEN_TTL_MS,
  };
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', TOKEN_SECRET)
    .update(encoded)
    .digest('base64url');
  return `${encoded}.${sig}`;
}

function verifyAdminToken(token: string): { valid: boolean; jti?: string } {
  const dotIdx = token.indexOf('.');
  if (dotIdx <= 0) return { valid: false };
  const encoded = token.slice(0, dotIdx);
  const sig = token.slice(dotIdx + 1);
  if (!encoded || !sig) return { valid: false };

  const expectedSig = crypto
    .createHmac('sha256', TOKEN_SECRET)
    .update(encoded)
    .digest('base64url');

  const sigBuf = Buffer.from(sig, 'utf8');
  const expBuf = Buffer.from(expectedSig, 'utf8');
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return { valid: false };
  }

  try {
    const payload = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as {
      role?: string;
      jti?: string;
      exp?: number;
    };
    if (payload.role !== 'admin' || !payload.jti || !payload.exp) {
      return { valid: false };
    }
    if (Date.now() > payload.exp || revokedTokenIds.has(payload.jti)) {
      return { valid: false };
    }
    return { valid: true, jti: payload.jti };
  } catch {
    return { valid: false };
  }
}

function extractBearerToken(req: Request): string {
  const auth = req.headers.authorization || '';
  if (auth.startsWith('Bearer ')) {
    return auth.slice(7).trim();
  }
  return '';
}

function requireAdminAuth(req: Request, res: Response, next: NextFunction): void {
  const token = extractBearerToken(req);
  const verified = token ? verifyAdminToken(token) : { valid: false };
  if (!verified.valid) {
    res.status(401).json({ error: 'Administrator authentication required.' });
    return;
  }
  next();
}

const VALID_CATEGORIES: CategoryName[] = [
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

// Initialize database on startup
getDatabase();

// Rate limiter per IP for AI endpoints
const rateBuckets = new Map<string, number[]>();
const RATE_WINDOW_MS = 60_000;
const RATE_MAX_REQUESTS = 25;

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const timestamps = (rateBuckets.get(ip) || []).filter((t) => now - t < RATE_WINDOW_MS);
  if (timestamps.length >= RATE_MAX_REQUESTS) {
    rateBuckets.set(ip, timestamps);
    return false;
  }
  timestamps.push(now);
  rateBuckets.set(ip, timestamps);
  return true;
}

async function createServer() {
  const app = express();
  app.disable('x-powered-by');
  app.use((_req: Request, res: Response, next: NextFunction) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'SAMEORIGIN');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });
  app.use(express.json({ limit: '15mb' }));

  // Health check
  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ status: 'ok', version: '2.2.0' });
  });

  // Admin status & auth endpoints
  app.get('/api/admin/status', (_req: Request, res: Response) => {
    const mode = getAdminConfigMode();
    res.json({
      configured: mode !== 'unconfigured',
      mode,
    });
  });

  app.post('/api/admin/setup', (req: Request, res: Response) => {
    const mode = getAdminConfigMode();
    if (mode !== 'unconfigured') {
      res.status(409).json({
        error: 'Admin password is already configured. Please sign in instead.',
      });
      return;
    }
    const password = typeof req.body?.password === 'string' ? req.body.password.trim() : '';
    if (password.length < 8) {
      res.status(400).json({
        error: 'Password must be at least 8 characters long.',
      });
      return;
    }
    const claimed = claimDbAdminPassword(password);
    if (!claimed) {
      res.status(409).json({
        error: 'Admin password was already claimed.',
      });
      return;
    }
    const token = createAdminToken();
    res.status(201).json({
      token,
      expiresIn: Math.floor(ADMIN_TOKEN_TTL_MS / 1000),
    });
  });

  app.post('/api/admin/login', (req: Request, res: Response) => {
    const mode = getAdminConfigMode();
    if (mode === 'unconfigured') {
      res.status(409).json({
        error: 'Admin password has not been set up yet.',
      });
      return;
    }
    const password = typeof req.body?.password === 'string' ? req.body.password.trim() : '';
    if (!verifyAdminPassword(password)) {
      res.status(401).json({ error: 'Incorrect administrator password.' });
      return;
    }
    const token = createAdminToken();
    res.json({
      token,
      expiresIn: Math.floor(ADMIN_TOKEN_TTL_MS / 1000),
    });
  });

  app.post('/api/admin/logout', (req: Request, res: Response) => {
    const token = extractBearerToken(req);
    if (token) {
      const verified = verifyAdminToken(token);
      if (verified.valid && verified.jti) {
        revokedTokenIds.add(verified.jti);
      }
    }
    res.json({ success: true });
  });

  app.get('/api/admin/verify', requireAdminAuth, (_req: Request, res: Response) => {
    res.json({ authenticated: true });
  });

  // Database stats (admin protected)
  app.get('/api/stats', requireAdminAuth, (_req: Request, res: Response) => {
    try {
      const stats = getDatabaseStats();
      res.json(stats);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Query terms with full filters & pagination (public read)
  app.get('/api/terms', (req: Request, res: Response) => {
    try {
      const queryParam = req.query.query || req.query.q;
      const statusParam = req.query.reviewStatus || req.query.status;
      const {
        category,
        subcategory,
        partOfSpeech,
        hasEgyptian,
        hasPlural,
        hasVerbForm,
        page,
        limit,
        sortBy,
        sortOrder,
      } = req.query;

      const result = queryTerms({
        query: queryParam ? String(queryParam) : undefined,
        category: category ? String(category) : undefined,
        subcategory: subcategory ? String(subcategory) : undefined,
        partOfSpeech: partOfSpeech ? String(partOfSpeech) : undefined,
        reviewStatus: statusParam ? String(statusParam) : undefined,
        hasEgyptian: hasEgyptian === 'true',
        hasPlural: hasPlural === 'true',
        hasVerbForm: hasVerbForm === 'true',
        page: page ? Number(page) : 1,
        limit: limit ? Number(limit) : 12,
        sortBy: (sortBy as any) || 'created',
        sortOrder: (sortOrder as any) || 'desc',
      });

      res.json(result);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Instant ranked suggestions for central search dropdown (public read)
  app.get('/api/terms/suggest', (req: Request, res: Response) => {
    try {
      const q = typeof req.query.q === 'string' ? req.query.q : '';
      const limit = req.query.limit ? Math.min(20, Math.max(1, Number(req.query.limit) || 10)) : 10;
      const result = suggestTerms(q, limit);
      res.json(result);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Get single term by ID or slug (public read, with optional related vocabulary)
  app.get('/api/terms/:id', (req: Request, res: Response) => {
    const term = getTermById(req.params.id);
    if (!term) {
      res.status(404).json({ error: 'Term not found.' });
      return;
    }
    if (req.query.includeRelated === 'true') {
      const related = getRelatedTerms(term, 6);
      res.json({ ...term, related });
      return;
    }
    res.json(term);
  });

  // Create new term (admin protected)
  app.post('/api/terms', requireAdminAuth, (req: Request, res: Response) => {
    try {
      const body = req.body || {};
      const englishTerm = typeof body.english_term === 'string' ? body.english_term.trim() : '';
      const arabicTerm = typeof body.arabic_term === 'string' ? body.arabic_term.trim() : '';
      if (!englishTerm || !arabicTerm) {
        res.status(400).json({ error: 'English term and Arabic term are required.' });
        return;
      }
      if (body.category && !(VALID_CATEGORIES as readonly string[]).includes(body.category)) {
        res.status(400).json({ error: 'Invalid category provided.' });
        return;
      }

      // Check duplicates
      const dups = findDuplicates(englishTerm, arabicTerm);
      if (dups.length > 0 && !body.allowDuplicate) {
        res.status(409).json({
          error: 'A term with this English term or Arabic form already exists.',
          existingTerm: dups[0],
        });
        return;
      }

      const created = insertTerm({ ...body, english_term: englishTerm, arabic_term: arabicTerm });
      res.status(201).json(created);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Update term with revision snapshot (admin protected)
  app.put('/api/terms/:id', requireAdminAuth, (req: Request, res: Response) => {
    try {
      const body = req.body || {};
      if (body.category && !(VALID_CATEGORIES as readonly string[]).includes(body.category)) {
        res.status(400).json({ error: 'Invalid category provided.' });
        return;
      }
      const reason = typeof body.revision_reason === 'string' && body.revision_reason.trim()
        ? body.revision_reason.trim()
        : 'Administrator edit';
      const updated = updateTerm(req.params.id, body, reason);
      if (!updated) {
        res.status(404).json({ error: 'Term not found.' });
        return;
      }
      res.json(updated);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Get revision history for a term (admin protected)
  app.get('/api/terms/:id/revisions', requireAdminAuth, (req: Request, res: Response) => {
    try {
      const term = getTermById(req.params.id);
      if (!term) {
        res.status(404).json({ error: 'Term not found.' });
        return;
      }
      const revisions = getTermRevisions(term.id);
      res.json({ revisions });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Rollback term to a prior revision snapshot (admin protected)
  app.post('/api/terms/:id/rollback', requireAdminAuth, (req: Request, res: Response) => {
    try {
      const revisionId = Number(req.body?.revisionId);
      if (!Number.isInteger(revisionId) || revisionId <= 0) {
        res.status(400).json({ error: 'Valid revisionId is required.' });
        return;
      }
      const restored = rollbackTermRevision(req.params.id, revisionId);
      if (!restored) {
        res.status(404).json({ error: 'Term or revision snapshot not found.' });
        return;
      }
      res.json({ term: restored, revisions: getTermRevisions(restored.id) });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Delete term (admin protected)
  app.delete('/api/terms/:id', requireAdminAuth, (req: Request, res: Response) => {
    try {
      deleteTerm(req.params.id);
      res.json({ success: true });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Quick review status update (admin protected)
  app.post('/api/terms/:id/status', requireAdminAuth, (req: Request, res: Response) => {
    try {
      const status = req.body?.status as ReviewStatus;
      if (!['approved', 'needs_review', 'flagged'].includes(status)) {
        res.status(400).json({ error: 'Invalid status value.' });
        return;
      }
      const updated = updateTerm(req.params.id, { review_status: status }, `Status changed to ${status}`);
      if (!updated) {
        res.status(404).json({ error: 'Term not found.' });
        return;
      }
      res.json(updated);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Import batch endpoint (admin protected)
  app.post('/api/import', requireAdminAuth, (req: Request, res: Response) => {
    try {
      let items: Array<Partial<TermEntry>> = [];
      const { rawContent, targetCategory, defaultSubcategory, auditOnly } = req.body || {};

      if (Array.isArray(req.body?.items)) {
        items = req.body.items;
      } else if (typeof rawContent === 'string' && rawContent.trim()) {
        const text = rawContent.trim();
        if (text.startsWith('[') || text.startsWith('{')) {
          try {
            const parsed = JSON.parse(text);
            items = Array.isArray(parsed) ? parsed : [parsed];
          } catch {
            // Not JSON, continue to line parser
          }
        }

        if (items.length === 0) {
          // Parse CSV or TSV lines
          const lines = text.split(/\r?\n/).filter((l) => l.trim().length > 0);
          for (const line of lines) {
            // Skip header lines
            if (/^(english|term|category|word|id|arabic)/i.test(line)) continue;

            const delimiter = line.includes('\t') ? '\t' : ',';
            const parts = line.split(delimiter).map((p) => p.replace(/^["']|["']$/g, '').trim());

            if (parts.length >= 2) {
              const [p1, p2, p3, p4] = parts;
              // Detect if p1 is Arabic or English
              const isP1Arabic = /[\u0600-\u06FF]/.test(p1);
              const enTerm = isP1Arabic ? p2 : p1;
              const arTerm = isP1Arabic ? p1 : p2;

              items.push({
                category: (targetCategory as CategoryName) || 'Work and Money',
                subcategory: defaultSubcategory || p3 || 'General',
                english_term: enTerm,
                arabic_term: arTerm,
                transliteration: p4 || '',
                part_of_speech: 'noun',
                definition_en: `Term related to ${targetCategory || 'vocabulary'}.`,
                definition_ar: 'مُصْطَلَحٌ مُعْتَمَدٌ.',
                example_en: `The term "${enTerm}" is commonly referenced.`,
                example_ar: `يُسْتَخْدَمُ مُصْطَلَحُ «${arTerm}» فِي السِّيَاقِ.`,
                review_status: 'needs_review',
              });
            }
          }
        }
      }

      if (items.length === 0) {
        res.status(400).json({ error: 'No valid vocabulary items found to import.' });
        return;
      }

      const options = {
        updateDuplicates: Boolean(req.body?.updateDuplicates),
        defaultStatus: req.body?.defaultStatus || 'needs_review',
      };

      if (auditOnly) {
        // Preview audit mode: test duplicate detection without database mutation
        let duplicatesCount = 0;
        let flaggedCount = 0;
        const previewItems = items.slice(0, 50).map((it) => {
          const en = (it.english_term || '').trim();
          const ar = (it.arabic_term || '').trim();
          const matches = findDuplicates(en, ar);
          const isDup = matches.length > 0;
          if (isDup) duplicatesCount++;
          const isIncomplete = !en || !ar || ar.length < 2;
          if (isIncomplete) flaggedCount++;

          return {
            term: it,
            isDuplicate: isDup,
            existingId: matches[0]?.id,
            matchReason: isDup ? `Matched existing: "${matches[0]?.english_term}"` : undefined,
            needsReview: true,
          };
        });

        res.json({
          report: {
            totalProcessed: items.length,
            importedCount: items.length - duplicatesCount,
            duplicatesCount,
            flaggedCount,
            skippedCount: 0,
          },
          previewItems,
        });
        return;
      }

      const report = importTerms(items, options);
      res.json({ report, success: true });
    } catch (err: any) {
      console.error('Import error:', err);
      res.status(500).json({ error: err.message });
    }
  });

  // Export endpoint (admin protected)
  app.get('/api/export', requireAdminAuth, (req: Request, res: Response) => {
    try {
      const format = (req.query.format as 'json' | 'csv') || 'json';
      const category = req.query.category ? String(req.query.category) : undefined;
      const data = exportDatabase(format, category);

      if (format === 'csv') {
        res.setHeader('Content-Type', 'text/csv; charset=utf-8');
        res.setHeader('Content-Disposition', 'attachment; filename="mawrid_glossary.csv"');
        res.send(data);
      } else {
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        res.setHeader('Content-Disposition', 'attachment; filename="mawrid_glossary.json"');
        res.send(data);
      }
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Generate term with Gemini AI across all 9 categories
  app.post('/api/generate-term', async (req: Request, res: Response) => {
    const clientIp = req.ip || 'unknown';
    if (!checkRateLimit(clientIp)) {
      res.status(429).json({
        error: 'Too many AI requests. Please wait a minute and try again.',
      });
      return;
    }

    const query = typeof req.body?.query === 'string' ? req.body.query.trim() : '';
    const requestedCategory =
      typeof req.body?.category === 'string' &&
      (VALID_CATEGORIES as readonly string[]).includes(req.body.category)
        ? req.body.category
        : '';

    if (!query || query.length > 150) {
      res.status(400).json({
        error: 'Please enter a valid term or phrase (1–150 characters) to generate.',
      });
      return;
    }

    // Check duplicate in SQLite first
    const dups = findDuplicates(query, query);
    if (dups.length > 0) {
      res.json({ term: dups[0], fromDatabase: true });
      return;
    }

    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error:
          'Gemini API key is not configured. Add GEMINI_API_KEY in Settings > Secrets to enable term generation.',
      });
      return;
    }

    try {
      const prompt = `Create a high-precision, scholarly bilingual English-to-Arabic terminology entry for: "${query}".
${requestedCategory ? `Assign to category: "${requestedCategory}".` : 'Select the single best category from: City and Transportation, Basic Verbs, Clothing, Crime and Punishment, Religion, Sports and Hobbies, Technology, War, Work and Money.'}`;

      const response = await generateContentWithResilience(ai, {
        thinkingLevel: ThinkingLevel.LOW,
        contents: prompt,
        config: {
          systemInstruction: `You are an expert English-Arabic terminologist, dialectologist, and lexicographer specializing in Modern Standard Arabic (MSA) and Egyptian Arabic.
Rules:
1. Always use established Modern Standard Arabic, translated by meaning and domain context.
2. Provide FULL Arabic diacritics (tashkeel/harakat) on arabic_term, definition_ar, example_ar, and egyptian_arabic.
3. Category MUST be one of: "City and Transportation", "Basic Verbs", "Clothing", "Crime and Punishment", "Religion", "Sports and Hobbies", "Technology", "War", "Work and Money".
4. Provide a realistic, organized subcategory (e.g. Public Transit, Everyday Wear, Courts & Trials, Software & Computing, etc.).
5. Include Egyptian Arabic colloquial equivalent (العامية المصرية) and its phonetic transliteration if commonly used.
6. For nouns, provide the broken/sound plural (الجمع) and its transliteration if applicable.
7. For verbs, provide the verb_form object with past (الماضي), present (المضارع), masdar (المصدر), and form_number (e.g. Form I, Form II, etc.).
8. In usage_notes, detail MSA usage vs dialects (Egyptian, Levantine, Gulf, Maghrebi).`,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              english_term: { type: Type.STRING },
              english_meanings: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              arabic_term: { type: Type.STRING },
              transliteration: { type: Type.STRING },
              egyptian_arabic: { type: Type.STRING },
              egyptian_transliteration: { type: Type.STRING },
              plural: { type: Type.STRING },
              plural_transliteration: { type: Type.STRING },
              verb_form: {
                type: Type.OBJECT,
                properties: {
                  past: { type: Type.STRING },
                  present: { type: Type.STRING },
                  masdar: { type: Type.STRING },
                  form_number: { type: Type.STRING },
                },
              },
              part_of_speech: { type: Type.STRING },
              category: { type: Type.STRING },
              subcategory: { type: Type.STRING },
              definition_en: { type: Type.STRING },
              definition_ar: { type: Type.STRING },
              example_en: { type: Type.STRING },
              example_ar: { type: Type.STRING },
              synonyms_en: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              synonyms_ar: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              idioms: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    en: { type: Type.STRING },
                    ar: { type: Type.STRING },
                    transliteration: { type: Type.STRING },
                  },
                },
              },
              usage_notes: { type: Type.STRING },
            },
            required: [
              'english_term',
              'arabic_term',
              'transliteration',
              'part_of_speech',
              'category',
              'definition_en',
              'definition_ar',
              'example_en',
              'example_ar',
              'usage_notes',
            ],
          },
        },
      });

      const rawText = (response.text ?? '').trim();
      if (!rawText) {
        res.status(502).json({ error: 'The model returned an empty response. Please try again.' });
        return;
      }

      const parsed = JSON.parse(rawText);
      const validCat: CategoryName = (VALID_CATEGORIES as readonly string[]).includes(parsed.category)
        ? (parsed.category as CategoryName)
        : (requestedCategory as CategoryName) || 'Work and Money';

      const inserted = insertTerm({
        category: validCat,
        subcategory: parsed.subcategory || 'General',
        english_term: (parsed.english_term || query).trim(),
        english_meanings: Array.isArray(parsed.english_meanings) ? parsed.english_meanings : [],
        arabic_term: (parsed.arabic_term || '').trim(),
        transliteration: (parsed.transliteration || '').trim(),
        egyptian_arabic: parsed.egyptian_arabic ? String(parsed.egyptian_arabic).trim() : undefined,
        egyptian_transliteration: parsed.egyptian_transliteration ? String(parsed.egyptian_transliteration).trim() : undefined,
        plural: parsed.plural ? String(parsed.plural).trim() : undefined,
        plural_transliteration: parsed.plural_transliteration ? String(parsed.plural_transliteration).trim() : undefined,
        verb_form: parsed.verb_form && typeof parsed.verb_form === 'object' ? parsed.verb_form : undefined,
        part_of_speech: String(parsed.part_of_speech || 'noun').trim(),
        definition_en: String(parsed.definition_en || '').trim(),
        definition_ar: String(parsed.definition_ar || '').trim(),
        example_en: String(parsed.example_en || '').trim(),
        example_ar: String(parsed.example_ar || '').trim(),
        synonyms_en: Array.isArray(parsed.synonyms_en) ? parsed.synonyms_en.map(String).filter(Boolean) : [],
        synonyms_ar: Array.isArray(parsed.synonyms_ar) ? parsed.synonyms_ar.map(String).filter(Boolean) : [],
        idioms: Array.isArray(parsed.idioms)
          ? parsed.idioms.filter((i: any) => i?.en && i?.ar)
          : [],
        usage_notes: String(parsed.usage_notes || '').trim(),
        source_notes: 'Generated via Gemini AI - marked for review.',
        review_status: 'needs_review',
        is_ai_generated: true,
      });

      res.json({ term: inserted });
    } catch (error) {
      console.error('Error generating term with Gemini:', error);
      const formatted = formatClientGeminiError(
        error,
        'Unable to generate the term right now. Please try again in a moment.'
      );
      res.status(formatted.httpStatus).json({
        error: formatted.error,
      });
    }
  });

  // AI Tutor with SQLite grounding
  app.post('/api/tutor', async (req: Request, res: Response) => {
    const clientIp = req.ip || 'unknown';
    if (!checkRateLimit(clientIp)) {
      res.status(429).json({
        error: 'Rate limit reached. Please wait a minute before sending another question.',
      });
      return;
    }

    const message = typeof req.body?.message === 'string' ? req.body.message.trim() : '';
    const lang = typeof req.body?.lang === 'string' ? req.body.lang : 'en';
    const history = Array.isArray(req.body?.history) ? req.body.history.slice(-8) : [];

    if (!message || message.length > 1000) {
      res.status(400).json({
        error: 'Please provide a question between 1 and 1000 characters.',
      });
      return;
    }

    // Ground from SQLite database
    const dbMatches = queryTerms({
      query: message,
      limit: 6,
    }).terms;

    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error:
          'Gemini API key is not configured. Add GEMINI_API_KEY in Settings > Secrets to use the AI Tutor.',
      });
      return;
    }

    const glossaryContext =
      dbMatches.length > 0
        ? `Relevant entries from Mawrid database:\n${JSON.stringify(
            dbMatches.map((t) => ({
              english_term: t.english_term,
              arabic_term: t.arabic_term,
              transliteration: t.transliteration,
              egyptian_arabic: t.egyptian_arabic,
              plural: t.plural,
              verb_form: t.verb_form,
              category: t.category,
              subcategory: t.subcategory,
              definition_en: t.definition_en,
              example_ar: t.example_ar,
              usage_notes: t.usage_notes,
            })),
            null,
            2
          )}`
        : 'No exact matches found in the local Mawrid database.';

    const conversationSummary = history
      .map((item: { role?: string; content?: string }) =>
        `${item.role === 'user' ? 'Student' : 'Tutor'}: ${String(item.content || '')}`
      )
      .join('\n');

    const prompt = `${glossaryContext}

${conversationSummary ? `Recent conversation:\n${conversationSummary}\n\n` : ''}Student question (preferred UI language: ${lang}): ${message}`;

    try {
      const response = await generateContentWithResilience(ai, {
        thinkingLevel: ThinkingLevel.LOW,
        contents: prompt,
        config: {
          systemInstruction: `You are the Mawrid Arabic Study Assistant — an expert in Arabic linguistics, Modern Standard Arabic (Fusha), and Egyptian colloquial Arabic.
Guidelines:
1. Always check the provided "Relevant entries from Mawrid database" first.
2. If your answer relies on those entries, set fromGlossary to true and list the terms in referencedTerms.
3. If the question asks about something not in the database, set fromGlossary to false and politely mention that this explanation comes from general Arabic linguistic knowledge rather than the database.
4. Explain roots, morphology (wazn), verb patterns, plural forms, and differences between MSA and Egyptian or other dialects.
5. Provide vocalized Arabic with full tashkeel and clear transliteration.
6. Answer primarily in the student's language (${lang}).`,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              reply: { type: Type.STRING },
              fromGlossary: { type: Type.BOOLEAN },
              referencedTerms: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
            },
            required: ['reply', 'fromGlossary', 'referencedTerms'],
          },
        },
      });

      const raw = (response.text ?? '').trim();
      const parsed = JSON.parse(raw || '{}');

      res.json({
        reply:
          typeof parsed.reply === 'string' && parsed.reply.trim()
            ? parsed.reply.trim()
            : 'I could not formulate a response. Please rephrase your question.',
        fromGlossary: Boolean(parsed.fromGlossary),
        referencedTerms: Array.isArray(parsed.referencedTerms)
          ? parsed.referencedTerms.map(String)
          : [],
      });
    } catch (error) {
      console.error('Error in AI tutor route:', error);
      const formatted = formatClientGeminiError(
        error,
        'The Arabic Study Tutor is temporarily unavailable. Please try again shortly.'
      );
      res.status(formatted.httpStatus).json({
        error: formatted.error,
      });
    }
  });

  // AI Arabic Reading Tutor Endpoints
  app.get('/api/reader/samples', (_req: Request, res: Response) => {
    res.json({ samples: SAMPLE_READING_DOCUMENTS });
  });

  app.post('/api/reader/ocr', (req: Request, res: Response) => {
    const clientIp = req.ip || 'unknown';
    if (!checkRateLimit(clientIp)) {
      res.status(429).json({
        error: 'Too many extraction requests. Please wait a minute and try again.',
      });
      return;
    }
    void handleOcrExtraction(req, res);
  });

  app.post('/api/reader/explain', (req: Request, res: Response) => {
    const clientIp = req.ip || 'unknown';
    if (!checkRateLimit(clientIp)) {
      res.status(429).json({
        error: 'Too many explanation requests. Please wait a minute and try again.',
      });
      return;
    }
    void handleDeepExplanation(req, res);
  });

  app.post('/api/reader/chat', (req: Request, res: Response) => {
    const clientIp = req.ip || 'unknown';
    if (!checkRateLimit(clientIp)) {
      res.status(429).json({
        error: 'Too many reading tutor messages. Please wait a minute and try again.',
      });
      return;
    }
    void handleReaderChat(req, res);
  });

  app.post('/api/reader/pronunciation-feedback', (req: Request, res: Response) => {
    const clientIp = req.ip || 'unknown';
    if (!checkRateLimit(clientIp)) {
      res.status(429).json({
        error: 'Too many pronunciation checks. Please wait a minute and try again.',
      });
      return;
    }
    void handlePronunciationFeedback(req, res);
  });

  // Serve Frontend
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Mawrid Terminology Studio listening on http://localhost:${PORT}`);
  });
}

createServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
