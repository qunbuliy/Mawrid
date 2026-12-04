export type CategoryName =
  | 'Football'
  | 'Journalism'
  | 'Education'
  | 'Law'
  | 'Health'
  | 'Technology';

export type InterfaceLang = 'en' | 'ar' | 'fr' | 'es';

export interface IdiomEntry {
  en: string;
  ar: string;
  transliteration?: string;
}

export interface TermEntry {
  id: string;
  slug: string;
  english_term: string;
  arabic_term: string;
  transliteration: string;
  part_of_speech: string;
  category: CategoryName;
  definition_en: string;
  definition_ar: string;
  example_en: string;
  example_ar: string;
  synonyms_en?: string[];
  synonyms_ar?: string[];
  idioms?: IdiomEntry[];
  usage_notes: string;
  review_status: 'approved' | 'needs_review';
  is_ai_generated?: boolean;
  is_term_of_day?: boolean;
}

export interface CategoryMeta {
  name: CategoryName;
  name_ar: string;
  name_fr: string;
  name_es: string;
  description: Record<InterfaceLang, string>;
}

export interface TutorMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  fromGlossary?: boolean;
  referencedTerms?: string[];
}
