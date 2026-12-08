import { InterfaceLang } from '../types/glossary.ts';

export interface UIStrings {
  dir: 'ltr' | 'rtl';
  brand: string;
  brandSub: string;
  navBrowse: string;
  navStudyList: string;
  navTutor: string;
  navAdmin: string;
  heroKicker: string;
  heroTitle: string;
  heroSubtitle: string;
  searchPlaceholder: string;
  allCategories: string;
  allSubcategories: string;
  subcategoryFilter: string;
  clear: string;
  generateAiCta: string;
  generatingAi: string;
  noResultsTitle: string;
  noResultsDesc: string;
  categoriesHeading: string;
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
  // Admin Dashboard strings
  adminTitle: string;
  adminSubtitle: string;
  adminPasscodePrompt: string;
  adminPasscodePlaceholder: string;
  adminLoginBtn: string;
  adminLogoutBtn: string;
  adminTabStats: string;
  adminTabImport: string;
  adminTabManage: string;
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
  // AI Arabic Reading Tutor & Personal Glossary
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
    navBrowse: 'Glossaries',
    navStudyList: 'Study List',
    navTutor: 'AI Tutor',
    navAdmin: 'Admin',
    heroKicker: 'English-to-Arabic Terminology Studio · 9 Disciplines',
    heroTitle: 'Precision Arabic terminology for serious study.',
    heroSubtitle:
      'Curated Arabic vocabulary with full vocalization (تَشْكِيل), Egyptian colloquial forms, plurals, verb conjugations, and audio across 9 core disciplines.',
    searchPlaceholder: 'Search in English or Arabic (ignores harakat, e.g. metro or سكة حديد)...',
    allCategories: 'All Disciplines',
    allSubcategories: 'All Subcategories',
    subcategoryFilter: 'Subcategory',
    clear: 'Clear',
    generateAiCta: 'Generate with AI',
    generatingAi: 'Generating entry...',
    noResultsTitle: 'No matching glossary entry found',
    noResultsDesc:
      'Generate a complete vocalized entry with Gemini AI and add it directly to your database.',
    categoriesHeading: '9 Core Disciplines',
    totdLabel: 'Term of the Day',
    glossaryHeading: 'Terminology Database',
    showingCount: 'entries',
    filterAll: 'All Entries',
    filterHasEgyptian: 'Egyptian Arabic',
    filterHasPlural: 'Plurals (جموع)',
    filterHasVerb: 'Verb Forms (أوزان)',
    filterNeedsReview: 'Needs Review',
    studyListHeading: 'Personal Study List',
    studyListSubtitle: 'Saved vocabulary persisted locally in your browser for focused review.',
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
    exampleLabel: 'Contextual Example',
    synonymsLabel: 'Synonyms',
    idiomsLabel: 'Natural Idioms',
    usageNotesLabel: 'MSA & Dialect Usage Notes',
    sourceNotesLabel: 'Source Notes',
    inspectDetails: 'Full entry',
    close: 'Close',
    approved: 'Approved',
    needsReview: 'Needs review',
    flagged: 'Flagged for review',
    aiGenerated: 'AI-generated',
    egyptianArabicLabel: 'Egyptian Arabic (العامية المصرية)',
    pluralLabel: 'Plural (الجمع)',
    verbConjugationLabel: 'Verb Conjugation & Form (تصريف ووزن الفعل)',
    verbPast: 'Past (الماضي)',
    verbPresent: 'Present (المضارع)',
    verbMasdar: 'Verbal Noun (المصدر)',
    verbFormNumber: 'Verb Form (الوزن)',
    shareWhatsApp: 'Share on WhatsApp',
    shareWhatsAppStudy: 'Share Study List via WhatsApp',
    tutorTitle: 'Arabic Study Tutor',
    tutorSubtitle: 'Ask about grammar, MSA vs. dialects, roots, or verb forms.',
    tutorPlaceholder: 'Ask about a term, verb form, dialect difference, or example...',
    tutorSend: 'Send',
    tutorWelcome:
      'Marhaban! Ask me about any term in the glossary, Arabic grammar patterns, verb forms (أوزان), Egyptian dialect differences, or request additional examples.',
    tutorQuick1: 'Difference between MSA and Egyptian for "subway"?',
    tutorQuick2: 'Explain the verb forms (الماضي والمضارع) for استكشف.',
    tutorQuick3: 'Explain the legal distinction of الإجراءات القانونية الواجبة.',
    tutorFromGlossary: 'Grounded in glossary',
    tutorGeneralGuidance: 'General Arabic linguistics guidance',
    recentHeading: 'Recently Viewed',
    clearHistory: 'Clear history',
    footerTagline: 'Comprehensive English-to-Arabic terminology platform for Arabic studies.',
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
    adminSubtitle: 'Database management, bulk imports, duplicate auditing & exports.',
    adminPasscodePrompt: 'Sign in with your administrator password to access terminology management tools',
    adminPasscodePlaceholder: 'Enter administrator password...',
    adminLoginBtn: 'Sign In',
    adminLogoutBtn: 'Sign Out',
    adminTabStats: 'Database Stats',
    adminTabImport: 'Import Vocabulary',
    adminTabManage: 'Review & Manage',
    adminTabExport: 'Export Database',
    adminTotalTerms: 'Total Records in SQLite',
    adminFlaggedCount: 'Flagged Entries',
    adminNeedsReviewCount: 'Pending Review',
    adminApprovedCount: 'Approved Entries',
    adminImportHeader: 'Import Vocabulary (CSV / TSV / JSON / Raw Paste)',
    adminImportDesc:
      'Paste vocabulary entries or upload a file. The system will detect duplicates and flag irregular entries automatically.',
    adminImportPasteLabel: 'Paste CSV, TSV, or JSON data',
    adminImportFileLabel: 'Or choose a file (.csv, .tsv, .json)',
    adminImportTargetCat: 'Default Category',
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
    navBrowse: 'المسارد',
    navStudyList: 'قائمة المذاكرة',
    navTutor: 'المساعد الذكي',
    navAdmin: 'لوحة الإدارة',
    heroKicker: 'منصة المصطلحات الإنجليزية والعربية · ٩ تخصصات',
    heroTitle: 'مصطلحات عربية دقيقة ومشكولة للدراسة المتخصصة.',
    heroSubtitle:
      'معجم عربي تخصصي بالتشكيل الكامل، يضم مقابلات العامية المصرية، وجموع التكسير، وأوزان الأفعال، والنطق الصوتي عبر تسعة تخصصات رئيسية.',
    searchPlaceholder: 'ابحث بالإنجليزية أو العربية (يتجاهل التشكيل، مثل metro أو سكة حديد)...',
    allCategories: 'كل التخصصات (٩)',
    allSubcategories: 'كل الأقسام الفرعية',
    subcategoryFilter: 'القسم الفرعي',
    clear: 'مسح',
    generateAiCta: 'توليد بالذكاء الاصطناعي',
    generatingAi: 'جارٍ توليد المصطلح...',
    noResultsTitle: 'لم يُعثر على مصطلح مطابق في المسرد',
    noResultsDesc: 'يمكنك توليد مدخل معجمي مشكول بالكامل عبر Gemini وإضافته فورًا إلى قاعدة البيانات.',
    categoriesHeading: 'التخصصات التسعة الرئيسية',
    totdLabel: 'مصطلح اليوم',
    glossaryHeading: 'قاعدة بيانات المصطلحات',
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
    exampleLabel: 'مثال سياقي',
    synonymsLabel: 'مرادفات',
    idiomsLabel: 'تعبيرات اصطلاحية',
    usageNotesLabel: 'ملاحظات الفصحى واللهجات',
    sourceNotesLabel: 'ملاحظات المصدر',
    inspectDetails: 'التفاصيل الكاملة',
    close: 'إغلاق',
    approved: 'معتمد',
    needsReview: 'قيد المراجعة',
    flagged: 'مؤشر للمراجعة',
    aiGenerated: 'مولّد بالذكاء الاصطناعي',
    egyptianArabicLabel: 'العامية المصرية',
    pluralLabel: 'الجمع',
    verbConjugationLabel: 'تصريف ووزن الفعل',
    verbPast: 'الماضي',
    verbPresent: 'المضارع',
    verbMasdar: 'المصدر',
    verbFormNumber: 'الوزن الصرفي',
    shareWhatsApp: 'مشاركة عبر واتساب',
    shareWhatsAppStudy: 'مشاركة قائمة المذاكرة عبر واتساب',
    tutorTitle: 'المساعد اللغوي الذكي',
    tutorSubtitle: 'اسأل عن النحو أو الأوزان أو الفروق بين الفصحى واللهجات أو اطلب أمثلة إضافية.',
    tutorPlaceholder: 'اسأل عن مصطلح أو وزن فعلي أو فرق لهجي...',
    tutorSend: 'إرسال',
    tutorWelcome:
      'مرحبًا بك! اسألني عن أي مصطلح في المسرد، أو أوزان الأفعال وتصريفاتها، أو الفروق بين الفصحى والعامية المصرية، أو اطلب أمثلة سياقية إضافية.',
    tutorQuick1: 'ما الفرق بين الفصحى والمصرية في كلمة "مترو الأنفاق"؟',
    tutorQuick2: 'اشرح تصريف فعل "استكشف" مع ماضيه ومضارعه ومصدره.',
    tutorQuick3: 'اشرح التركيب النحوي لعبارة "الْإِجْرَاءَاتُ الْقَانُونِيَّةُ الْوَاجِبَةُ".',
    tutorFromGlossary: 'مبني على مسرد المنصة',
    tutorGeneralGuidance: 'إرشاد لغوي عام',
    recentHeading: 'شوهدت مؤخرًا',
    clearHistory: 'مسح السجل',
    footerTagline: 'منصة معجمية شاملة للدراسات والمصطلحات العربية والإنجليزية.',
    footerDesignedBy: 'تصميم:',
    footerEmail: 'البريد الإلكتروني:',
    footerPhone: 'الهاتف / واتساب:',
    termsUnit: 'مصطلح',
    toastSaved: 'تم الحفظ في قائمة المذاكرة',
    toastRemoved: 'تمت الإزالة من قائمة المذاكرة',
    toastGenerated: 'تم توليد المصطلح وحفظه في قاعدة البيانات',
    noArabicVoice:
      'لا يتوفر صوت عربي لتحويل النص إلى كلام في هذا المتصفح. ثبّت حزمة صوت عربي (ar-SA / ar-EG) على جهازك لتفعيل الاستماع.',
    adminTitle: 'لوحة إدارة مورد',
    adminSubtitle: 'إدارة قاعدة البيانات، الاستيراد الجماعي، كشف التكرار والتصدير.',
    adminPasscodePrompt: 'أدخل كلمة مرور المسؤول للدخول إلى أدوات الإدارة',
    adminPasscodePlaceholder: 'أدخل كلمة مرور المسؤول...',
    adminLoginBtn: 'تسجيل الدخول',
    adminLogoutBtn: 'تسجيل الخروج',
    adminTabStats: 'إحصائيات البيانات',
    adminTabImport: 'استيراد المفردات',
    adminTabManage: 'المراجعة والإدارة',
    adminTabExport: 'تصدير البيانات',
    adminTotalTerms: 'إجمالي السجلات في SQLite',
    adminFlaggedCount: 'مدخلات مؤشرة للمراجعة',
    adminNeedsReviewCount: 'مدخلات قيد المراجعة',
    adminApprovedCount: 'مدخلات معتمدة',
    adminImportHeader: 'استيراد المفردات (CSV / TSV / JSON / لصق مباشر)',
    adminImportDesc:
      'الصق المفردات أو ارفع ملفًا. سيكتشف النظام التكرارات ويفرز المدخلات غير المكتملة تلقائيًا.',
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
    navBrowse: 'Glossaires',
    navStudyList: 'Liste d’étude',
    navTutor: 'Tuteur IA',
    navAdmin: 'Admin',
    heroKicker: 'Studio terminologique anglais-arabe · 9 Disciplines',
    heroTitle: 'Terminologie arabe précise pour l’étude approfondie.',
    heroSubtitle:
      'Vocabulaire arabe vocalisé avec tashkeel, formes dialectales égyptiennes, pluriels, conjugaisons verbales et audio sur 9 disciplines clés.',
    searchPlaceholder: 'Rechercher en anglais ou en arabe (ex. metro ou سكة حديد)...',
    allCategories: 'Toutes les disciplines (9)',
    allSubcategories: 'Toutes les sous-catégories',
    subcategoryFilter: 'Sous-catégorie',
    clear: 'Effacer',
    generateAiCta: 'Générer avec l’IA',
    generatingAi: 'Génération en cours...',
    noResultsTitle: 'Aucune entrée correspondante',
    noResultsDesc:
      'Générez une fiche lexicale vocalisée avec Gemini et ajoutez-la à la base de données.',
    categoriesHeading: '9 Disciplines majeures',
    totdLabel: 'Terme du jour',
    glossaryHeading: 'Base de données terminologique',
    showingCount: 'entrées',
    filterAll: 'Toutes les entrées',
    filterHasEgyptian: 'Arabe égyptien',
    filterHasPlural: 'Pluriels (جموع)',
    filterHasVerb: 'Formes verbales (أوزان)',
    filterNeedsReview: 'À réviser',
    studyListHeading: 'Liste d’étude personnelle',
    studyListSubtitle: 'Vocabulaire enregistré localement dans votre navigateur pour révision.',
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
    exampleLabel: 'Exemple en contexte',
    synonymsLabel: 'Synonymes',
    idiomsLabel: 'Expressions idiomatiques',
    usageNotesLabel: 'Arabe standard et dialectes',
    sourceNotesLabel: 'Notes de source',
    inspectDetails: 'Fiche complète',
    close: 'Fermer',
    approved: 'Approuvé',
    needsReview: 'À réviser',
    flagged: 'Signalé pour révision',
    aiGenerated: 'Généré par IA',
    egyptianArabicLabel: 'Arabe égyptien (العامية المصرية)',
    pluralLabel: 'Pluriel (الجمع)',
    verbConjugationLabel: 'Forme et conjugaison du verbe (تصريف ووزن الفعل)',
    verbPast: 'Passé (الماضي)',
    verbPresent: 'Présent (المضارع)',
    verbMasdar: 'Nom d’action (المصدر)',
    verbFormNumber: 'Forme verbale (الوزن)',
    shareWhatsApp: 'Partager sur WhatsApp',
    shareWhatsAppStudy: 'Partager la liste via WhatsApp',
    tutorTitle: 'Tuteur d’études arabes',
    tutorSubtitle: 'Posez vos questions sur la grammaire, l’arabe standard et les dialectes.',
    tutorPlaceholder: 'Posez une question sur un terme, un verbe ou un dialecte...',
    tutorSend: 'Envoyer',
    tutorWelcome:
      'Marhaban ! Interrogez-moi sur un terme du glossaire, la grammaire arabe, les formes verbales ou l’arabe égyptien.',
    tutorQuick1: 'Différence entre arabe standard et égyptien pour « subway » ?',
    tutorQuick2: 'Expliquez les formes verbales de استكشف.',
    tutorQuick3: 'Expliquez la grammaire de الْإِجْرَاءَاتُ الْقَانُونِيَّةُ الْوَاجِبَةُ.',
    tutorFromGlossary: 'Issu du glossaire',
    tutorGeneralGuidance: 'Réponse linguistique générale',
    recentHeading: 'Consultés récemment',
    clearHistory: 'Effacer l’historique',
    footerTagline: 'Plateforme bilingue de terminologie et d’études arabes.',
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
    adminSubtitle: 'Gestion de la base de données, imports en masse, détection des doublons.',
    adminPasscodePrompt: 'Entrez le mot de passe administrateur pour accéder aux outils',
    adminPasscodePlaceholder: 'Entrez le mot de passe administrateur...',
    adminLoginBtn: 'Se connecter',
    adminLogoutBtn: 'Se déconnecter',
    adminTabStats: 'Statistiques',
    adminTabImport: 'Importer',
    adminTabManage: 'Révision & Gestion',
    adminTabExport: 'Exporter',
    adminTotalTerms: 'Total des entrées dans SQLite',
    adminFlaggedCount: 'Entrées signalées',
    adminNeedsReviewCount: 'En attente de révision',
    adminApprovedCount: 'Entrées approuvées',
    adminImportHeader: 'Import de vocabulaire (CSV / TSV / JSON / Coller)',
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
    navBrowse: 'Glosarios',
    navStudyList: 'Lista de estudio',
    navTutor: 'Tutor IA',
    navAdmin: 'Admin',
    heroKicker: 'Estudio terminológico inglés-árabe · 9 Disciplinas',
    heroTitle: 'Terminología árabe precisa para el estudio riguroso.',
    heroSubtitle:
      'Vocabulario árabe vocalizado con tashkeel, formas coloquiales egipcias, plurales, conjugaciones verbales y audio en 9 disciplinas principales.',
    searchPlaceholder: 'Buscar en inglés o árabe (ej. metro o سكة حديد)...',
    allCategories: 'Todas las disciplinas (9)',
    allSubcategories: 'Todas las subcategorías',
    subcategoryFilter: 'Subcategoría',
    clear: 'Limpiar',
    generateAiCta: 'Generar con IA',
    generatingAi: 'Generando entrada...',
    noResultsTitle: 'No se encontró ninguna entrada',
    noResultsDesc:
      'Genera una ficha léxica vocalizada con Gemini y añádela directamente a la base de datos.',
    categoriesHeading: '9 Disciplinas principales',
    totdLabel: 'Término del día',
    glossaryHeading: 'Base de datos terminológica',
    showingCount: 'entradas',
    filterAll: 'Todas las entradas',
    filterHasEgyptian: 'Árabe egipcio',
    filterHasPlural: 'Plurales (جموع)',
    filterHasVerb: 'Formas verbales (أوزان)',
    filterNeedsReview: 'Por revisar',
    studyListHeading: 'Lista personal de estudio',
    studyListSubtitle: 'Vocabulario guardado localmente en tu navegador para repaso.',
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
    exampleLabel: 'Ejemplo en contexto',
    synonymsLabel: 'Sinónimos',
    idiomsLabel: 'Modismos naturales',
    usageNotesLabel: 'Árabe estándar y dialectos',
    sourceNotesLabel: 'Notas de fuente',
    inspectDetails: 'Ficha completa',
    close: 'Cerrar',
    approved: 'Aprobado',
    needsReview: 'Por revisar',
    flagged: 'Marcado para revisión',
    aiGenerated: 'Generado por IA',
    egyptianArabicLabel: 'Árabe egipcio (العامية المصرية)',
    pluralLabel: 'Plural (الجمع)',
    verbConjugationLabel: 'Conjugación y forma verbal (تصريف ووزن الفعل)',
    verbPast: 'Pasado (الماضي)',
    verbPresent: 'Presente (المضارع)',
    verbMasdar: 'Sustantivo verbal (المصدر)',
    verbFormNumber: 'Forma verbal (الوزن)',
    shareWhatsApp: 'Compartir en WhatsApp',
    shareWhatsAppStudy: 'Compartir lista por WhatsApp',
    tutorTitle: 'Tutor de estudios árabes',
    tutorSubtitle: 'Pregunta sobre gramática, árabe estándar frente a dialectos o formas verbales.',
    tutorPlaceholder: 'Pregunta sobre un término, verbo, raíz o diferencia dialectal...',
    tutorSend: 'Enviar',
    tutorWelcome:
      '¡Marhaban! Pregúntame sobre cualquier término del glosario, conjugaciones verbales, diferencias dialectales egipcias o solicita más ejemplos.',
    tutorQuick1: '¿Diferencia entre árabe estándar y egipcio para "subway"?',
    tutorQuick2: 'Explica las formas verbales de استكشف.',
    tutorQuick3: 'Explica la gramática de الْإِجْرَاءَاتُ الْقَانُونِيَّةُ الْوَاجِبَةُ.',
    tutorFromGlossary: 'Basado en el glosario',
    tutorGeneralGuidance: 'Orientación lingüística general',
    recentHeading: 'Vistos recientemente',
    clearHistory: 'Borrar historial',
    footerTagline: 'Plataforma bilingüe de terminología y estudios árabes.',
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
    adminSubtitle: 'Gestión de base de datos, importación masiva, detección de duplicados.',
    adminPasscodePrompt: 'Introduce la contraseña de administrador para continuar',
    adminPasscodePlaceholder: 'Introduce la contraseña de administrador...',
    adminLoginBtn: 'Iniciar sesión',
    adminLogoutBtn: 'Cerrar sesión',
    adminTabStats: 'Estadísticas',
    adminTabImport: 'Importar vocabulario',
    adminTabManage: 'Revisión y gestión',
    adminTabExport: 'Exportar base',
    adminTotalTerms: 'Total de registros en SQLite',
    adminFlaggedCount: 'Registros marcados',
    adminNeedsReviewCount: 'Pendientes de revisión',
    adminApprovedCount: 'Registros aprobados',
    adminImportHeader: 'Importación de vocabulario (CSV / TSV / JSON / Pegar texto)',
    adminImportDesc:
      'Pega vocabulario o sube un archivo. El sistema detectará duplicados automáticamente.',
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
