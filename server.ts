import 'dotenv/config';
import express, { Request, Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';
import {
  deleteTerm,
  exportDatabase,
  findDuplicates,
  getDatabase,
  getDatabaseStats,
  getTermById,
  importTerms,
  insertTerm,
  queryTerms,
  updateTerm,
} from './src/server/db.ts';
import { CategoryName, ReviewStatus, TermEntry } from './src/types/glossary.ts';
import { normalizeArabic } from './src/utils/arabic.ts';
import {
  SAMPLE_READING_DOCUMENTS,
  handleOcrExtraction,
  handleDeepExplanation,
  handleReaderChat,
} from './src/server/readerRoutes.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const GEMINI_MODEL = 'gemini-2.5-flash';
const ADMIN_SECRET = process.env.ADMIN_SECRET || 'mawrid2026';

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

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function createServer() {
  const app = express();
  app.use(express.json({ limit: '15mb' }));

  // Health check
  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ status: 'ok', version: '2.0.0' });
  });

  // Admin verification
  app.post('/api/admin/verify', (req: Request, res: Response) => {
    const password = String(req.body?.password || '');
    if (password === ADMIN_SECRET) {
      res.json({ success: true });
    } else {
      res.status(401).json({ error: 'Incorrect admin passcode.' });
    }
  });

  // Database stats
  app.get('/api/stats', (_req: Request, res: Response) => {
    try {
      const stats = getDatabaseStats();
      res.json(stats);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Query terms with full filters & pagination
  app.get('/api/terms', (req: Request, res: Response) => {
    try {
      const queryParam = req.query.query || req.query.q;
      const {
        category,
        subcategory,
        partOfSpeech,
        reviewStatus,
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
        reviewStatus: reviewStatus ? String(reviewStatus) : undefined,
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

  // Get single term by ID
  app.get('/api/terms/:id', (req: Request, res: Response) => {
    const term = getTermById(req.params.id);
    if (!term) {
      res.status(404).json({ error: 'Term not found.' });
      return;
    }
    res.json(term);
  });

  // Create new term
  app.post('/api/terms', (req: Request, res: Response) => {
    try {
      const body = req.body;
      if (!body.english_term || !body.arabic_term) {
        res.status(400).json({ error: 'English term and Arabic term are required.' });
        return;
      }

      // Check duplicates
      const dups = findDuplicates(body.english_term, body.arabic_term);
      if (dups.length > 0 && !body.allowDuplicate) {
        res.status(409).json({
          error: 'A term with this English term or Arabic form already exists.',
          existingTerm: dups[0],
        });
        return;
      }

      const created = insertTerm(body);
      res.status(201).json(created);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Update term
  app.put('/api/terms/:id', (req: Request, res: Response) => {
    try {
      const updated = updateTerm(req.params.id, req.body);
      if (!updated) {
        res.status(404).json({ error: 'Term not found.' });
        return;
      }
      res.json(updated);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Delete term
  app.delete('/api/terms/:id', (req: Request, res: Response) => {
    try {
      deleteTerm(req.params.id);
      res.json({ success: true });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Quick review status update
  app.post('/api/terms/:id/status', (req: Request, res: Response) => {
    try {
      const status = req.body?.status as ReviewStatus;
      if (!['approved', 'needs_review', 'flagged'].includes(status)) {
        res.status(400).json({ error: 'Invalid status value.' });
        return;
      }
      const updated = updateTerm(req.params.id, { review_status: status });
      if (!updated) {
        res.status(404).json({ error: 'Term not found.' });
        return;
      }
      res.json(updated);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Import batch endpoint (handles rawContent, CSV, TSV, JSON, audit-only preview, and direct array)
  app.post('/api/import', (req: Request, res: Response) => {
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

  // Export endpoint
  app.get('/api/export', (req: Request, res: Response) => {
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

      const response = await ai.models.generateContent({
        model: GEMINI_MODEL,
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
      res.status(500).json({
        error: 'Unable to generate the term right now. Please try again in a moment.',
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
      const response = await ai.models.generateContent({
        model: GEMINI_MODEL,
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
      res.status(500).json({
        error: 'The Arabic Study Tutor is temporarily unavailable. Please try again shortly.',
      });
    }
  });

  // AI Arabic Reading Tutor Endpoints
  app.get('/api/reader/samples', (_req: Request, res: Response) => {
    res.json({ samples: SAMPLE_READING_DOCUMENTS });
  });

  app.post('/api/reader/ocr', (req: Request, res: Response) => {
    void handleOcrExtraction(req, res);
  });

  app.post('/api/reader/explain', (req: Request, res: Response) => {
    void handleDeepExplanation(req, res);
  });

  app.post('/api/reader/chat', (req: Request, res: Response) => {
    void handleReaderChat(req, res);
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
