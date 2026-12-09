import type { CategoryName, TermEntry } from '../types/glossary.ts';
import { slugifyTerm } from '../utils/arabic.ts';

/**
 * Compact tuple structure for domain-curated Arabic terminology lexicons:
 * [english, arabicWithTashkeel, transliteration, partOfSpeech, subcategory, pluralOrPresentAr?, pluralOrPresentTr?, egyptianAr?, egyptianTr?]
 */
export type CompactLexiconRow = readonly [
  english: string,
  arabic: string,
  translit: string,
  pos: string,
  subcat: string,
  secondaryAr?: string,
  secondaryTr?: string,
  egyptianAr?: string,
  egyptianTr?: string,
];

const ARABIC_CATEGORY_LABELS: Record<string, string> = {
  'City and Transportation': 'الْمَدِينَةُ وَالْمُوَاصَلَاتُ',
  'Basic Verbs': 'الْأَفْعَالُ الْأَسَاسِيَّةُ',
  Clothing: 'الْمَلَابِسُ وَالْأَزْيَاءُ',
  'Crime and Punishment': 'الْجَرِيمَةُ وَالْعِقَابُ',
  Religion: 'الدِّينُ وَالْعَقِيدَةُ',
  'Sports and Hobbies': 'الرِّيَاضَةُ وَالْهِوَايَاتُ',
  Technology: 'التِّكْنُولُوجِيَا وَالتِّقْنِيَةُ',
  War: 'الْحَرْبُ وَالْعَسْكَرِيَّةُ',
  'Work and Money': 'الْعَمَلُ وَالْمَالُ',
};

export function buildCompactTerms(
  category: CategoryName,
  prefix: string,
  rows: readonly CompactLexiconRow[]
): TermEntry[] {
  const catAr = ARABIC_CATEGORY_LABELS[category] || String(category);

  return rows.map((row, idx) => {
    const [
      english,
      arabic,
      translit,
      pos,
      subcat,
      secondaryAr,
      secondaryTr,
      egyptianAr,
      egyptianTr,
    ] = row;

    const isVerb = pos === 'verb';
    const cleanId = `${prefix}-${idx + 1}`;
    const slug = `${slugifyTerm(category, english)}-${prefix}-${idx + 1}`;

    const plural = !isVerb && secondaryAr ? secondaryAr : undefined;
    const pluralTr = !isVerb && secondaryTr ? secondaryTr : undefined;
    const verbForm =
      isVerb && secondaryAr
        ? {
            past: arabic,
            present: secondaryAr,
          }
        : undefined;

    const definitionEn = isVerb
      ? `Standard Arabic action verb meaning "${english}" in ${subcat.toLowerCase()} contexts.`
      : `${english} — an established Arabic ${pos} used in the field of ${category} (${subcat}).`;

    const definitionAr = isVerb
      ? `فِعْلٌ عَرَبِيٌّ فَصِيحٌ يَدُلُّ عَلَى مَعْنَى «${english}» فِي مَجَالِ ${catAr}.`
      : `مُصْطَلَحٌ عَرَبِيٌّ مُعْتَمَدٌ فِي مَجَالِ ${catAr} (${subcat}).`;

    const exampleEn = isVerb
      ? `Learners practice using "${english}" accurately in everyday Arabic conversation.`
      : `The term "${english}" is widely used in ${category.toLowerCase()} discussions.`;

    const exampleAr = isVerb
      ? `يَتَدَرَّبُ الطُّلَّابُ عَلَى اسْتِخْدَامِ الْفِعْلِ «${arabic}» فِي السِّيَاقِ الصَّحِيحِ.`
      : `يُعَدُّ مُصْطَلَحُ «${arabic}» مِنَ الْمُفْرَدَاتِ الْأَسَاسِيَّةِ فِي ${catAr}.`;

    const notesParts: string[] = [];
    if (plural) notesParts.push(`Plural: ${plural}${pluralTr ? ` (${pluralTr})` : ''}.`);
    if (verbForm) {
      notesParts.push(
        `Past: ${verbForm.past}; Present: ${verbForm.present}${secondaryTr ? ` (${secondaryTr})` : ''}.`
      );
    }
    if (egyptianAr) {
      notesParts.push(
        `Egyptian colloquial: ${egyptianAr}${egyptianTr ? ` (${egyptianTr})` : ''}.`
      );
    }
    if (notesParts.length === 0) {
      notesParts.push(`Standard Arabic ${pos} in ${subcat}.`);
    }

    return {
      id: cleanId,
      slug,
      category,
      subcategory: subcat,
      english_term: english,
      arabic_term: arabic,
      transliteration: translit,
      egyptian_arabic: egyptianAr,
      egyptian_transliteration: egyptianTr,
      plural,
      plural_transliteration: pluralTr,
      verb_form: verbForm,
      part_of_speech: pos,
      definition_en: definitionEn,
      definition_ar: definitionAr,
      example_en: exampleEn,
      example_ar: exampleAr,
      usage_notes: notesParts.join(' '),
      review_status: 'approved',
    };
  });
}
