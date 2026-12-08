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
  singular?: string; // المفرد (Singular form if entry is plural)
  verb_form?: VerbFormConjugation | string;
  part_of_speech: string;
  definition_en: string;
  definition_ar: string;
  example_en: string;
  example_ar: string;
  synonyms_en?: string[];
  synonyms_ar?: string[];
  idioms?: IdiomEntry[];
  literal_translation?: string;
  natural_standard_arabic?: string;
  natural_egyptian_arabic?: string;
  linguistic_context?: string;
  usage_notes: string;
  source_notes?: string;
  review_status: ReviewStatus;
  is_ai_generated?: boolean;
  is_term_of_day?: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface TermRevision {
  id: number;
  term_id: string;
  previous_snapshot: TermEntry;
  reason: string;
  created_at: string;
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

export type ExplanationLevel = 'beginner' | 'intermediate' | 'advanced';

export interface DeepVocabularyItem {
  word: string;
  root?: string;
  wazn?: string;
  part_of_speech?: string;
  meaning: string;
  singular_plural?: string;
  contextual_meaning?: string;
}

export interface DeepReviewQuestion {
  question: string;
  question_ar?: string;
  answer: string;
  answer_ar?: string;
}

export interface DeepExplanation {
  original_text: string;
  level: ExplanationLevel;
  translation: {
    english: string;
    literal?: string;
    contextual?: string;
    idiomatic_notes?: string;
  };
  vocabulary: DeepVocabularyItem[];
  grammar_morphology: {
    irab?: string;
    sentence_structure?: string;
    morphology?: string;
  };
  semantics: {
    literal_vs_figurative?: string;
    nuances?: string;
    synonyms?: string[];
    antonyms?: string[];
  };
  rhetoric: {
    devices?: string;
    badee?: string;
    style_analysis?: string;
  };
  historical_background?: {
    period?: string;
    author_context?: string;
    allusions?: string;
  };
  contextual_interpretation: {
    main_argument?: string;
    relationship_to_passage?: string;
  };
  dialect_comparison?: {
    msa_vs_egyptian?: string;
  };
  review_questions?: DeepReviewQuestion[];
  glossary_candidate?: {
    word: string;
    english_meaning: string;
    root?: string;
    morphology?: string;
    grammar?: string;
    example_sentence?: string;
  };
}

export interface PersonalGlossaryEntry {
  id: string;
  arabic_word: string;
  english_meaning: string;
  root?: string;
  morphological_form?: string;
  grammatical_explanation?: string;
  semantic_explanation?: string;
  example_sentence?: string;
  source_book?: string;
  page_number?: number | string;
  personal_notes?: string;
  created_at: string;
}

export interface ReadingDocument {
  id: string;
  title: string;
  author?: string;
  era?: string;
  genre?: string;
  content: string;
  pages?: string[];
  totalPages?: number;
  fileName?: string;
  fileType?: 'txt' | 'pdf' | 'docx' | 'image' | 'sample';
}

export interface ReaderChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  selectedTextSnippet?: string;
  timestamp: string;
}

export interface PronunciationFeedback {
  accuracyScore: number;
  assessmentLabel: 'Accurate' | 'Close' | 'Needs Practice';
  pronunciationIssue?: string;
  feedbackEn: string;
  syllableBreakdown: string;
  articulationTips: string[];
  correctedArabic: string;
  correctedTransliteration: string;
}
