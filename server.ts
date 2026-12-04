import 'dotenv/config';
import express, { Request, Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const GEMINI_MODEL = 'gemini-4-hydrogen';

const VALID_CATEGORIES = [
  'Football',
  'Journalism',
  'Education',
  'Law',
  'Health',
  'Technology',
] as const;

// Simple sliding-window rate limiter per IP for AI endpoints
const rateBuckets = new Map<string, number[]>();
const RATE_WINDOW_MS = 60_000;
const RATE_MAX_REQUESTS = 20;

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

function slugify(category: string, englishTerm: string): string {
  return `${category}-${englishTerm}`
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

async function createServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ status: 'ok' });
  });

  app.post('/api/generate-term', async (req: Request, res: Response) => {
    const clientIp = req.ip || 'unknown';
    if (!checkRateLimit(clientIp)) {
      res.status(429).json({
        error: 'Too many AI requests in a short window. Please wait a minute and try again.',
      });
      return;
    }

    const query = typeof req.body?.query === 'string' ? req.body.query.trim() : '';
    const requestedCategory =
      typeof req.body?.category === 'string' &&
      (VALID_CATEGORIES as readonly string[]).includes(req.body.category)
        ? req.body.category
        : '';

    if (!query || query.length > 120) {
      res.status(400).json({
        error: 'Please enter a valid term or phrase (1–120 characters) to generate.',
      });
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
      const response = await ai.models.generateContent({
        model: GEMINI_MODEL,
        contents: `Create a high-precision bilingual English-to-Arabic terminology entry for the query: "${query}".${
          requestedCategory ? ` Assign it to the category "${requestedCategory}".` : ''
        }`,
        config: {
          systemInstruction: `You are an expert English-Arabic terminologist and lexicographer specializing in Modern Standard Arabic (MSA).
Rules:
1. Choose the most accurate, established Modern Standard Arabic equivalent translated by meaning and domain context — never literal word-for-word calques unless established.
2. Provide FULL Arabic diacritics (tashkeel / harakat) on arabic_term, definition_ar, example_ar, synonyms_ar, and any idioms.
3. Choose the single best matching category from: Football, Journalism, Education, Law, Health, Technology.
4. NEVER invent idioms. Only include an idiom if a genuine, well-established Arabic idiom exists; otherwise return an empty array [].
5. In usage_notes, explain MSA usage and note any common regional dialect equivalents (Egyptian, Levantine, Gulf, or Maghrebi) where relevant.
6. Provide clean academic Latin transliteration (ALA-LC style or clear standard phonetic).`,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              english_term: { type: Type.STRING },
              arabic_term: { type: Type.STRING },
              transliteration: { type: Type.STRING },
              part_of_speech: { type: Type.STRING },
              category: { type: Type.STRING },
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
      const validCat = (VALID_CATEGORIES as readonly string[]).includes(parsed.category)
        ? parsed.category
        : requestedCategory || 'Education';

      const term = {
        id: `ai-${Date.now()}`,
        slug: slugify(validCat, String(parsed.english_term || query)),
        english_term: String(parsed.english_term || query).trim(),
        arabic_term: String(parsed.arabic_term || '').trim(),
        transliteration: String(parsed.transliteration || '').trim(),
        part_of_speech: String(parsed.part_of_speech || 'noun').trim(),
        category: validCat,
        definition_en: String(parsed.definition_en || '').trim(),
        definition_ar: String(parsed.definition_ar || '').trim(),
        example_en: String(parsed.example_en || '').trim(),
        example_ar: String(parsed.example_ar || '').trim(),
        synonyms_en: Array.isArray(parsed.synonyms_en)
          ? parsed.synonyms_en.map(String).filter(Boolean)
          : [],
        synonyms_ar: Array.isArray(parsed.synonyms_ar)
          ? parsed.synonyms_ar.map(String).filter(Boolean)
          : [],
        idioms: Array.isArray(parsed.idioms)
          ? parsed.idioms.filter((i: { en?: string; ar?: string }) => i?.en && i?.ar)
          : [],
        usage_notes: String(parsed.usage_notes || '').trim(),
        review_status: 'needs_review' as const,
        is_ai_generated: true,
      };

      if (!term.arabic_term || !term.definition_en || !term.example_ar) {
        res.status(502).json({
          error: 'Generated entry was incomplete. Please try refining your search phrase.',
        });
        return;
      }

      res.json({ term });
    } catch (error) {
      console.error('Error generating term with Gemini:', error);
      res.status(500).json({
        error: 'Unable to generate the term right now. Please try again in a moment.',
      });
    }
  });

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
    const glossaryMatches = Array.isArray(req.body?.glossaryMatches)
      ? req.body.glossaryMatches.slice(0, 5)
      : [];
    const history = Array.isArray(req.body?.history) ? req.body.history.slice(-8) : [];

    if (!message || message.length > 1000) {
      res.status(400).json({
        error: 'Please provide a question between 1 and 1000 characters.',
      });
      return;
    }

    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error:
          'Gemini API key is not configured. Add GEMINI_API_KEY in Settings > Secrets to use the AI Tutor.',
      });
      return;
    }

    const glossaryContext =
      glossaryMatches.length > 0
        ? `Relevant glossary entries found:\n${JSON.stringify(glossaryMatches, null, 2)}`
        : 'No exact matching entries were found in the local starter glossary.';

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
          systemInstruction: `You are an expert Arabic language tutor and bilingual English-Arabic terminologist.
Guidelines:
- Always check the provided "Relevant glossary entries found" first.
- If your answer relies on those glossary entries, set fromGlossary to true and list the English or Arabic terms referenced in referencedTerms.
- If the user asks about something not present in the provided glossary entries, set fromGlossary to false and politely state clearly in your answer that this explanation comes from general Arabic linguistic knowledge rather than the curated glossary.
- Explain Arabic grammar (roots, morphological patterns/awzan, idafa, i'rab), nuances between Modern Standard Arabic (Fusha) and major regional dialects (Egyptian, Levantine, Gulf, Maghrebi), and give natural vocalized Arabic examples with full tashkeel and transliteration.
- Respond primarily in the student's preferred UI language (${lang}) while keeping Arabic examples vocalized and clear.
- Keep responses concise, structured, and encouraging.`,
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
    console.log(`Server listening on http://localhost:${PORT}`);
  });
}

createServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
