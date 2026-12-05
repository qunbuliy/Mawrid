export type CategoryName =
  | 'City and Transportation'
  | 'Basic Verbs'
  | 'Clothing'
  | 'Crime and Punishment'
  | 'Religion'
  | 'Sports and Hobbies'
  | 'Technology'
  | 'War'
  | 'Work and Money';

export type LegacyCategoryName =
  | 'Football'
  | 'Journalism'
  | 'Education'
  | 'Law'
  | 'Health';

export type AnyCategoryName = CategoryName | LegacyCategoryName;

export type InterfaceLang = 'en' | 'ar' | 'fr' | 'es';

export type ReviewStatus = 'approved' | 'needs_review' | 'flagged';

export interface IdiomEntry {
  en: string;
  ar: string;
  transliteration?: string;
}

export interface VerbFormConjugation {
  past?: string; // الماضي (e.g., كَتَبَ)
  present?: string; // المضارع (e.g., يَكْتُبُ)
  masdar?: string; // المصدر (e.g., كِتَابَة)
  form_number?: string; // Form I, II, III, IV, V, VI, VII, VIII, IX, X
}

export interface TermEntry {
  id: string;
  slug: string;
  category: CategoryName;
  subcategory: string;
  english_term: string;
  english_meanings?: string[];
  arabic_term: string; // Standard Arabic (Fusha) with full tashkeel
  transliteration: string; // ALA-LC / phonetic transliteration
  egyptian_arabic?: string; // Egyptian colloquial (العامية المصرية)
  egyptian_transliteration?: string;
  plural?: string; // الجمع (Plural form in Arabic)
  plural_transliteration?: string;
  verb_form?: VerbFormConjugation | string;
  part_of_speech: string;
  definition_en: string;
  definition_ar: string;
  example_en: string;
  example_ar: string;
  synonyms_en?: string[];
  synonyms_ar?: string[];
  idioms?: IdiomEntry[];
  usage_notes: string;
  source_notes?: string;
  review_status: ReviewStatus;
  is_ai_generated?: boolean;
  is_term_of_day?: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface CategoryMeta {
  name: CategoryName;
  name_ar: string;
  name_fr: string;
  name_es: string;
  icon: string;
  subcategories: string[];
  description: Record<InterfaceLang, string>;
}

export interface TutorMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  fromGlossary?: boolean;
  referencedTerms?: string[];
}

export interface ImportPreviewItem {
  term: Partial<TermEntry>;
  isDuplicate: boolean;
  existingId?: string;
  matchReason?: string;
  needsReview: boolean;
  validationErrors?: string[];
}

export interface ImportReport {
  totalProcessed: number;
  importedCount: number;
  duplicatesCount: number;
  flaggedCount: number;
  skippedCount: number;
}
