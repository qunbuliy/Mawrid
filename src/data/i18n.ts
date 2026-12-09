import { InterfaceLang } from '../types/glossary.ts';

export interface UIStrings {
  dir: 'ltr' | 'rtl';
  brand: string;
  brandSub: string;
  navBrowse: string;
  navDisciplines: string;
  navStudyList: string;
  navTutor: string;
  navAdmin: string;
  heroKicker: string;
  heroTitle: string;
  heroSubtitle: string;
  searchPlaceholder: string;
  searchBtn: string;
  allCategories: string;
  allSubcategories: string;
  subcategoryFilter: string;
  clear: string;
  generateAiCta: string;
  generatingAi: string;
  noResultsTitle: string;
  noResultsDesc: string;
  noExactMatchMsg: string;
  exactMatchesHeading: string;
  relatedTermsHeading: string;
  suggestedTermsHeading: string;
  languageFilterLabel: string;
  langAll: string;
  langEnglish: string;
  langArabic: string;
  langFrench: string;
  langSpanish: string;
  langEgyptian: string;
  scopeFilterAll: string;
  scopeFilterSpecialized: string;
  categoriesHeading: string;
  popularTermsHeading: string;
  viewAllDisciplines: string;
  backToDisciplines: string;
  backToSearch: string;
  whyMawridTitle: string;
  whyMawridPoint1Title: string;
  whyMawridPoint1Desc: string;
  whyMawridPoint2Title: string;
  whyMawridPoint2Desc: string;
  whyMawridPoint3Title: string;
  whyMawridPoint3Desc: string;
  totdLabel: string;
  glossaryHeading: string;
  showingCount: string;
  filterAll: string;
  filterHasEgyptian: string;
  filterHasPlural: string;
  filterHasVerb: string;
  filterNeedsReview: string;
  studyListHeading: string;
  studyListSubtitle: string;
  studyListEmpty: string;
  saveTerm: string;
  savedTerm: string;
  removeTerm: string;
  listenTerm: string;
  listenExample: string;
  listenEgyptian: string;
  listenPlural: string;
  stopAudio: string;
  defEn: string;
  defAr: string;
  detailedExplanationLabel: string;
  multilingualEquivalentsLabel: string;
  sourceReferenceLabel: string;
  verifiedAtLabel: string;
  disciplineLabel: string;
  termIdLabel: string;
  exampleLabel: string;
  synonymsLabel: string;
  idiomsLabel: string;
  usageNotesLabel: string;
  sourceNotesLabel: string;
  inspectDetails: string;
  close: string;
  approved: string;
  needsReview: string;
  flagged: string;
  aiGenerated: string;
  egyptianArabicLabel: string;
  pluralLabel: string;
  verbConjugationLabel: string;
  verbPast: string;
  verbPresent: string;
  verbMasdar: string;
  verbFormNumber: string;
  shareWhatsApp: string;
  shareWhatsAppStudy: string;
  tutorTitle: string;
  tutorSubtitle: string;
  tutorPlaceholder: string;
  tutorSend: string;
  tutorWelcome: string;
  tutorQuick1: string;
  tutorQuick2: string;
  tutorQuick3: string;
  tutorFromGlossary: string;
  tutorGeneralGuidance: string;
  recentHeading: string;
  clearHistory: string;
  footerTagline: string;
  footerDesignedBy: string;
  footerEmail: string;
  footerPhone: string;
  termsUnit: string;
  toastSaved: string;
  toastRemoved: string;
  toastGenerated: string;
  noArabicVoice: string;
  adminTitle: string;
  adminSubtitle: string;
  adminPasscodePrompt: string;
  adminPasscodePlaceholder: string;
  adminLoginBtn: string;
  adminLogoutBtn: string;
  adminTabStats: string;
  adminTabImport: string;
  adminTabManage: string;
  adminTabCategories: string;
  adminTabExport: string;
  adminTotalTerms: string;
  adminFlaggedCount: string;
  adminNeedsReviewCount: string;
  adminApprovedCount: string;
  adminImportHeader: string;
  adminImportDesc: string;
  adminImportPasteLabel: string;
  adminImportFileLabel: string;
  adminImportTargetCat: string;
  adminImportPreviewBtn: string;
  adminImportSubmitBtn: string;
  adminDuplicatesFound: string;
  adminExportCsvBtn: string;
  adminExportJsonBtn: string;
  adminBulkApproveBtn: string;
  navReader: string;
  navPersonalGlossary: string;
  readerTitle: string;
  readerSubtitle: string;
  readerUploadCta: string;
  readerSelectTextHint: string;
  askAiTutor: string;
  deepExplanation: string;
  levelBeginner: string;
  levelIntermediate: string;
  levelAdvanced: string;
  saveToPersonalGlossary: string;
  savedToPersonalGlossary: string;
}

export const UI_STRINGS: Record<InterfaceLang, UIStrings> = {
  en: {
    dir: 'ltr',
    brand: 'Mawrid',
    brandSub: 'مَوْرِد',
    navBrowse: 'Search & Browse',
    navDisciplines: 'Disciplines',
    navStudyList: 'Study List',
    navTutor: 'AI Tutor',
    navAdmin: 'Admin',
    heroKicker: 'Multilingual Terminology Reference Platform',
    heroTitle: 'Understanding the Language of Every Field.',
    heroSubtitle:
      'Mawrid is a multilingual terminology reference platform that helps students, researchers and professionals discover, understand and explore specialised terms across different fields of knowledge.',
    searchPlaceholder: 'Search terms in English, Arabic, French, Spanish, or transliteration...',
    searchBtn: 'Search',
    allCategories: 'All Subject Areas',
    allSubcategories: 'All Subcategories',
    subcategoryFilter: 'Subcategory',
    clear: 'Clear',
    generateAiCta: 'Generate with AI',
    generatingAi: 'Generating entry...',
    noResultsTitle: 'No matching terminology found',
    noResultsDesc:
      'You may adjust your subject area or language filter, or generate a new verified scholarly entry.',
    noExactMatchMsg:
      'No exact terminology match was found. You may explore related terms or try another search.',
    exactMatchesHeading: 'Exact Terminology Matches',
    relatedTermsHeading: 'Related Terms',
    suggestedTermsHeading: 'Suggested Terminology',
    languageFilterLabel: 'Language Scope',
    langAll: 'All Languages',
    langEnglish: 'English',
    langArabic: 'Arabic (الفصحى)',
    langFrench: 'French',
    langSpanish: 'Spanish',
    langEgyptian: 'Egyptian Arabic',
    scopeFilterAll: 'All Platform Entries',
    scopeFilterSpecialized: 'Specialised Terminology Only',
    categoriesHeading: 'Specialised Academic & Professional Disciplines',
    popularTermsHeading: 'Popular Specialised Terminology',
    viewAllDisciplines: 'View all disciplines',
    backToDisciplines: 'All Disciplines',
    backToSearch: 'Search & Browse',
    whyMawridTitle: 'Built for Precision Across Disciplines',
    whyMawridPoint1Title: 'Subject-Classified Terminology',
    whyMawridPoint1Desc:
      'Distinguishes technical concepts across law, medicine, AI, economics, engineering, and social sciences from ordinary everyday words.',
    whyMawridPoint2Title: 'Multilingual & Contextual Accuracy',
    whyMawridPoint2Desc:
      'Pairs Modern Standard Arabic equivalents with English, French, Spanish, definitions, usage examples, and verification records.',
    whyMawridPoint3Title: 'Exact vs. Related Separation',
    whyMawridPoint3Desc:
      'Transparent search ranking never mislabels compound or partial matches as exact translations.',
    totdLabel: 'Featured Word of the Day',
    glossaryHeading: 'Terminology Search & Directory',
    showingCount: 'entries',
    filterAll: 'All Entries',
    filterHasEgyptian: 'Egyptian Arabic',
    filterHasPlural: 'Plurals (جموع)',
    filterHasVerb: 'Verb Forms (أوزان)',
    filterNeedsReview: 'Needs Review',
    studyListHeading: 'Personal Study List',
    studyListSubtitle: 'Saved terminology persisted locally in your browser for focused review.',
    studyListEmpty:
      'Your study list is empty. Click the bookmark button on any term card to save it here.',
    saveTerm: 'Save',
    savedTerm: 'Saved',
    removeTerm: 'Remove',
    listenTerm: 'Standard Arabic',
    listenExample: 'Pronounce example',
    listenEgyptian: 'Egyptian Dialect',
    listenPlural: 'Pronounce plural',
    stopAudio: 'Stop',
    defEn: 'English Definition',
    defAr: 'Arabic Definition',
    detailedExplanationLabel: 'Detailed Explanation & Context',
    multilingualEquivalentsLabel: 'Multilingual Equivalents',
    sourceReferenceLabel: 'Source / Reference',
    verifiedAtLabel: 'Date of Verification',
    disciplineLabel: 'Academic Discipline',
    termIdLabel: 'Reference ID',
    exampleLabel: 'Example of Usage',
    synonymsLabel: 'Related & Synonymous Terms',
    idiomsLabel: 'Established Expressions',
    usageNotesLabel: 'Domain & Dialect Usage Notes',
    sourceNotesLabel: 'Editorial Notes',
    inspectDetails: 'Inspect entry',
    close: 'Close',
    approved: 'Verified',
    needsReview: 'Pending Review',
    flagged: 'Flagged for Review',
    aiGenerated: 'AI-assisted',
    egyptianArabicLabel: 'Egyptian Arabic (العامية المصرية)',
    pluralLabel: 'Plural (الجمع)',
    verbConjugationLabel: 'Verb Conjugation & Form (تصريف ووزن الفعل)',
    verbPast: 'Past (الماضي)',
    verbPresent: 'Present (المضارع)',
    verbMasdar: 'Verbal Noun (المصدر)',
    verbFormNumber: 'Verb Form (الوزن)',
    shareWhatsApp: 'Share on WhatsApp',
    shareWhatsAppStudy: 'Share Study List via WhatsApp',
    tutorTitle: 'Terminology Study Tutor',
    tutorSubtitle: 'Ask about domain distinctions, grammar, roots, or multilingual usage.',
    tutorPlaceholder: 'Ask about a specialised term, discipline usage, or dialect distinction...',
    tutorSend: 'Send',
    tutorWelcome:
      'Marhaban! Ask me about specialised terminology in the reference database, Arabic roots and patterns, or contextual distinctions across disciplines.',
    tutorQuick1: 'Difference between MSA and Egyptian for "subway"?',
    tutorQuick2: 'Explain the verb forms (الماضي والمضارع) for استكشف.',
    tutorQuick3: 'Explain the legal distinction of الإجراءات القانونية الواجبة.',
    tutorFromGlossary: 'Grounded in Mawrid database',
    tutorGeneralGuidance: 'General linguistic guidance',
    recentHeading: 'Recently Viewed',
    clearHistory: 'Clear history',
    footerTagline:
      'Multilingual terminology reference platform for students, researchers, translators, and professionals.',
    footerDesignedBy: 'Designed by:',
    footerEmail: 'Email:',
    footerPhone: 'Phone / WhatsApp:',
    termsUnit: 'terms',
    toastSaved: 'Saved to Study List',
    toastRemoved: 'Removed from Study List',
    toastGenerated: 'New term generated and saved to database',
    noArabicVoice:
      'No Arabic text-to-speech voice is installed in this browser. Install an Arabic system voice (ar-SA or ar-EG) to enable audio.',
    adminTitle: 'Mawrid Admin Dashboard',
    adminSubtitle: 'Terminology curation, category management, bulk imports, auditing & exports.',
    adminPasscodePrompt:
      'Sign in with your administrator password to access terminology management tools',
    adminPasscodePlaceholder: 'Enter administrator password...',
    adminLoginBtn: 'Sign In',
    adminLogoutBtn: 'Sign Out',
    adminTabStats: 'Database Overview',
    adminTabImport: 'Import Terminology',
    adminTabManage: 'Review & Edit Terms',
    adminTabCategories: 'Disciplines & Categories',
    adminTabExport: 'Export Database',
    adminTotalTerms: 'Total Records in SQLite',
    adminFlaggedCount: 'Flagged Entries',
    adminNeedsReviewCount: 'Pending Review',
    adminApprovedCount: 'Verified Entries',
    adminImportHeader: 'Import Terminology (CSV / TSV / JSON / Raw Paste)',
    adminImportDesc:
      'Paste terminology entries or upload a file. The system will detect duplicates and flag incomplete records automatically.',
    adminImportPasteLabel: 'Paste CSV, TSV, or JSON data',
    adminImportFileLabel: 'Or choose a file (.csv, .tsv, .json)',
    adminImportTargetCat: 'Target Discipline / Category',
    adminImportPreviewBtn: 'Audit & Preview Duplicates',
    adminImportSubmitBtn: 'Import to Database',
    adminDuplicatesFound: 'Duplicates detected (skipped or merged)',
    adminExportCsvBtn: 'Download Database as CSV',
    adminExportJsonBtn: 'Download Database as JSON',
    adminBulkApproveBtn: 'Approve All Pending Entries',
    navReader: 'Reading Tutor',
    navPersonalGlossary: 'Personal Glossary',
    readerTitle: 'AI Arabic Reading Companion & Deep Tutor',
    readerSubtitle:
      'Upload books, PDFs, images, or select classical Arabic texts to study with clear English guidance, deep grammar, and pronunciation coaching.',
    readerUploadCta: 'Upload Document / Book',
    readerSelectTextHint: 'Highlight any Arabic word, verse, or sentence to ask the AI Tutor',
    askAiTutor: 'Ask AI Tutor',
    deepExplanation: 'Deep Explanation',
    levelBeginner: 'Beginner',
    levelIntermediate: 'Intermediate',
    levelAdvanced: 'Advanced / Academic',
    saveToPersonalGlossary: 'Save to Personal Glossary',
    savedToPersonalGlossary: 'Saved to Personal Glossary',
  },
  ar: {
    dir: 'rtl',
    brand: 'مَوْرِد',
    brandSub: 'Mawrid',
    navBrowse: 'البحث والتصفح',
    navDisciplines: 'التخصصات',
    navStudyList: 'قائمة المذاكرة',
    navTutor: 'المساعد الذكي',
    navAdmin: 'لوحة الإدارة',
    heroKicker: 'منصة مرجعية متعددة اللغات للمصطلحات التخصصية',
    heroTitle: 'فهمُ لغةِ كلِّ مجالٍ معرفي.',
    heroSubtitle:
      'مَوْرِد منصة مرجعية للمصطلحات متعددة اللغات تساعد الطلاب والباحثين والمترجمين والمهنيين على اكتشاف المصطلحات التخصصية وفهمها بدقة عبر مختلف مجالات المعرفة.',
    searchPlaceholder: 'ابحث عن مصطلح بالعربية أو الإنجليزية أو الفرنسية أو الإسبانية...',
    searchBtn: 'بحث',
    allCategories: 'كل المجالات التخصصية',
    allSubcategories: 'كل الأقسام الفرعية',
    subcategoryFilter: 'القسم الفرعي',
    clear: 'مسح',
    generateAiCta: 'توليد بالذكاء الاصطناعي',
    generatingAi: 'جارٍ توليد المصطلح...',
    noResultsTitle: 'لم يُعثر على مصطلح مطابق',
    noResultsDesc: 'يمكنك تعديل التخصص أو اللغة أو توليد مدخل مصطلحي جديد.',
    noExactMatchMsg:
      'لم يُعثر على مطابقة مصطلحية دقيقة. يمكنك استعراض المصطلحات ذات الصلة أو تجربة بحث آخر.',
    exactMatchesHeading: 'المطابقات الدقيقة',
    relatedTermsHeading: 'مصطلحات ذات صلة',
    suggestedTermsHeading: 'مصطلحات مقترحة',
    languageFilterLabel: 'نطاق اللغة',
    langAll: 'جميع اللغات',
    langEnglish: 'الإنجليزية',
    langArabic: 'العربية الفصحى',
    langFrench: 'الفرنسية',
    langSpanish: 'الإسبانية',
    langEgyptian: 'العامية المصرية',
    scopeFilterAll: 'جميع مدخلات المنصة',
    scopeFilterSpecialized: 'المصطلحات التخصصية فقط',
    categoriesHeading: 'المجالات العلمية والتخصصية',
    popularTermsHeading: 'مصطلحات تخصصية مختارة',
    viewAllDisciplines: 'عرض جميع التخصصات',
    backToDisciplines: 'كل التخصصات',
    backToSearch: 'البحث والتصفح',
    whyMawridTitle: 'منصة مصممة للدقة المصطلحية',
    whyMawridPoint1Title: 'تصنيف علمي ومهني دقيق',
    whyMawridPoint1Desc:
      'يفصل بين المصطلحات التخصصية في القانون والطب والذكاء الاصطناعي والهندسة والعلوم الاجتماعية وبين المفردات العامة.',
    whyMawridPoint2Title: 'مقابلات متعددة اللغات وسياق موثق',
    whyMawridPoint2Desc:
      'يجمع بين المصطلح العربي الفصيح ومقابلاته الإنجليزية والفرنسية والإسبانية مع التعريف والشرح والمصدر وتاريخ التوثيق.',
    whyMawridPoint3Title: 'فصل صريح بين المطابقة والصلة',
    whyMawridPoint3Desc:
      'محرك بحث لا يقدم المصطلحات المركبة أو القريبة على أنها ترجمة دقيقة للمصطلح المطلوب.',
    totdLabel: 'مصطلح اليوم المختار',
    glossaryHeading: 'البحث والدليل المصطلحي',
    showingCount: 'مصطلح',
    filterAll: 'جميع المدخلات',
    filterHasEgyptian: 'يحتوي عامية مصرية',
    filterHasPlural: 'يحتوي جمعًا',
    filterHasVerb: 'أوزان وتصريف أفعال',
    filterNeedsReview: 'بحاجة إلى مراجعة',
    studyListHeading: 'قائمة المذاكرة الشخصية',
    studyListSubtitle: 'المصطلحات المحفوظة محليًا في متصفحك للمراجعة المركزة.',
    studyListEmpty: 'قائمة المذاكرة فارغة حاليًا. اضغط على زر الحفظ في أي بطاقة لإضافتها هنا.',
    saveTerm: 'حفظ',
    savedTerm: 'محفوظ',
    removeTerm: 'إزالة',
    listenTerm: 'العربية الفصحى',
    listenExample: 'نطق المثال',
    listenEgyptian: 'العامية المصرية',
    listenPlural: 'نطق الجمع',
    stopAudio: 'إيقاف',
    defEn: 'التعريف بالإنجليزية',
    defAr: 'التعريف بالعربية',
    detailedExplanationLabel: 'الشرح التفصيلي والسياق العلمي',
    multilingualEquivalentsLabel: 'المقابلات بلغات أخرى',
    sourceReferenceLabel: 'المصدر أو المرجع',
    verifiedAtLabel: 'تاريخ التحقق والتوثيق',
    disciplineLabel: 'المجال المعرفي',
    termIdLabel: 'المعرّف المرجعي',
    exampleLabel: 'مثال الاستعمال',
    synonymsLabel: 'مرادفات ومصطلحات مقترنة',
    idiomsLabel: 'تعبيرات اصطلاحية',
    usageNotesLabel: 'ملاحظات الاستعمال والتخصيص',
    sourceNotesLabel: 'ملاحظات التحرير',
    inspectDetails: 'عرض البطاقة الكاملة',
    close: 'إغلاق',
    approved: 'موثّق ومعتمد',
    needsReview: 'قيد المراجعة',
    flagged: 'مؤشر للمراجعة',
    aiGenerated: 'مدعوم بالذكاء الاصطناعي',
    egyptianArabicLabel: 'العامية المصرية',
    pluralLabel: 'الجمع',
    verbConjugationLabel: 'تصريف ووزن الفعل',
    verbPast: 'الماضي',
    verbPresent: 'المضارع',
    verbMasdar: 'المصدر',
    verbFormNumber: 'الوزن الصرفي',
    shareWhatsApp: 'مشاركة عبر واتساب',
    shareWhatsAppStudy: 'مشاركة قائمة المذاكرة عبر واتساب',
    tutorTitle: 'المساعد المصطلحي الذكي',
    tutorSubtitle: 'اسأل عن الفروق التخصصية أو النحو أو الأوزان أو المقابلات اللغوية.',
    tutorPlaceholder: 'اسأل عن مصطلح تخصصي أو سياق استعماله...',
    tutorSend: 'إرسال',
    tutorWelcome:
      'مرحبًا بك! اسألني عن أي مصطلح في قاعدة البيانات المرجعية، أو جذوره وأوزانه، أو استعمالاته في المجالات العلمية المختلفة.',
    tutorQuick1: 'ما الفرق بين الفصحى والمصرية في كلمة "مترو الأنفاق"؟',
    tutorQuick2: 'اشرح تصريف فعل "استكشف" مع ماضيه ومضارعه ومصدره.',
    tutorQuick3: 'اشرح التركيب النحوي لعبارة "الْإِجْرَاءَاتُ الْقَانُونِيَّةُ الْوَاجِبَةُ".',
    tutorFromGlossary: 'مستند إلى قاعدة بيانات مورد',
    tutorGeneralGuidance: 'إرشاد لغوي عام',
    recentHeading: 'شوهدت مؤخرًا',
    clearHistory: 'مسح السجل',
    footerTagline: 'منصة مرجعية متعددة اللغات للمصطلحات العلمية والمهنية.',
    footerDesignedBy: 'تصميم:',
    footerEmail: 'البريد الإلكتروني:',
    footerPhone: 'الهاتف / واتساب:',
    termsUnit: 'مصطلح',
    toastSaved: 'تم الحفظ في قائمة المذاكرة',
    toastRemoved: 'تمت الإزالة من قائمة المذاكرة',
    toastGenerated: 'تم توليد المصطلح وحفظه في قاعدة البيانات',
    noArabicVoice:
      'لا يتوفر صوت عربي لتحويل النص إلى كلام في هذا المتصفح. ثبّت حزمة صوت عربي (ar-SA / ar-EG) لتفعيل الاستماع.',
    adminTitle: 'لوحة إدارة مورد',
    adminSubtitle: 'إدارة المصطلحات، التصنيفات العلمية، الاستيراد الجماعي والتدقيق.',
    adminPasscodePrompt: 'أدخل كلمة مرور المسؤول للدخول إلى أدوات الإدارة',
    adminPasscodePlaceholder: 'أدخل كلمة مرور المسؤول...',
    adminLoginBtn: 'تسجيل الدخول',
    adminLogoutBtn: 'تسجيل الخروج',
    adminTabStats: 'نظرة عامة',
    adminTabImport: 'استيراد المصطلحات',
    adminTabManage: 'مراجعة وتحرير المصطلحات',
    adminTabCategories: 'إدارة التخصصات والفئات',
    adminTabExport: 'تصدير البيانات',
    adminTotalTerms: 'إجمالي السجلات في SQLite',
    adminFlaggedCount: 'مدخلات مؤشرة للمراجعة',
    adminNeedsReviewCount: 'مدخلات قيد المراجعة',
    adminApprovedCount: 'مدخلات موثّقة',
    adminImportHeader: 'استيراد المصطلحات (CSV / TSV / JSON / لصق مباشر)',
    adminImportDesc:
      'الصق المصطلحات أو ارفع ملفًا. سيكتشف النظام التكرارات ويفرز المدخلات غير المكتملة تلقائيًا.',
    adminImportPasteLabel: 'لصق بيانات CSV أو TSV أو JSON',
    adminImportFileLabel: 'أو اختر ملفًا من جهازك (.csv, .tsv, .json)',
    adminImportTargetCat: 'التخصص المستهدف',
    adminImportPreviewBtn: 'فحص واكتشاف التكرارات',
    adminImportSubmitBtn: 'بدء الاستيراد إلى قاعدة البيانات',
    adminDuplicatesFound: 'تكرارات مكتشفة (تم تخطيها أو دمجها)',
    adminExportCsvBtn: 'تحميل قاعدة البيانات كملف CSV',
    adminExportJsonBtn: 'تحميل قاعدة البيانات كملف JSON',
    adminBulkApproveBtn: 'اعتماد جميع المدخلات المعلقة',
    navReader: 'المعلم القرائي',
    navPersonalGlossary: 'معجمي الشخصي',
    readerTitle: 'المعلم القرائي الذكي للنصوص العربية التراثية والحديثة',
    readerSubtitle:
      'ارفع كتبك ومستنداتك وصورك أو اختر من عيون الأدب العربي لدراستها بإعراب كامل وتحليل دلالي وبلاغي وتاريخي دقيق.',
    readerUploadCta: 'رفع مستند أو كتاب',
    readerSelectTextHint: 'ظلل أي كلمة أو بيت شعر أو فقرة بالماوس لسؤال المعلم الذكي',
    askAiTutor: 'اسأل المعلم الذكي',
    deepExplanation: 'شرح مفصل متعدد الأبعاد',
    levelBeginner: 'مبتدئ',
    levelIntermediate: 'متوسط',
    levelAdvanced: 'متقدم / أكاديمي',
    saveToPersonalGlossary: 'حفظ في معجمي الشخصي',
    savedToPersonalGlossary: 'تم الحفظ في المعجم الشخصي',
  },
  fr: {
    dir: 'ltr',
    brand: 'Mawrid',
    brandSub: 'مَوْرِد',
    navBrowse: 'Rechercher',
    navDisciplines: 'Disciplines',
    navStudyList: 'Liste d’étude',
    navTutor: 'Tuteur IA',
    navAdmin: 'Admin',
    heroKicker: 'Plateforme de référence terminologique multilingue',
    heroTitle: 'Comprendre le langage de chaque discipline.',
    heroSubtitle:
      'Mawrid est une plateforme de référence terminologique multilingue qui aide les étudiants, chercheurs et professionnels à découvrir et explorer les termes spécialisés à travers différents domaines du savoir.',
    searchPlaceholder: 'Rechercher en anglais, arabe, français, espagnol ou translittération...',
    searchBtn: 'Rechercher',
    allCategories: 'Tous les domaines',
    allSubcategories: 'Toutes les sous-catégories',
    subcategoryFilter: 'Sous-catégorie',
    clear: 'Effacer',
    generateAiCta: 'Générer avec l’IA',
    generatingAi: 'Génération en cours...',
    noResultsTitle: 'Aucun terme correspondant',
    noResultsDesc: 'Modifiez vos filtres disciplinaires ou générez une nouvelle fiche vérifiée.',
    noExactMatchMsg:
      'Aucune correspondance terminologique exacte n’a été trouvée. Vous pouvez explorer les termes associés ou essayer une autre recherche.',
    exactMatchesHeading: 'Correspondances exactes',
    relatedTermsHeading: 'Termes associés',
    suggestedTermsHeading: 'Terminologie suggérée',
    languageFilterLabel: 'Langue de recherche',
    langAll: 'Toutes les langues',
    langEnglish: 'Anglais',
    langArabic: 'Arabe standard',
    langFrench: 'Français',
    langSpanish: 'Espagnol',
    langEgyptian: 'Arabe égyptien',
    scopeFilterAll: 'Toutes les entrées',
    scopeFilterSpecialized: 'Terminologie spécialisée uniquement',
    categoriesHeading: 'Disciplines académiques et professionnelles',
    popularTermsHeading: 'Terminologie spécialisée populaire',
    viewAllDisciplines: 'Toutes les disciplines',
    backToDisciplines: 'Toutes les disciplines',
    backToSearch: 'Rechercher et parcourir',
    whyMawridTitle: 'Conçu pour la précision terminologique',
    whyMawridPoint1Title: 'Classification par discipline',
    whyMawridPoint1Desc:
      'Distingue les concepts techniques en droit, médecine, IA, économie et ingénierie du lexique général.',
    whyMawridPoint2Title: 'Équivalents multilingues contextualisés',
    whyMawridPoint2Desc:
      'Associe arabe standard, anglais, français et espagnol avec définitions, exemples et sources vérifiées.',
    whyMawridPoint3Title: 'Séparation stricte exact / associé',
    whyMawridPoint3Desc:
      'La recherche ne présente jamais un terme composé ou partiel comme une traduction exacte.',
    totdLabel: 'Terme du jour',
    glossaryHeading: 'Recherche terminologique',
    showingCount: 'entrées',
    filterAll: 'Toutes les entrées',
    filterHasEgyptian: 'Arabe égyptien',
    filterHasPlural: 'Pluriels (جموع)',
    filterHasVerb: 'Formes verbales (أوزان)',
    filterNeedsReview: 'À réviser',
    studyListHeading: 'Liste d’étude personnelle',
    studyListSubtitle: 'Termes enregistrés localement dans votre navigateur pour révision.',
    studyListEmpty:
      'Votre liste d’étude est vide. Cliquez sur Enregistrer sur n’importe quelle fiche.',
    saveTerm: 'Enregistrer',
    savedTerm: 'Enregistré',
    removeTerm: 'Retirer',
    listenTerm: 'Arabe standard',
    listenExample: 'Écouter l’exemple',
    listenEgyptian: 'Dialecte égyptien',
    listenPlural: 'Écouter le pluriel',
    stopAudio: 'Arrêter',
    defEn: 'Définition anglaise',
    defAr: 'Définition arabe',
    detailedExplanationLabel: 'Explication détaillée et contexte',
    multilingualEquivalentsLabel: 'Équivalents multilingues',
    sourceReferenceLabel: 'Source / Référence',
    verifiedAtLabel: 'Date de vérification',
    disciplineLabel: 'Discipline académique',
    termIdLabel: 'Identifiant',
    exampleLabel: 'Exemple d’usage',
    synonymsLabel: 'Synonymes et termes liés',
    idiomsLabel: 'Expressions établies',
    usageNotesLabel: 'Notes d’usage et registres',
    sourceNotesLabel: 'Notes éditoriales',
    inspectDetails: 'Fiche complète',
    close: 'Fermer',
    approved: 'Vérifié',
    needsReview: 'À réviser',
    flagged: 'Signalé pour révision',
    aiGenerated: 'Assisté par IA',
    egyptianArabicLabel: 'Arabe égyptien (العامية المصرية)',
    pluralLabel: 'Pluriel (الجمع)',
    verbConjugationLabel: 'Forme et conjugaison du verbe (تصريف ووزن الفعل)',
    verbPast: 'Passé (الماضي)',
    verbPresent: 'Présent (المضارع)',
    verbMasdar: 'Nom d’action (المصدر)',
    verbFormNumber: 'Forme verbale (الوزن)',
    shareWhatsApp: 'Partager sur WhatsApp',
    shareWhatsAppStudy: 'Partager la liste via WhatsApp',
    tutorTitle: 'Tuteur terminologique IA',
    tutorSubtitle: 'Interrogez le tuteur sur les distinctions disciplinaires, la grammaire ou les racines.',
    tutorPlaceholder: 'Posez une question sur un terme spécialisé ou son contexte...',
    tutorSend: 'Envoyer',
    tutorWelcome:
      'Marhaban ! Interrogez-moi sur un terme spécialisé, les racines arabes ou les distinctions entre disciplines.',
    tutorQuick1: 'Différence entre arabe standard et égyptien pour « subway » ?',
    tutorQuick2: 'Expliquez les formes verbales de استكشف.',
    tutorQuick3: 'Expliquez la grammaire de الْإِجْرَاءَاتُ الْقَانُونِيَّةُ الْوَاجِبَةُ.',
    tutorFromGlossary: 'Issu de la base Mawrid',
    tutorGeneralGuidance: 'Réponse linguistique générale',
    recentHeading: 'Consultés récemment',
    clearHistory: 'Effacer l’historique',
    footerTagline: 'Plateforme de référence terminologique multilingue.',
    footerDesignedBy: 'Conçu par :',
    footerEmail: 'E-mail :',
    footerPhone: 'Téléphone / WhatsApp :',
    termsUnit: 'termes',
    toastSaved: 'Ajouté à la liste d’étude',
    toastRemoved: 'Retiré de la liste d’étude',
    toastGenerated: 'Nouveau terme généré et enregistré dans la base',
    noArabicVoice:
      'Aucune voix arabe n’est installée dans ce navigateur. Installez une voix système arabe (ar-SA / ar-EG).',
    adminTitle: 'Tableau de bord administrateur',
    adminSubtitle: 'Gestion des termes, disciplines, imports en masse et détection des doublons.',
    adminPasscodePrompt: 'Entrez le mot de passe administrateur pour accéder aux outils',
    adminPasscodePlaceholder: 'Entrez le mot de passe administrateur...',
    adminLoginBtn: 'Se connecter',
    adminLogoutBtn: 'Se déconnecter',
    adminTabStats: 'Statistiques',
    adminTabImport: 'Importer',
    adminTabManage: 'Révision & Gestion',
    adminTabCategories: 'Disciplines & Catégories',
    adminTabExport: 'Exporter',
    adminTotalTerms: 'Total des entrées dans SQLite',
    adminFlaggedCount: 'Entrées signalées',
    adminNeedsReviewCount: 'En attente de révision',
    adminApprovedCount: 'Entrées vérifiées',
    adminImportHeader: 'Import terminologique (CSV / TSV / JSON / Coller)',
    adminImportDesc:
      'Collez vos entrées ou téléversez un fichier. Les doublons seront automatiquement détectés.',
    adminImportPasteLabel: 'Coller des données CSV, TSV ou JSON',
    adminImportFileLabel: 'Ou choisir un fichier (.csv, .tsv, .json)',
    adminImportTargetCat: 'Discipline cible',
    adminImportPreviewBtn: 'Auditer & Détecter les doublons',
    adminImportSubmitBtn: 'Importer dans la base',
    adminDuplicatesFound: 'Doublons détectés',
    adminExportCsvBtn: 'Télécharger la base en CSV',
    adminExportJsonBtn: 'Télécharger la base en JSON',
    adminBulkApproveBtn: 'Approuver tous les termes en attente',
    navReader: 'Tuteur de lecture',
    navPersonalGlossary: 'Glossaire personnel',
    readerTitle: 'Compagnon de lecture arabe IA & Explications approfondies',
    readerSubtitle:
      'Téléversez des livres, PDF ou textes classiques pour une analyse grammaticale (iʿrāb), sémantique et rhétorique.',
    readerUploadCta: 'Téléverser un document',
    readerSelectTextHint: 'Surlignez un mot, vers ou paragraphe en arabe pour interroger le tuteur IA',
    askAiTutor: 'Interroger le tuteur IA',
    deepExplanation: 'Explication approfondie',
    levelBeginner: 'Débutant',
    levelIntermediate: 'Intermédiaire',
    levelAdvanced: 'Avancé / Universitaire',
    saveToPersonalGlossary: 'Enregistrer dans mon glossaire',
    savedToPersonalGlossary: 'Enregistré dans le glossaire personnel',
  },
  es: {
    dir: 'ltr',
    brand: 'Mawrid',
    brandSub: 'مَوْرِد',
    navBrowse: 'Buscar',
    navDisciplines: 'Disciplinas',
    navStudyList: 'Lista de estudio',
    navTutor: 'Tutor IA',
    navAdmin: 'Admin',
    heroKicker: 'Plataforma multilingüe de referencia terminológica',
    heroTitle: 'Comprender el lenguaje de cada disciplina.',
    heroSubtitle:
      'Mawrid es una plataforma multilingüe de referencia terminológica que ayuda a estudiantes, investigadores y profesionales a descubrir y explorar términos especializados en distintas áreas del saber.',
    searchPlaceholder: 'Buscar en inglés, árabe, francés, español o transliteración...',
    searchBtn: 'Buscar',
    allCategories: 'Todas las áreas temáticas',
    allSubcategories: 'Todas las subcategorías',
    subcategoryFilter: 'Subcategoría',
    clear: 'Limpiar',
    generateAiCta: 'Generar con IA',
    generatingAi: 'Generando entrada...',
    noResultsTitle: 'No se encontró terminología coincidente',
    noResultsDesc: 'Ajusta el filtro de disciplina o idioma, o genera una nueva ficha verificada.',
    noExactMatchMsg:
      'No se encontró una coincidencia terminológica exacta. Puedes explorar términos relacionados o intentar otra búsqueda.',
    exactMatchesHeading: 'Coincidencias exactas',
    relatedTermsHeading: 'Términos relacionados',
    suggestedTermsHeading: 'Terminología sugerida',
    languageFilterLabel: 'Idioma',
    langAll: 'Todos los idiomas',
    langEnglish: 'Inglés',
    langArabic: 'Árabe estándar',
    langFrench: 'Francés',
    langSpanish: 'Español',
    langEgyptian: 'Árabe egipcio',
    scopeFilterAll: 'Todas las entradas',
    scopeFilterSpecialized: 'Solo terminología especializada',
    categoriesHeading: 'Disciplinas académicas y profesionales',
    popularTermsHeading: 'Terminología especializada destacada',
    viewAllDisciplines: 'Ver todas las disciplinas',
    backToDisciplines: 'Todas las disciplinas',
    backToSearch: 'Buscar y explorar',
    whyMawridTitle: 'Diseñado para la precisión terminológica',
    whyMawridPoint1Title: 'Clasificación por disciplina',
    whyMawridPoint1Desc:
      'Separa los términos técnicos en derecho, medicina, IA, economía e ingeniería del vocabulario general.',
    whyMawridPoint2Title: 'Equivalencias multilingües contextualizadas',
    whyMawridPoint2Desc:
      'Combina árabe estándar, inglés, francés y español con definiciones, ejemplos y fuentes verificadas.',
    whyMawridPoint3Title: 'Separación estricta entre exacto y relacionado',
    whyMawridPoint3Desc:
      'El buscador nunca presenta un compuesto o coincidencia parcial como traducción exacta.',
    totdLabel: 'Término del día',
    glossaryHeading: 'Búsqueda terminológica',
    showingCount: 'entradas',
    filterAll: 'Todas las entradas',
    filterHasEgyptian: 'Árabe egipcio',
    filterHasPlural: 'Plurales (جموع)',
    filterHasVerb: 'Formas verbales (أوزان)',
    filterNeedsReview: 'Por revisar',
    studyListHeading: 'Lista personal de estudio',
    studyListSubtitle: 'Términos guardados localmente en tu navegador para repaso.',
    studyListEmpty:
      'Tu lista de estudio está vacía. Pulsa Guardar en cualquier tarjeta para añadirla.',
    saveTerm: 'Guardar',
    savedTerm: 'Guardado',
    removeTerm: 'Quitar',
    listenTerm: 'Árabe estándar',
    listenExample: 'Escuchar ejemplo',
    listenEgyptian: 'Dialecto egipcio',
    listenPlural: 'Escuchar plural',
    stopAudio: 'Detener',
    defEn: 'Definición en inglés',
    defAr: 'Definición en árabe',
    detailedExplanationLabel: 'Explicación detallada y contexto',
    multilingualEquivalentsLabel: 'Equivalentes multilingües',
    sourceReferenceLabel: 'Fuente / Referencia',
    verifiedAtLabel: 'Fecha de verificación',
    disciplineLabel: 'Disciplina académica',
    termIdLabel: 'ID de referencia',
    exampleLabel: 'Ejemplo de uso',
    synonymsLabel: 'Sinónimos y términos relacionados',
    idiomsLabel: 'Expresiones establecidas',
    usageNotesLabel: 'Notas de uso y registros',
    sourceNotesLabel: 'Notas editoriales',
    inspectDetails: 'Ficha completa',
    close: 'Cerrar',
    approved: 'Verificado',
    needsReview: 'Por revisar',
    flagged: 'Marcado para revisión',
    aiGenerated: 'Asistido por IA',
    egyptianArabicLabel: 'Árabe egipcio (العامية المصرية)',
    pluralLabel: 'Plural (الجمع)',
    verbConjugationLabel: 'Conjugación y forma verbal (تصريف ووزن الفعل)',
    verbPast: 'Pasado (الماضي)',
    verbPresent: 'Presente (المضارع)',
    verbMasdar: 'Sustantivo verbal (المصدر)',
    verbFormNumber: 'Forma verbal (الوزن)',
    shareWhatsApp: 'Compartir en WhatsApp',
    shareWhatsAppStudy: 'Compartir lista por WhatsApp',
    tutorTitle: 'Tutor terminológico IA',
    tutorSubtitle: 'Pregunta sobre distinciones disciplinares, gramática o raíces.',
    tutorPlaceholder: 'Pregunta sobre un término especializado o su contexto...',
    tutorSend: 'Enviar',
    tutorWelcome:
      '¡Marhaban! Pregúntame sobre cualquier término especializado, raíces árabes o diferencias entre disciplinas.',
    tutorQuick1: '¿Diferencia entre árabe estándar y egipcio para "subway"?',
    tutorQuick2: 'Explica las formas verbales de استكشف.',
    tutorQuick3: 'Explica la gramática de الْإِجْرَاءَاتُ الْقَانُونِيَّةُ الْوَاجِبَةُ.',
    tutorFromGlossary: 'Basado en Mawrid',
    tutorGeneralGuidance: 'Orientación lingüística general',
    recentHeading: 'Vistos recientemente',
    clearHistory: 'Borrar historial',
    footerTagline: 'Plataforma multilingüe de referencia terminológica.',
    footerDesignedBy: 'Diseñado por:',
    footerEmail: 'Correo:',
    footerPhone: 'Teléfono / WhatsApp:',
    termsUnit: 'términos',
    toastSaved: 'Guardado en la lista de estudio',
    toastRemoved: 'Eliminado de la lista de estudio',
    toastGenerated: 'Término generado y guardado en la base de datos',
    noArabicVoice:
      'No hay una voz árabe instalada en este navegador. Instala una voz árabe (ar-SA / ar-EG).',
    adminTitle: 'Panel de control de administración',
    adminSubtitle: 'Gestión de términos, disciplinas, importación masiva y detección de duplicados.',
    adminPasscodePrompt: 'Introduce la contraseña de administrador para continuar',
    adminPasscodePlaceholder: 'Introduce la contraseña de administrador...',
    adminLoginBtn: 'Iniciar sesión',
    adminLogoutBtn: 'Cerrar sesión',
    adminTabStats: 'Estadísticas',
    adminTabImport: 'Importar',
    adminTabManage: 'Revisión y gestión',
    adminTabCategories: 'Disciplinas y categorías',
    adminTabExport: 'Exportar base',
    adminTotalTerms: 'Total de registros en SQLite',
    adminFlaggedCount: 'Registros marcados',
    adminNeedsReviewCount: 'Pendientes de revisión',
    adminApprovedCount: 'Registros verificados',
    adminImportHeader: 'Importación terminológica (CSV / TSV / JSON / Pegar texto)',
    adminImportDesc:
      'Pega entradas o sube un archivo. El sistema detectará duplicados automáticamente.',
    adminImportPasteLabel: 'Pegar datos en formato CSV, TSV o JSON',
    adminImportFileLabel: 'O selecciona un archivo (.csv, .tsv, .json)',
    adminImportTargetCat: 'Disciplina destino',
    adminImportPreviewBtn: 'Auditar y detectar duplicados',
    adminImportSubmitBtn: 'Importar a la base de datos',
    adminDuplicatesFound: 'Duplicados detectados',
    adminExportCsvBtn: 'Descargar base en CSV',
    adminExportJsonBtn: 'Descargar base en JSON',
    adminBulkApproveBtn: 'Aprobar todas las entradas pendientes',
    navReader: 'Tutor de lectura',
    navPersonalGlossary: 'Glosario personal',
    readerTitle: 'Compañero de lectura árabe con IA & Tutor profundo',
    readerSubtitle:
      'Sube libros, PDF, imágenes o selecciona literatura clásica árabe para estudiarla con análisis gramatical (iʿrāb), semántico y retórico.',
    readerUploadCta: 'Subir documento o libro',
    readerSelectTextHint: 'Resalta cualquier palabra o frase en árabe para consultar al tutor IA',
    askAiTutor: 'Consultar al tutor IA',
    deepExplanation: 'Explicación profunda',
    levelBeginner: 'Principiante',
    levelIntermediate: 'Intermedio',
    levelAdvanced: 'Avanzado / Académico',
    saveToPersonalGlossary: 'Guardar en mi glosario',
    savedToPersonalGlossary: 'Guardado en el glosario personal',
  },
};
