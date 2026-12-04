import { InterfaceLang } from '../types/glossary.ts';

export interface UIStrings {
  dir: 'ltr' | 'rtl';
  brand: string;
  navBrowse: string;
  navStudyList: string;
  navTutor: string;
  heroKicker: string;
  heroTitle: string;
  heroSubtitle: string;
  searchPlaceholder: string;
  allCategories: string;
  clear: string;
  generateAiCta: string;
  generatingAi: string;
  noResultsTitle: string;
  noResultsDesc: string;
  categoriesHeading: string;
  totdLabel: string;
  glossaryHeading: string;
  showingCount: string;
  studyListHeading: string;
  studyListSubtitle: string;
  studyListEmpty: string;
  saveTerm: string;
  savedTerm: string;
  removeTerm: string;
  listenTerm: string;
  listenExample: string;
  stopAudio: string;
  defEn: string;
  defAr: string;
  exampleLabel: string;
  synonymsLabel: string;
  idiomsLabel: string;
  usageNotesLabel: string;
  inspectDetails: string;
  close: string;
  approved: string;
  needsReview: string;
  aiGenerated: string;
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
}

export const UI_STRINGS: Record<InterfaceLang, UIStrings> = {
  en: {
    dir: 'ltr',
    brand: 'Mawrid',
    navBrowse: 'Glossaries',
    navStudyList: 'Study List',
    navTutor: 'AI Tutor',
    heroKicker: 'English-to-Arabic Terminology Studio',
    heroTitle: 'Precision Arabic terminology for serious study.',
    heroSubtitle:
      'Explore 60+ curated terms with full tashkeel, contextual examples, spoken audio, and an AI study assistant across six specialized disciplines.',
    searchPlaceholder: 'Search in English or Arabic (ignores harakat, e.g. offside or تسلل)...',
    allCategories: 'All Categories',
    clear: 'Clear',
    generateAiCta: 'Generate with AI',
    generatingAi: 'Generating entry...',
    noResultsTitle: 'No matching glossary entry found',
    noResultsDesc:
      'Generate a complete vocalized entry with Gemini AI and add it directly to your workspace glossary.',
    categoriesHeading: 'Disciplines',
    totdLabel: 'Term of the Day',
    glossaryHeading: 'Terminology Glossary',
    showingCount: 'entries',
    studyListHeading: 'Personal Study List',
    studyListSubtitle: 'Saved vocabulary persisted locally in your browser for focused review.',
    studyListEmpty:
      'Your study list is empty. Click the bookmark button on any term card to save it here.',
    saveTerm: 'Save',
    savedTerm: 'Saved',
    removeTerm: 'Remove',
    listenTerm: 'Pronounce term',
    listenExample: 'Pronounce example',
    stopAudio: 'Stop',
    defEn: 'English Definition',
    defAr: 'Arabic Definition',
    exampleLabel: 'Contextual Example',
    synonymsLabel: 'Synonyms',
    idiomsLabel: 'Natural Idioms',
    usageNotesLabel: 'MSA & Dialect Usage Notes',
    inspectDetails: 'Full entry',
    close: 'Close',
    approved: 'Approved',
    needsReview: 'Needs review',
    aiGenerated: 'AI-generated',
    tutorTitle: 'Arabic Study Tutor',
    tutorSubtitle: 'Ask about grammar, MSA vs. dialects, or extra examples.',
    tutorPlaceholder: 'Ask about a term, root, dialect difference, or example...',
    tutorSend: 'Send',
    tutorWelcome:
      'Marhaban! Ask me about any term in the glossary, Arabic grammar patterns, MSA vs. regional dialect usage, or request additional example sentences.',
    tutorQuick1: 'Difference between MSA and Egyptian for "offside"?',
    tutorQuick2: 'Give 2 more examples using التَّشْفِيرُ in context.',
    tutorQuick3: 'Explain the grammar of الْإِجْرَاءَاتُ الْقَانُونِيَّةُ الْوَاجِبَةُ.',
    tutorFromGlossary: 'Grounded in glossary',
    tutorGeneralGuidance: 'General Arabic linguistics guidance (outside starter glossary)',
    recentHeading: 'Recently Viewed',
    clearHistory: 'Clear history',
    footerTagline: 'Minimalist English-to-Arabic terminology platform for Arabic studies.',
    footerDesignedBy: 'Designed by:',
    footerEmail: 'Email:',
    footerPhone: 'Phone / WhatsApp:',
    termsUnit: 'terms',
    toastSaved: 'Saved to Study List',
    toastRemoved: 'Removed from Study List',
    toastGenerated: 'New term generated and added (marked needs review)',
    noArabicVoice:
      'No Arabic text-to-speech voice is installed in this browser. Install an Arabic (ar-SA / ar-EG) system voice to enable playback.',
  },
  ar: {
    dir: 'rtl',
    brand: 'مَوْرِد',
    navBrowse: 'المسارد',
    navStudyList: 'قائمة المذاكرة',
    navTutor: 'المساعد الذكي',
    heroKicker: 'منصة المصطلحات الإنجليزية والعربية',
    heroTitle: 'مصطلحات عربية دقيقة ومشكولة للدراسة المتخصصة.',
    heroSubtitle:
      'تصفح أكثر من ٦٠ مصطلحًا متخصصًا بالتشكيل الكامل والأمثلة السياقية والنطق الصوتي والمساعد الذكي عبر ستة مجالات.',
    searchPlaceholder: 'ابحث بالإنجليزية أو العربية (يتجاهل التشكيل، مثل offside أو تسلل)...',
    allCategories: 'كل التخصصات',
    clear: 'مسح',
    generateAiCta: 'توليد بالذكاء الاصطناعي',
    generatingAi: 'جارٍ توليد المصطلح...',
    noResultsTitle: 'لم يُعثر على مصطلح مطابق في المسرد',
    noResultsDesc: 'يمكنك توليد مدخل معجمي مشكول بالكامل عبر Gemini وإضافته فورًا إلى المسرد.',
    categoriesHeading: 'التخصصات',
    totdLabel: 'مصطلح اليوم',
    glossaryHeading: 'مسرد المصطلحات',
    showingCount: 'مصطلح',
    studyListHeading: 'قائمة المذاكرة الشخصية',
    studyListSubtitle: 'المصطلحات المحفوظة محليًا في متصفحك للمراجعة المركزة.',
    studyListEmpty: 'قائمة المذاكرة فارغة حاليًا. اضغط على زر الحفظ في أي بطاقة لإضافتها هنا.',
    saveTerm: 'حفظ',
    savedTerm: 'محفوظ',
    removeTerm: 'إزالة',
    listenTerm: 'نطق المصطلح',
    listenExample: 'نطق المثال',
    stopAudio: 'إيقاف',
    defEn: 'التعريف بالإنجليزية',
    defAr: 'التعريف بالعربية',
    exampleLabel: 'مثال سياقي',
    synonymsLabel: 'مرادفات',
    idiomsLabel: 'تعبيرات اصطلاحية',
    usageNotesLabel: 'ملاحظات الفصحى واللهجات',
    inspectDetails: 'التفاصيل',
    close: 'إغلاق',
    approved: 'معتمد',
    needsReview: 'قيد المراجعة',
    aiGenerated: 'مولّد بالذكاء الاصطناعي',
    tutorTitle: 'المساعد اللغوي الذكي',
    tutorSubtitle: 'اسأل عن النحو أو الفروق بين الفصحى واللهجات أو اطلب أمثلة إضافية.',
    tutorPlaceholder: 'اسأل عن مصطلح أو جذر لغوي أو فرق لهجي...',
    tutorSend: 'إرسال',
    tutorWelcome:
      'مرحبًا بك! اسألني عن أي مصطلح في المسرد أو القواعد النحوية أو الفروق بين الفصحى واللهجات أو اطلب أمثلة سياقية إضافية.',
    tutorQuick1: 'ما الفرق بين الفصحى والمصرية في مصطلح offside؟',
    tutorQuick2: 'أعطني مثالين إضافيين لاستخدام كلمة التَّشْفِيرُ.',
    tutorQuick3: 'اشرح التركيب النحوي لعبارة الْإِجْرَاءَاتُ الْقَانُونِيَّةُ الْوَاجِبَةُ.',
    tutorFromGlossary: 'مبني على مسرد المنصة',
    tutorGeneralGuidance: 'إرشاد لغوي عام (خارج المسرد الأساسي)',
    recentHeading: 'شوهدت مؤخرًا',
    clearHistory: 'مسح السجل',
    footerTagline: 'منصة ثنائية اللغة للمصطلحات والدراسات العربية.',
    footerDesignedBy: 'تصميم:',
    footerEmail: 'البريد الإلكتروني:',
    footerPhone: 'الهاتف / واتساب:',
    termsUnit: 'مصطلح',
    toastSaved: 'تم الحفظ في قائمة المذاكرة',
    toastRemoved: 'تمت الإزالة من قائمة المذاكرة',
    toastGenerated: 'تم توليد المصطلح وإضافته (قيد المراجعة)',
    noArabicVoice:
      'لا يتوفر صوت عربي لتحويل النص إلى كلام في هذا المتصفح. ثبّت حزمة صوت عربي (ar-SA) على جهازك لتفعيل الاستماع.',
  },
  fr: {
    dir: 'ltr',
    brand: 'Mawrid',
    navBrowse: 'Glossaires',
    navStudyList: 'Liste d’étude',
    navTutor: 'Tuteur IA',
    heroKicker: 'Studio terminologique anglais-arabe',
    heroTitle: 'Terminologie arabe précise pour l’étude approfondie.',
    heroSubtitle:
      'Explorez plus de 60 termes vocalisés avec exemples contextuels, prononciation audio et tuteur IA dans six disciplines.',
    searchPlaceholder: 'Rechercher en anglais ou en arabe (ex. offside ou تسلل)...',
    allCategories: 'Toutes les disciplines',
    clear: 'Effacer',
    generateAiCta: 'Générer avec l’IA',
    generatingAi: 'Génération en cours...',
    noResultsTitle: 'Aucune entrée correspondante',
    noResultsDesc:
      'Générez une fiche lexicale vocalisée avec Gemini et ajoutez-la immédiatement au glossaire.',
    categoriesHeading: 'Disciplines',
    totdLabel: 'Terme du jour',
    glossaryHeading: 'Glossaire terminologique',
    showingCount: 'entrées',
    studyListHeading: 'Liste d’étude personnelle',
    studyListSubtitle: 'Vocabulaire enregistré localement dans votre navigateur pour révision.',
    studyListEmpty:
      'Votre liste d’étude est vide. Cliquez sur Enregistrer sur n’importe quelle fiche.',
    saveTerm: 'Enregistrer',
    savedTerm: 'Enregistré',
    removeTerm: 'Retirer',
    listenTerm: 'Écouter le terme',
    listenExample: 'Écouter l’exemple',
    stopAudio: 'Arrêter',
    defEn: 'Définition anglaise',
    defAr: 'Définition arabe',
    exampleLabel: 'Exemple en contexte',
    synonymsLabel: 'Synonymes',
    idiomsLabel: 'Expressions idiomatiques',
    usageNotesLabel: 'Arabe standard et dialectes',
    inspectDetails: 'Détails',
    close: 'Fermer',
    approved: 'Approuvé',
    needsReview: 'À réviser',
    aiGenerated: 'Généré par IA',
    tutorTitle: 'Tuteur d’études arabes',
    tutorSubtitle: 'Posez vos questions sur la grammaire, l’arabe standard et les dialectes.',
    tutorPlaceholder: 'Posez une question sur un terme, la grammaire ou un dialecte...',
    tutorSend: 'Envoyer',
    tutorWelcome:
      'Marhaban ! Interrogez-moi sur un terme du glossaire, la grammaire arabe, les différences dialectales ou demandez d’autres exemples.',
    tutorQuick1: 'Différence entre arabe standard et égyptien pour « offside » ?',
    tutorQuick2: 'Donnez 2 exemples supplémentaires avec التَّشْفِيرُ.',
    tutorQuick3: 'Expliquez la grammaire de الْإِجْرَاءَاتُ الْقَانُونِيَّةُ الْوَاجِبَةُ.',
    tutorFromGlossary: 'Issu du glossaire',
    tutorGeneralGuidance: 'Réponse linguistique générale (hors glossaire)',
    recentHeading: 'Consultés récemment',
    clearHistory: 'Effacer l’historique',
    footerTagline: 'Plateforme bilingue de terminologie et d’études arabes.',
    footerDesignedBy: 'Conçu par :',
    footerEmail: 'E-mail :',
    footerPhone: 'Téléphone / WhatsApp :',
    termsUnit: 'termes',
    toastSaved: 'Ajouté à la liste d’étude',
    toastRemoved: 'Retiré de la liste d’étude',
    toastGenerated: 'Nouveau terme généré et ajouté (à réviser)',
    noArabicVoice:
      'Aucune voix arabe n’est installée dans ce navigateur. Installez une voix système arabe (ar-SA) pour activer la lecture.',
  },
  es: {
    dir: 'ltr',
    brand: 'Mawrid',
    navBrowse: 'Glosarios',
    navStudyList: 'Lista de estudio',
    navTutor: 'Tutor IA',
    heroKicker: 'Estudio terminológico inglés-árabe',
    heroTitle: 'Terminología árabe precisa para el estudio riguroso.',
    heroSubtitle:
      'Explora más de 60 términos vocalizados con ejemplos en contexto, audio hablado y tutor IA en seis disciplinas.',
    searchPlaceholder: 'Buscar en inglés o árabe (ej. offside o تسلل)...',
    allCategories: 'Todas las disciplinas',
    clear: 'Limpiar',
    generateAiCta: 'Generar con IA',
    generatingAi: 'Generando entrada...',
    noResultsTitle: 'No se encontró ninguna entrada',
    noResultsDesc:
      'Genera una ficha léxica vocalizada con Gemini y añádela directamente al glosario.',
    categoriesHeading: 'Disciplinas',
    totdLabel: 'Término del día',
    glossaryHeading: 'Glosario terminológico',
    showingCount: 'entradas',
    studyListHeading: 'Lista personal de estudio',
    studyListSubtitle: 'Vocabulario guardado localmente en tu navegador para repaso.',
    studyListEmpty:
      'Tu lista de estudio está vacía. Pulsa Guardar en cualquier tarjeta para añadirla.',
    saveTerm: 'Guardar',
    savedTerm: 'Guardado',
    removeTerm: 'Quitar',
    listenTerm: 'Escuchar término',
    listenExample: 'Escuchar ejemplo',
    stopAudio: 'Detener',
    defEn: 'Definición en inglés',
    defAr: 'Definición en árabe',
    exampleLabel: 'Ejemplo en contexto',
    synonymsLabel: 'Sinónimos',
    idiomsLabel: 'Modismos naturales',
    usageNotesLabel: 'Árabe estándar y dialectos',
    inspectDetails: 'Detalles',
    close: 'Cerrar',
    approved: 'Aprobado',
    needsReview: 'Por revisar',
    aiGenerated: 'Generado por IA',
    tutorTitle: 'Tutor de estudios árabes',
    tutorSubtitle: 'Pregunta sobre gramática, árabe estándar frente a dialectos o más ejemplos.',
    tutorPlaceholder: 'Pregunta sobre un término, gramática o diferencia dialectal...',
    tutorSend: 'Enviar',
    tutorWelcome:
      '¡Marhaban! Pregúntame sobre cualquier término del glosario, gramática árabe, dialectos o solicita ejemplos adicionales.',
    tutorQuick1: '¿Diferencia entre árabe estándar y egipcio para "offside"?',
    tutorQuick2: 'Dame 2 ejemplos más usando التَّشْفِيرُ en contexto.',
    tutorQuick3: 'Explica la gramática de الْإِجْرَاءَاتُ الْقَانُونِيَّةُ الْوَاجِبَةُ.',
    tutorFromGlossary: 'Basado en el glosario',
    tutorGeneralGuidance: 'Orientación lingüística general (fuera del glosario)',
    recentHeading: 'Vistos recientemente',
    clearHistory: 'Borrar historial',
    footerTagline: 'Plataforma bilingüe de terminología y estudios árabes.',
    footerDesignedBy: 'Diseñado por:',
    footerEmail: 'Correo:',
    footerPhone: 'Teléfono / WhatsApp:',
    termsUnit: 'términos',
    toastSaved: 'Guardado en la lista de estudio',
    toastRemoved: 'Eliminado de la lista de estudio',
    toastGenerated: 'Término generado y añadido (por revisar)',
    noArabicVoice:
      'No hay una voz árabe instalada en este navegador. Instala una voz árabe del sistema (ar-SA) para activar la reproducción.',
  },
};
