import { Request, Response } from 'express';
import { ThinkingLevel, Type } from '@google/genai';
import { DeepExplanation, ExplanationLevel, ReadingDocument } from '../types/glossary.ts';
import { queryTerms } from './db.ts';
import {
  formatClientGeminiError,
  generateContentWithResilience,
  getGeminiClient,
} from './geminiClient.ts';

// ==========================================
// Sample Classical and Modern Arabic Texts
// ==========================================
export const SAMPLE_READING_DOCUMENTS: ReadingDocument[] = [
  {
    id: 'doc-ibn-battuta',
    title: 'تُحْفَةُ النُّظَّارِ فِي غَرَائِبِ الْأَمْصَارِ (رِحْلَةُ ابْنِ بَطُوطَةَ)',
    author: 'شَمْسُ الدِّينِ أَبُو عَبْدِ اللَّهِ مُحَمَّدُ بْنُ عَبْدِ اللَّهِ بْنِ بَطُوطَةَ الطَّنْجِيُّ (٧٠٣ - ٧٧٩ هـ)',
    era: 'العصر المملوكي (القرن الثامن الهجري / الرابع عشر الميلادي)',
    genre: 'أدب الرحلات والجغرافيا التاريخية',
    fileType: 'sample',
    content: `بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ

الْحَمْدُ لِلَّهِ الَّذِي ذَلَّلَ الْأَرْضَ لِعِبَادِهِ لِيَسْلُكُوا مِنْهَا سُبُلًا فِجَاجًا، وَجَعَلَ مِنْهَا وَإِلَيْهَا تَارَاتِهِمْ نُفُوسًا وَأَمْشَاجًا، وَالصَّلَاةُ وَالسَّلَامُ عَلَى نَبِيِّهِ مُحَمَّدٍ الَّذِي شَرَّفَ لِلْعَالَمِينَ مَحَجَّةً وَمِنْهَاجًا.

كَانَ خُرُوجِي مِنْ طَنْجَةَ مَسْقَطِ رَأْسِي فِي يَوْمِ الْخَمِيسِ الثَّانِي مِنْ شَهْرِ اللَّهِ الْمُحَرَّمِ عَامَ خَمْسَةٍ وَعِشْرِينَ وَسَبْعِمِائَةٍ، مُعْتَمِدًا حَجَّ بَيْتِ اللَّهِ الْحَرَامِ وَزِيَارَةَ قَبْرِ الرَّسُولِ عَلَيْهِ أَفْضَلُ الصَّلَاةِ وَالسَّلَامِ، مُنْفَرِدًا عَنْ رَفِيقٍ آنَسُ بِصُحْبَتِهِ، وَرَكْبٍ أَنْتَظِمُ فِي جُمْلَتِهِ، لِدَاعٍ انْتَهَضَ لَهُ عَزْمِي، وَنَزْعَةٍ نَحْوَ تِلْكَ الْمَشَاهِدِ الْعِظَامِ كَانَتْ كَامِنَةً فِي سِرِّي.

فَأَجْمَعْتُ حَمِيَّتِي عَلَى هِجْرَانِ الْأَحْبَابِ، وَانْقَطَعْتُ عَنِ الْأَوْطَانِ كَمَا تَنْقَطِعُ الطِّيَارُ عَنْ أَوْكَارِهَا، وَكَانَ وَالِدَايَ فِي قَيْدِ الْحَيَاةِ فَتَحَمَّلْتُ لِفِرَاقِهِمَا شَجَنًا، وَلَقِيتُ مِنْ ذَلِكَ أَلَمًا وَوَصَبًا.

ثُمَّ وَصَلْتُ إِلَى مَدِينَةِ مِصْرَ أُمِّ الْبِلَادِ، وَقَرَارَةِ فِرْعَوْنَ ذِي الْأَوْتَادِ، ذَاتِ الْأَقَالِيمِ الْفَرِيقَةِ، وَالْمَبَانِي الْعَرِيقَةِ، الْمُتَّسِعَةِ السَّاحَاتِ، الْمُحْتَوِيَةِ عَلَى الْمَشَاهِدِ وَالْمَزَارَاتِ، كَرِيمَةِ الْأَصْلِ وَالْمَحْتِدِ، قَاهِرَةِ الْعِدَا السَّامِيَةِ الْعِمَادِ، وَنَهْرُهَا النِّيلُ الْمُبَارَكُ يَجْرِي فِيهَا بِالْخَيْرِ الْعَمِيمِ، لَا يَفْتُرُ مَدَدُهُ، وَلَا يُحْصَى سَعْدُهُ، وَتَرَى السُّفُنَ فِيهِ غَادِيَةً وَرَائِحَةً كَأَنَّهَا الْأَعْلَامُ.`,
    totalPages: 1,
  },
  {
    id: 'doc-ibn-khaldun',
    title: 'مُقَدِّمَةُ ابْنِ خَلْدُونَ (فِي طَبِيعَةِ الْعُمْرَانِ وَالْعَصَبِيَّةِ)',
    author: 'عَبْدُ الرَّحْمَنِ بْنُ خَلْدُونَ الْحَضْرَمِيُّ (٧٣٢ - ٨٠٨ هـ)',
    era: 'القرن الثامن الهجري / الرابع عشر الميلادي',
    genre: 'علم الاجتماع وفلسفة التاريخ',
    fileType: 'sample',
    content: `إِنَّ التَّارِيخَ فِي ظَاهِرِهِ لَا يَزِيدُ عَلَى أَخْبَارٍ عَنِ الْأَيَّامِ وَالدُّوَلِ، وَالسَّوَابِقِ مِنَ الْقُرُونِ الْأُوَلِ، تَنْمُو فِيهَا الْأَقْوَالُ، وَتُضْرَبُ فِيهَا الْأَمْثَالُ، وَتَطْرَفُ فِيهَا الْأَنْدِيَةُ إِذَا غَصَّهَا الِاحْتِفَالُ.

وَفِي بَاطِنِهِ نَظَرٌ وَتَحْقِيقٌ، وَتَعْلِيلٌ لِلْكَائِنَاتِ وَمَبَادِئِهَا دَقِيقٌ، وَعِلْمٌ بِكَيْفِيَّاتِ الْوَقَائِعِ وَأَسْبَابِهَا عَمِيقٌ؛ فَهْوَ لِذَلِكَ أَصِيلٌ فِي الْحِكْمَةِ عَرِيقٌ، وَجَدِيرٌ بِأَنْ يُعَدَّ فِي عُلُومِهَا وَخَلِيقٌ.

وَاعْلَمْ أَنَّ الِاجْتِمَاعَ الْإِنْسَانِيَّ ضَرُورِيٌّ، وَيُعَبِّرُ الْحُكَمَاءُ عَنْ هَذَا بِقَوْلِهِمْ: «الْإِنْسَانُ مَدَنِيٌّ بِالطَّبْعِ»، أَيْ لَا بُدَّ لَهُ مِنَ الِاجْتِمَاعِ الَّذِي هُوَ الْمَدَنِيَّةُ فِي اصْطِلَاحِهِمْ وَهُوَ مَعْنَى الْعُمْرَانِ.

وَذَلِكَ أَنَّ اللَّهَ سُبْحَانَهُ خَلَقَ الْإِنْسَانَ وَرَكَّبَهُ عَلَى صُورَةٍ لَا يَصِحُّ حَيَاتُهَا وَبَقَاؤُهَا إِلَّا بِالْغِذَاءِ، وَقُدْرَةُ الْوَاحِدِ مِنَ الْبَشَرِ قَاصِرَةٌ عَنْ تَحْصِيلِ حَاجَتِهِ مِنْ ذَلِكَ الْغِذَاءِ؛ فَلَا بُدَّ مِنْ تَعَاوُنِ الْأَيْدِي لِتَحْصِيلِ الْقُوتِ، وَبِالتَّعَاوُنِ تَحْصُلُ الْحَاجَةُ وَيَقُومُ الْعُمْرَانُ.

ثُمَّ إِنَّ هَذَا الِاجْتِمَاعَ إِذَا حَصَلَ لِلْبَشَرِ، احْتَاجُوا إِلَى حَاكِمٍ يَزَعُ بَعْضَهُمْ عَنْ بَعْضٍ؛ لِمَا فِي طِبَاعِهِمُ الْحَيَوَانِيَّةِ مِنَ الْعُدْوَانِ وَالتَّظَالُمِ، وَلَا يَكُونُ ذَلِكَ الْوَازِعُ إِلَّا بِقُوَّةِ الْعَصَبِيَّةِ الَّتِي تَشُدُّ أَرْكَانَ الدَّوْلَةِ.`,
    totalPages: 1,
  },
  {
    id: 'doc-al-mutanabbi',
    title: 'رَائِعَةُ الْمُتَنَبِّي (وَا حَرَّ قَلْبَاهُ مِمَّنْ قَلْبُهُ شَبِمُ)',
    author: 'أَبُو الطَّيِّبِ أَحْمَدُ بْنُ الْحُسَيْنِ الْمُتَنَبِّي (٣٠٣ - ٣٥٤ هـ)',
    era: 'العصر العباسي (القرن الرابع الهجري)',
    genre: 'الشعر العربي الكلاسيكي (بحر البسيط)',
    fileType: 'sample',
    content: `وَا حَرَّ قَلْبَاهُ مِمَّنْ قَلْبُهُ شَبِمُ ... وَمَنْ بِجِسْمِي وَحَالِي عِنْدَهُ سَقَمُ
مَا لِي أُكَتِّمُ حُبًّا قَدْ بَرَى جَسَدِي ... وَتَدَّعِي حُبَّ سَيْفِ الدَّوْلَةِ الْأُمَمُ؟

إِنْ كَانَ يَجْمَعُنَا حُبٌّ لِغِرَّتِهِ ... فَلَيْتَ أَنَّا بِقَدْرِ الْحُبِّ نَقْتَسِمُ!
قَدْ زُرْتُهُ وَسُيُوفُ الْهِنْدِ مُغْمَدَةٌ ... وَقَدْ نَظَرْتُ إِلَيْهِ وَالسُّيُوفُ دَمُ

فَكَانَ أَحْسَنَ خَلْقِ اللَّهِ كُلِّهِمِ ... وَكَانَ أَحْسَنَ مَا فِي الْأَحْسَنِ الشِّيَمُ
يَا أَعْدَلَ النَّاسِ إِلَّا فِي مُعَامَلَتِي ... فِيكَ الْخِصَامُ وَأَنْتَ الْخَصْمُ وَالْحَكَمُ!

أُعِيذُهَا نَظَرَاتٍ مِنْكَ صَادِقَةً ... أَنْ تَحْسَبَ الشَّحْمَ فِيمَنْ شَحْمُهُ وَرَمُ
وَمَا انْتِفَاعُ أَخِي الدُّنْيَا بِنَاظِرِهِ ... إِذَا اسْتَوَتْ عِنْدَهُ الْأَنْوَارُ وَالظُّلَمُ؟

أَنَا الَّذِي نَظَرَ الْأَعْمَى إِلَى أَدَبِي ... وَأَسْمَعَتْ كَلِمَاتِي مَنْ بِهِ صَمَمُ
الْخَيْلُ وَاللَّيْلُ وَالبَيْدَاءُ تَعْرِفُنِي ... وَالسَّيْفُ وَالرُّمْحُ وَالقِرْطَاسُ وَالقَلَمُ!`,
    totalPages: 1,
  },
  {
    id: 'doc-naguib-mahfouz',
    title: 'مَقْطَعٌ مِنْ بَيْنَ الْقَصْرَيْنِ (ثُلَاثِيَّةُ الْقَاهِرَةِ)',
    author: 'نَجِيب مَحْفُوظ (أَدِيبُ نُوبِلِ الْمِصْرِيُّ ١٩١١ - ٢٠٠٦ م)',
    era: 'الأدب العربي الحديث (القرن العشرون)',
    genre: 'الرواية الواقعية الاجتماعية',
    fileType: 'sample',
    content: `اسْتَيْقَظَتْ أَمِينَةُ فِي جَوْفِ اللَّيْلِ كَعَادَتِهَا قَبْلَ أَنْ يَنْتَبِهَ أَهْلُ الدَّارِ جَمِيعًا. كَانَتِ السَّاعَةُ تُقَارِبُ الثَّالِثَةَ صَبَاحًا، وَالظَّلَامُ يَلُفُّ حُجُرَاتِ الْبَيْتِ الْقَدِيمِ فِي حَيِّ بَيْنِ الْقَصْرَيْنِ، فَلَا يُسْمَعُ إِلَّا هَمْسُ الرِّيحِ الْخَفِيفَةِ الَّتِي تَتَسَلَّلُ مِنْ خِلَالِ مَشْرَبِيَّاتِ الْخَشَبِ الْمَعْشُوقِ.

نَهَضَتْ فِي سُكُونٍ تَامٍّ، مُحَاذِرَةً أَنْ تَمَسَّ بِقَدَمِهَا شَيْئًا قَدْ يُصْدِرُ صَوْتًا فِي صَمْتِ الدَّارِ الرَّاكِدِ. اتَّجَهَتْ صَوْبَ الْمَطْبَخِ، وَأَشْعَلَتْ مِصْبَاحَ الْكِيرُوسِينِ الصَّغِيرَ ذَا النُّورِ الْخَافِتِ. كَانَ عَلَيْهَا أَنْ تُعِدَّ طَاوِلَةَ السَّحُورِ، وَتَتَأَكَّدَ مِنْ جَاهِزِيَّةِ كُلِّ شَيْءٍ قَبْلَ عَوْدَةِ السَّيِّدِ أَحْمَدَ عَبْدِ الْجَوَادِ مِنْ سَهْرَتِهِ مَعَ أَصْحَابِهِ.

فِي ذَلِكَ الْحَيِّ الْعَرِيقِ، كَانَتِ الْحَيَاةُ تَنْبِضُ بَيْنَ الْمَسْجِدِ وَالسُّوقِ، وَكَلِمَاتُ الْعَامِّيَّةِ الْقَاهِرِيَّةِ تَمْتَزِجُ بِعِبَارَاتِ التَّقْوَى وَالْمَوَدَّةِ. كَانَتْ تَدْعُو لَهُ بِالْعَافِيَةِ وَالسِّتْرِ، كَمَا كَانَتْ أُمَّهَاتُ الْحَارَةِ يَفْعَلْنَ مُنْذُ مِئَاتِ السِّنِينَ.`,
    totalPages: 1,
  },
];

// ==========================================
// OCR / Document Text Extraction
// ==========================================
export async function handleOcrExtraction(req: Request, res: Response) {
  try {
    const { base64, mimeType, fileName } = req.body || {};

    if (!base64 || typeof base64 !== 'string') {
      res.status(400).json({ error: 'Please provide valid file data in base64 format.' });
      return;
    }

    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'Gemini API is not configured. Add GEMINI_API_KEY in Secrets to enable Arabic OCR and extraction.',
      });
      return;
    }

    const prompt = `You are a world-class Arabic paleographer, document archivist, and OCR specialist.
Extract all Arabic text from this document/image with maximum precision.
Rules:
1. Preserve full Arabic tashkeel/harakat if visible in the original source.
2. Maintain headings, line breaks, paragraph structure, footnotes, and poetry hemistichs (شطر وعجز).
3. If this is a classical text, recognize the book title, author, historical era, and genre.
4. Clean up any scanning artifacts, watermarks, or page edge shadows.
5. If multiple pages are present, return them as an array of page strings in "pages".`;

    const cleanBase64 = base64.includes(',') ? base64.split(',')[1] : base64;
    const resolvedMime = mimeType || (fileName?.endsWith('.pdf') ? 'application/pdf' : 'image/jpeg');

    const response = await generateContentWithResilience(ai, {
      thinkingLevel: ThinkingLevel.LOW,
      timeoutMs: 25_000,
      contents: [
        {
          inlineData: {
            mimeType: resolvedMime,
            data: cleanBase64,
          },
        },
        prompt,
      ],
      config: {
        systemInstruction: 'You extract and transcribe Arabic documents and manuscripts with high scholarly fidelity.',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            author: { type: Type.STRING },
            era: { type: Type.STRING },
            genre: { type: Type.STRING },
            text: { type: Type.STRING },
            pages: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
          },
          required: ['title', 'text'],
        },
      },
    });

    const raw = (response.text ?? '').trim();
    const parsed = JSON.parse(raw || '{}');

    const pages = Array.isArray(parsed.pages) && parsed.pages.length > 0 ? parsed.pages : [parsed.text || ''];

    res.json({
      title: parsed.title || fileName || 'مستند عربي مستخرج',
      author: parsed.author || 'مؤلف غير محدد',
      era: parsed.era || 'العصر الحديث',
      genre: parsed.genre || 'نص نثري عام',
      text: parsed.text || '',
      pages,
      totalPages: pages.length,
    });
  } catch (error: any) {
    console.error('Error in handleOcrExtraction:', error);
    const formatted = formatClientGeminiError(
      error,
      'Unable to extract text from this document. Please try a clearer page or text file.'
    );
    res.status(formatted.httpStatus).json({
      error: formatted.error,
    });
  }
}

// ==========================================
// 11-Dimensional Deep Arabic Explanation
// ==========================================
export async function handleDeepExplanation(req: Request, res: Response) {
  try {
    const {
      selectedText,
      surroundingContext,
      documentMeta,
      level = 'intermediate',
      userQuestion,
    } = req.body || {};

    if (!selectedText || typeof selectedText !== 'string' || !selectedText.trim()) {
      res.status(400).json({ error: 'Please highlight or select an Arabic word, line, or paragraph to explain.' });
      return;
    }

    const trimmedSelection = selectedText.trim();
    const expLevel: ExplanationLevel = ['beginner', 'intermediate', 'advanced'].includes(level)
      ? level
      : 'intermediate';

    // Ground against Mawrid glossary database
    const glossaryMatches = queryTerms({
      query: trimmedSelection,
      limit: 4,
    }).terms;

    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'Gemini API is not configured. Add GEMINI_API_KEY in Secrets to use the Deep Arabic Tutor.',
      });
      return;
    }

    const glossarySnippet =
      glossaryMatches.length > 0
        ? `Mawrid Terminology Grounding:\n${glossaryMatches
            .map(
              (m) =>
                `• ${m.arabic_term} (${m.transliteration}): ${m.english_term} - ${m.definition_en} [Plural: ${m.plural || 'N/A'}, Egyptian: ${m.egyptian_arabic || 'N/A'}]`
            )
            .join('\n')}`
        : '';

    const prompt = `Selected Arabic Passage to analyze:
«${trimmedSelection}»

Surrounding Passage Context:
"${surroundingContext || 'No wider context provided.'}"

Document Metadata:
Title: ${documentMeta?.title || 'Unknown Work'}
Author: ${documentMeta?.author || 'Unknown'}
Era: ${documentMeta?.era || 'Unspecified Era'}

Target Explanation Level: ${expLevel.toUpperCase()}
${userQuestion ? `Student's Specific Question: "${userQuestion}"` : ''}
${glossarySnippet ? `\n${glossarySnippet}` : ''}

Provide a deep, rigorous, multi-layered scholarly analysis across all 11 required dimensions.`;

    const systemInstruction = `You are the Mawrid Chief Arabic Scholar and AI Reading Tutor — an authority in Classical Arabic (الفصحى التراثية), Modern Standard Arabic, Arabic philology (فقه اللغة), grammar (النحو والصرف), semantics (علم الدلالة), rhetoric (البلاغة العربية), and Egyptian dialectology.

LANGUAGE REQUIREMENT:
- Write all explanations, translations, grammar commentary, rhetorical analysis, historical context, dialect comparisons, and comprehension questions in clear, natural English tailored for English-speaking learners, always including vocalized Arabic (with full tashkeel) and transliteration as inline examples.

LEVEL CALIBRATION:
- "beginner": Clear, accessible English translations, step-by-step grammatical breakdown, transliteration, and simple examples.
- "intermediate": Balanced academic depth, detailed i'rab (إعراب) explained in English alongside Arabic terms, morphological roots (جذور وأوزان), literary devices, and cultural context.
- "advanced": Scholarly rigor, classical dictionary citations (Lisan al-Arab, Taj al-Arus), nuanced poetic meter, deep rhetorical subtleties (استعارة تصريحية ومكنية، جناس، طباق), historical intellectual debates, and comparative dialect analysis.

DIMENSIONS TO COVER:
1. translation: Accurate English, literal word-for-word, contextual meaning, and difficult idioms.
2. vocabulary: Array of words with root (جذر), wazn (وزن), part of speech, English meaning, singular/plural, and contextual sense.
3. grammar_morphology: Complete i'rab (الإعراب) explained in clear English, sentence structure (subject, verb, predicate), and verb derivations (Forms I-X).
4. semantics: Literal vs figurative meaning, semantic shift over time, Arabic synonyms (مرادفات), and antonyms (أضداد).
5. rhetoric: Literary devices (simile, metaphor, metonymy), badee ornaments, author tone and imagery explained in English.
6. historical_background: Historical era, author context, intellectual allusions, and classical references.
7. contextual_interpretation: Author's central thesis, relation to surrounding text, and underlying argument.
8. dialect_comparison: Comparison of the phrase between Modern Standard Arabic and Egyptian Arabic (العامية المصرية) in English with transliteration.
9. review_questions: 2-3 comprehension questions and model answers in English (with optional Arabic prompt).
10. glossary_candidate: A structured entry for saving this term to the student's personal glossary.`;

    const response = await generateContentWithResilience(ai, {
      thinkingLevel: expLevel === 'advanced' ? ThinkingLevel.MEDIUM : ThinkingLevel.LOW,
      timeoutMs: 25_000,
      contents: prompt,
      config: {
        systemInstruction,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            original_text: { type: Type.STRING },
            translation: {
              type: Type.OBJECT,
              properties: {
                english: { type: Type.STRING },
                literal: { type: Type.STRING },
                contextual: { type: Type.STRING },
                idiomatic_notes: { type: Type.STRING },
              },
              required: ['english'],
            },
            vocabulary: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  word: { type: Type.STRING },
                  root: { type: Type.STRING },
                  wazn: { type: Type.STRING },
                  part_of_speech: { type: Type.STRING },
                  meaning: { type: Type.STRING },
                  singular_plural: { type: Type.STRING },
                  contextual_meaning: { type: Type.STRING },
                },
                required: ['word', 'meaning'],
              },
            },
            grammar_morphology: {
              type: Type.OBJECT,
              properties: {
                irab: { type: Type.STRING },
                sentence_structure: { type: Type.STRING },
                morphology: { type: Type.STRING },
              },
            },
            semantics: {
              type: Type.OBJECT,
              properties: {
                literal_vs_figurative: { type: Type.STRING },
                nuances: { type: Type.STRING },
                synonyms: { type: Type.ARRAY, items: { type: Type.STRING } },
                antonyms: { type: Type.ARRAY, items: { type: Type.STRING } },
              },
            },
            rhetoric: {
              type: Type.OBJECT,
              properties: {
                devices: { type: Type.STRING },
                badee: { type: Type.STRING },
                style_analysis: { type: Type.STRING },
              },
            },
            historical_background: {
              type: Type.OBJECT,
              properties: {
                period: { type: Type.STRING },
                author_context: { type: Type.STRING },
                allusions: { type: Type.STRING },
              },
            },
            contextual_interpretation: {
              type: Type.OBJECT,
              properties: {
                main_argument: { type: Type.STRING },
                relationship_to_passage: { type: Type.STRING },
              },
            },
            dialect_comparison: {
              type: Type.OBJECT,
              properties: {
                msa_vs_egyptian: { type: Type.STRING },
              },
            },
            review_questions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  question: { type: Type.STRING },
                  question_ar: { type: Type.STRING },
                  answer: { type: Type.STRING },
                  answer_ar: { type: Type.STRING },
                },
                required: ['question', 'answer'],
              },
            },
            glossary_candidate: {
              type: Type.OBJECT,
              properties: {
                word: { type: Type.STRING },
                english_meaning: { type: Type.STRING },
                root: { type: Type.STRING },
                morphology: { type: Type.STRING },
                grammar: { type: Type.STRING },
                example_sentence: { type: Type.STRING },
              },
            },
          },
          required: ['original_text', 'translation', 'vocabulary', 'contextual_interpretation'],
        },
      },
    });

    const raw = (response.text ?? '').trim();
    const parsed = JSON.parse(raw || '{}');
    parsed.level = expLevel;

    res.json(parsed as DeepExplanation);
  } catch (error: any) {
    console.error('Error in handleDeepExplanation:', error);
    const formatted = formatClientGeminiError(
      error,
      'Unable to analyze the selected Arabic text right now. Please try again.'
    );
    res.status(formatted.httpStatus).json({
      error: formatted.error,
    });
  }
}

// ==========================================
// Interactive Reading Tutor Chatbot
// ==========================================
export async function handleReaderChat(req: Request, res: Response) {
  try {
    const {
      documentText,
      selectedText,
      message,
      history = [],
      level = 'intermediate',
    } = req.body || {};

    if (!message || typeof message !== 'string' || !message.trim()) {
      res.status(400).json({ error: 'Please enter a question for the reading tutor.' });
      return;
    }

    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'Gemini API key is not configured. Add GEMINI_API_KEY in Secrets to use the AI Reading Companion.',
      });
      return;
    }

    const docContextSnippet = (documentText || '').slice(0, 3000);
    const selectedSnippet = selectedText ? `Currently Selected Passage: «${selectedText}»\n` : '';

    const conversationContext = history
      .slice(-6)
      .map((h: any) => `${h.role === 'user' ? 'Student' : 'Tutor'}: ${h.content}`)
      .join('\n');

    const prompt = `Active Document Excerpt:\n"${docContextSnippet}"\n\n${selectedSnippet}${
      conversationContext ? `Recent Chat:\n${conversationContext}\n\n` : ''
    }Student Question (Level: ${level}): "${message.trim()}"`;

    const response = await generateContentWithResilience(ai, {
      thinkingLevel: ThinkingLevel.LOW,
      contents: prompt,
      config: {
        systemInstruction: `You are the Mawrid Arabic Reading Companion and Academic Tutor for English-speaking learners.
Your mission is to guide students, researchers, and learners through difficult classical and modern Arabic texts.
Guidelines:
1. Respond in clear, structured English while quoting vocalized Arabic (with full tashkeel) and transliteration for every Arabic word or phrase you reference.
2. Answer strictly based on the provided document context and passage.
3. Explain difficult terms step by step, citing roots, grammar (i'rab), and rhetoric (balagha) in plain English.
4. If the passage is ambiguous or context is insufficient, explicitly state that.
5. Distinguish between the author's stated words and your interpretative commentary.
6. Calibrate explanation depth for level: ${level}.`,
      },
    });

    const reply = (response.text ?? '').trim();
    res.json({ reply });
  } catch (error: any) {
    console.error('Error in handleReaderChat:', error);
    const formatted = formatClientGeminiError(
      error,
      'The Reading Tutor is momentarily unavailable. Please retry in a few seconds.'
    );
    res.status(formatted.httpStatus).json({
      error: formatted.error,
    });
  }
}

// ==========================================
// AI Pronunciation Feedback & Coaching
// ==========================================
export async function handlePronunciationFeedback(req: Request, res: Response) {
  try {
    const {
      targetArabic,
      targetTransliteration,
      spokenInput,
      egyptianArabic,
    } = req.body || {};

    if (!targetArabic || typeof targetArabic !== 'string' || !targetArabic.trim()) {
      res.status(400).json({ error: 'Target Arabic text is required for pronunciation feedback.' });
      return;
    }

    if (!spokenInput || typeof spokenInput !== 'string' || !spokenInput.trim()) {
      res.status(400).json({ error: 'Please speak or type your pronunciation attempt first.' });
      return;
    }

    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'Gemini API key is not configured. Add GEMINI_API_KEY in Settings > Secrets to enable pronunciation feedback.',
      });
      return;
    }

    const prompt = `Target Arabic phrase: "${targetArabic.trim()}"
Target transliteration: "${(targetTransliteration || '').trim()}"
${egyptianArabic ? `Egyptian Arabic equivalent (if relevant): "${egyptianArabic}"\n` : ''}Learner's spoken/typed attempt: "${spokenInput.trim()}"

Evaluate the learner's attempt and provide practical, encouraging English pronunciation coaching.`;

    const systemInstruction = `You are an expert Arabic phonetics and pronunciation coach for English speakers.
Rules:
1. Compare the learner's attempt (which may come from Arabic speech-to-text or typed Latin transliteration) against the target vocalized Arabic.
2. Provide ALL coaching, explanations, issues, and articulation tips in clear, supportive English for English-speaking learners.
3. Explicitly set "pronunciationIssue" to concisely state what sound, vowel length, shadda (doubling), or letter emphasis the learner got wrong or needs to refine (or state "None — accurate articulation" if accurate).
4. Highlight emphatic consonants (ص ض ط ظ), guttural letters (ع ح غ خ ق), vowel length, shadda (gemination), and stress placement in plain English terms an English speaker can immediately apply.
5. Set assessmentLabel strictly to one of: "Accurate", "Close", or "Needs Practice".
6. Set accuracyScore as an integer 0-100.`;

    const response = await generateContentWithResilience(ai, {
      thinkingLevel: ThinkingLevel.LOW,
      contents: prompt,
      config: {
        systemInstruction,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            accuracyScore: { type: Type.INTEGER },
            assessmentLabel: { type: Type.STRING },
            pronunciationIssue: { type: Type.STRING },
            feedbackEn: { type: Type.STRING },
            syllableBreakdown: { type: Type.STRING },
            articulationTips: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            correctedArabic: { type: Type.STRING },
            correctedTransliteration: { type: Type.STRING },
          },
          required: [
            'accuracyScore',
            'assessmentLabel',
            'pronunciationIssue',
            'feedbackEn',
            'syllableBreakdown',
            'articulationTips',
            'correctedArabic',
            'correctedTransliteration',
          ],
        },
      },
    });

    const raw = (response.text ?? '').trim();
    const parsed = JSON.parse(raw || '{}');
    const normalizedLabel =
      parsed.assessmentLabel === 'Accurate' ||
      parsed.assessmentLabel === 'Close' ||
      parsed.assessmentLabel === 'Needs Practice'
        ? parsed.assessmentLabel
        : 'Close';

    res.json({
      accuracyScore: Math.max(0, Math.min(100, Number(parsed.accuracyScore) || 75)),
      assessmentLabel: normalizedLabel,
      pronunciationIssue: String(
        parsed.pronunciationIssue || 'Check short vs. long vowel timing and consonant clarity.'
      ),
      feedbackEn: String(
        parsed.feedbackEn || 'Good effort! Focus on vowel length and clear consonant articulation.'
      ),
      syllableBreakdown: String(parsed.syllableBreakdown || targetTransliteration || targetArabic),
      articulationTips: Array.isArray(parsed.articulationTips)
        ? parsed.articulationTips.map(String).filter(Boolean)
        : [],
      correctedArabic: String(parsed.correctedArabic || targetArabic),
      correctedTransliteration: String(
        parsed.correctedTransliteration || targetTransliteration || ''
      ),
    });
  } catch (error: any) {
    console.error('Error in handlePronunciationFeedback:', error);
    const formatted = formatClientGeminiError(
      error,
      'Unable to evaluate pronunciation right now. Please try again shortly.'
    );
    res.status(formatted.httpStatus).json({
      error: formatted.error,
    });
  }
}

