import { CategoryRecord, TermEntry } from '../types/glossary.ts';

export const SPECIALIZED_DISCIPLINES: CategoryRecord[] = [
  {
    id: 'media-and-communication',
    slug: 'media-and-communication',
    name_en: 'Media and Communication',
    name_ar: 'الإعلام والاتصال',
    name_fr: 'Médias et Communication',
    name_es: 'Medios y Comunicación',
    description_en:
      'Journalism ethics, broadcast production, public relations, digital discourse, and mass communication theory.',
    description_ar:
      'أخلاقيات الصحافة والإنتاج الإذاعي والعلاقات العامة والخطاب الرقمي ونظريات الاتصال الجماهيري.',
    subcategories: [
      'Journalism & Media',
      'Broadcast & Digital Production',
      'Public Relations & Strategic Communication',
      'Media Law & Ethics',
    ],
    icon: 'newspaper',
    is_featured: true,
    display_order: 1,
  },
  {
    id: 'technology-and-artificial-intelligence',
    slug: 'technology-and-artificial-intelligence',
    name_en: 'Technology and Artificial Intelligence',
    name_ar: 'التكنولوجيا والذكاء الاصطناعي',
    name_fr: 'Technologie et Intelligence Artificielle',
    name_es: 'Tecnología e Inteligencia Artificial',
    description_en:
      'Machine learning, neural architectures, cybersecurity, cloud systems, algorithms, and software engineering.',
    description_ar:
      'تعلم الآلة والشبكات العصبية والأمن السيبراني والأنظمة السحابية والخوارزميات وهندسة البرمجيات.',
    subcategories: [
      'Artificial Intelligence',
      'Cybersecurity & Data',
      'Software & Computing',
      'Networks & Systems',
      'Cloud & Infrastructure',
    ],
    icon: 'cpu',
    is_featured: true,
    display_order: 2,
  },
  {
    id: 'medicine-and-health-sciences',
    slug: 'medicine-and-health-sciences',
    name_en: 'Medicine and Health Sciences',
    name_ar: 'الطب والعلوم الصحية',
    name_fr: 'Médecine et Sciences de la Santé',
    name_es: 'Medicina y Ciencias de la Salud',
    description_en:
      'Clinical diagnostics, epidemiology, pharmacology, anatomy, public health, and evidence-based medical care.',
    description_ar:
      'التشخيص السريري وعلم الأوبئة وعلم الأدوية والتشريح والصحة العامة والرعاية الطبية المبنية على البراهين.',
    subcategories: [
      'Clinical Diagnostics',
      'Public Health & Epidemiology',
      'Pharmacology & Therapeutics',
      'Medical Ethics & Health Systems',
    ],
    icon: 'stethoscope',
    is_featured: true,
    display_order: 3,
  },
  {
    id: 'law',
    slug: 'law',
    name_en: 'Law',
    name_ar: 'القانون',
    name_fr: 'Droit et Jurisprudence',
    name_es: 'Derecho y Legislación',
    description_en:
      'Constitutional jurisprudence, civil & criminal procedure, due process, arbitration, and international treaties.',
    description_ar:
      'الفقه الدستوري والإجراءات المدنية والجنائية وضمانات المحاكمة العادلة والتحكيم والمعاهدات الدولية.',
    subcategories: [
      'Courts & Trials',
      'Legal Principles',
      'International Criminal Law',
      'Offenses & Violations',
      'Sentencing & Corrections',
    ],
    icon: 'scale',
    is_featured: true,
    display_order: 4,
  },
  {
    id: 'economics-and-business',
    slug: 'economics-and-business',
    name_en: 'Economics and Business',
    name_ar: 'الاقتصاد والأعمال',
    name_fr: 'Économie et Affaires',
    name_es: 'Economía y Negocios',
    description_en:
      'Macroeconomics, central banking, capital markets, corporate governance, accounting, and Islamic finance.',
    description_ar:
      'الاقتصاد الكلي والبنوك المركزية وأسواق المال وحوكمة الشركات والمحاسبة والتمويل الإسلامي.',
    subcategories: [
      'Economics',
      'Banking & Finance',
      'Capital Markets',
      'Accounting',
      'Corporate Governance & Trade',
      'Islamic Finance',
    ],
    icon: 'briefcase',
    is_featured: true,
    display_order: 5,
  },
  {
    id: 'education',
    slug: 'education',
    name_en: 'Education',
    name_ar: 'التربية والتعليم',
    name_fr: 'Éducation et Pédagogie',
    name_es: 'Educación y Pedagogía',
    description_en:
      'Curriculum design, pedagogical methodology, academic assessment, higher education, and educational psychology.',
    description_ar:
      'تصميم المناهج وأصول التدريس والتقويم التربوي والتعليم العالي وعلم النفس التربوي.',
    subcategories: [
      'Curriculum & Instruction',
      'Assessment & Accreditation',
      'Higher Education & Research',
      'Educational Technology',
    ],
    icon: 'graduation-cap',
    is_featured: true,
    display_order: 6,
  },
  {
    id: 'political-science-and-international-relations',
    slug: 'political-science-and-international-relations',
    name_en: 'Political Science and International Relations',
    name_ar: 'العلوم السياسية والعلاقات الدولية',
    name_fr: 'Sciences Politiques et Relations Internationales',
    name_es: 'Ciencias Políticas y Relaciones Internacionales',
    description_en:
      'State sovereignty, diplomatic protocol, multilateral governance, geopolitical strategy, and international security.',
    description_ar:
      'سيادة الدولة والبروتوكول الدبلوماسي والحوكمة متعددة الأطراف والاستراتيجية الجيوسياسية والأمن الدولي.',
    subcategories: [
      'Diplomacy & Peace',
      'International Security',
      'Treaties & International Law',
      'Political Theory & Governance',
    ],
    icon: 'globe',
    is_featured: true,
    display_order: 7,
  },
  {
    id: 'islamic-studies',
    slug: 'islamic-studies',
    name_en: 'Islamic Studies',
    name_ar: 'العلوم الإسلامية',
    name_fr: 'Études Islamiques',
    name_es: 'Estudios Islámicos',
    description_en:
      'Usul al-fiqh (legal methodology), Quranic exegesis, Hadith criticism, Islamic creed, and comparative jurisprudence.',
    description_ar:
      'أصول الفقه وعلوم التفسير ومصطلح الحديث والعقيدة الإسلامية والفقه المقارن والمقاصد الشرعية.',
    subcategories: [
      'Jurisprudence',
      'Quranic Sciences',
      'Hadith Sciences',
      'Islamic Creed',
      'Islamic Ethics',
    ],
    icon: 'book-open',
    is_featured: true,
    display_order: 8,
  },
  {
    id: 'engineering',
    slug: 'engineering',
    name_en: 'Engineering',
    name_ar: 'الهندسة',
    name_fr: 'Ingénierie et Génie Technique',
    name_es: 'Ingeniería',
    description_en:
      'Structural mechanics, thermodynamics, civil infrastructure, electrical systems, and industrial systems design.',
    description_ar:
      'الميكانيكا الإنشائية والديناميكا الحرارية والبنية التحتية المدنية والأنظمة الكهربائية والتصميم الهندسي.',
    subcategories: [
      'Civil & Structural Engineering',
      'Mechanical & Energy Systems',
      'Electrical & Semiconductors',
      'Telecommunications Engineering',
    ],
    icon: 'compass',
    is_featured: true,
    display_order: 9,
  },
  {
    id: 'social-sciences',
    slug: 'social-sciences',
    name_en: 'Social Sciences',
    name_ar: 'العلوم الاجتماعية',
    name_fr: 'Sciences Sociales',
    name_es: 'Ciencias Sociales',
    description_en:
      'Sociology, anthropology, demographic research, qualitative methodology, and criminological theory.',
    description_ar:
      'علم الاجتماع والأنثروبولوجيا والدراسات السكانية ومناهج البحث النوعي ونظريات علم الجريمة.',
    subcategories: [
      'Sociology & Social Structure',
      'Research Methodology',
      'Anthropology & Culture',
      'Criminology & Social Policy',
    ],
    icon: 'users',
    is_featured: true,
    display_order: 10,
  },
];

export const SPECIALIZED_SEED_TERMS: TermEntry[] = [
  // 1. Media and Communication
  {
    id: 'spec-med-1',
    slug: 'media-and-communication-editorial-independence',
    category: 'Media and Communication',
    discipline: 'Media and Communication',
    subcategory: 'Media Law & Ethics',
    term_scope: 'specialized',
    english_term: 'Editorial independence',
    english_meanings: ['Editorial autonomy', 'Newsroom independence'],
    arabic_term: 'الِاسْتِقْلَالُ التَّحْرِيرِيُّ',
    transliteration: 'al-istiqlāl at-taḥrīrī',
    multilingual_equivalents: {
      fr: 'Indépendance éditoriale',
      es: 'Independencia editorial',
    },
    part_of_speech: 'noun phrase',
    definition_en:
      'The professional freedom of journalists and editors to make reporting decisions without interference from owners, advertisers, or state authorities.',
    definition_ar:
      'حُرِّيَّةُ هَيْئَةِ التَّحْرِيرِ فِي اتِّخَاذِ الْقَرَارَاتِ الصَّحَفِيَّةِ دُونَ تَدَخُّلٍ مِنَ الْمُلَّاكِ أَوِ الْمُعْلِنِينَ أَوِ السُّلُطَاتِ.',
    detailed_explanation:
      'Editorial independence forms a cornerstone of press freedom codes and public broadcasting charters, separating commercial revenue operations from newsroom judgment.',
    example_en:
      'Public broadcasting charters explicitly safeguard editorial independence against partisan pressure.',
    example_ar:
      'تَنُصُّ مَوَاثِيقُ الْبَثِّ الْعَامِّ صَرَاحَةً عَلَى صَوْنِ الِاسْتِقْلَالِ التَّحْرِيرِيِّ مِنَ الضُّغُوطِ الْحِزْبِيَّةِ.',
    synonyms_en: ['newsroom autonomy'],
    synonyms_ar: ['اسْتِقْلَالِيَّةُ التَّحْرِيرِ'],
    usage_notes: 'Standard international journalism and media law terminology across Arab press syndicates.',
    source_reference: 'UNESCO World Trends in Freedom of Expression & Media Development Glossary',
    verified_at: '2026-12-08',
    review_status: 'approved',
  },
  {
    id: 'spec-med-2',
    slug: 'media-and-communication-investigative-journalism',
    category: 'Media and Communication',
    discipline: 'Media and Communication',
    subcategory: 'Journalism & Media',
    term_scope: 'specialized',
    english_term: 'Investigative journalism',
    english_meanings: ['Investigative reporting', 'In-depth journalism'],
    arabic_term: 'الصَّحَافَةُ الِاسْتِقْصَائِيَّةُ',
    transliteration: 'aṣ-ṣaḥāfa al-istiqṣāʾiyya',
    multilingual_equivalents: {
      fr: 'Journalisme d’investigation',
      es: 'Periodismo de investigación',
    },
    part_of_speech: 'noun phrase',
    definition_en:
      'A form of journalism in which reporters systematically examine and verify concealed public-interest facts over an extended inquiry.',
    definition_ar:
      'نَمَطٌ صَحَفِيٌّ يَعْتَمِدُ عَلَى التَّقَصِّي الْمَنْهَجِيِّ وَفَحْصِ الْوَثَائِقِ لِكَشْفِ حَقَائِقَ تَهُمُّ الرَّأْيَ الْعَامَّ.',
    detailed_explanation:
      'Unlike daily breaking news, investigative reporting requires documentary corroboration, data verification, and legal right-of-reply review prior to publication.',
    example_en:
      'The cross-border investigative journalism consortium verified public procurement ledgers over eight months.',
    example_ar:
      'دَقَّقَ تَحَالُفُ الصَّحَافَةِ الِاسْتِقْصَائِيَّةِ الْعَابِرُ لِلْحُدُودِ سِجِلَّاتِ الْمُشْتَرَيَاتِ الْعَامَّةِ عَلَى مَدَى ثَمَانِيَةِ أَشْهُرٍ.',
    synonyms_en: ['watchdog reporting'],
    synonyms_ar: ['التَّحْقِيقُ الصَّحَفِيُّ الِاسْتِقْصَائِيُّ'],
    usage_notes: 'Root ق-ص-ي (istiqṣāʾ) indicates exhaustive inquiry to the furthest detail.',
    source_reference: 'Al Jazeera Media Institute Terminology Guide & ARIJ Manual',
    verified_at: '2026-12-08',
    review_status: 'approved',
  },
  {
    id: 'spec-med-3',
    slug: 'media-and-communication-agenda-setting',
    category: 'Media and Communication',
    discipline: 'Media and Communication',
    subcategory: 'Public Relations & Strategic Communication',
    term_scope: 'specialized',
    english_term: 'Agenda-setting theory',
    english_meanings: ['Media agenda setting'],
    arabic_term: 'نَظَرِيَّةُ تَرْتِيبِ الْأَوْلَوِيَّاتِ',
    transliteration: 'naẓariyyat tartīb al-awlawiyyāt',
    multilingual_equivalents: {
      fr: 'Théorie de la mise à l’agenda',
      es: 'Teoría del establecimiento de la agenda',
    },
    part_of_speech: 'noun phrase',
    definition_en:
      'A mass communication theory explaining how news media influence the salience of public issues by choosing which topics receive sustained prominence.',
    definition_ar:
      'نَظَرِيَّةٌ إِعْلَامِيَّةٌ تَشْرَحُ كَيْفِيَّةَ تَأْثِيرِ وَسَائِلِ الْإِعْلَامِ فِي تَحْدِيدِ أَهَمِّيَّةِ الْقَضَايَا لَدَى الْجُمْهُورِ عَبْرَ تَرْكِيزِ التَّغْطِيَةِ.',
    detailed_explanation:
      'Formulated by Maxwell McCombs and Donald Shaw (1972), distinguishing between telling audiences what to think versus what issues to think about.',
    example_en:
      'Communication researchers test agenda-setting effects by comparing news coverage volume with public opinion surveys.',
    example_ar:
      'يَخْتَبِرُ بَاحِثُو الِاتِّصَالِ أَثَرَ تَرْتِيبِ الْأَوْلَوِيَّاتِ بِمُقَارَنَةِ حَجْمِ التَّغْطِيَةِ الْإِعْلَامِيَّةِ بِاسْتِطْلَاعَاتِ الرَّأْيِ الْعَامِّ.',
    usage_notes: 'Academic Arabic communication departments universally translate Agenda-Setting as «تَرْتِيبُ الْأَوْلَوِيَّاتِ» or «وَضْعُ الْأَجِنْدَةِ».',
    source_reference: 'Arab Academic Mass Communication Lexicon (Cairo University)',
    verified_at: '2026-12-08',
    review_status: 'approved',
  },
  {
    id: 'spec-med-4',
    slug: 'media-and-communication-disinformation',
    category: 'Media and Communication',
    discipline: 'Media and Communication',
    subcategory: 'Media Law & Ethics',
    term_scope: 'specialized',
    english_term: 'Disinformation',
    english_meanings: ['Deliberate falsehood', 'Information manipulation'],
    arabic_term: 'التَّضْلِيلُ الْإِعْلَامِيُّ',
    transliteration: 'at-taḍlīl al-iʿlāmī',
    multilingual_equivalents: {
      fr: 'Désinformation',
      es: 'Desinformación',
    },
    part_of_speech: 'noun phrase',
    definition_en:
      'Verifiably false or fabricated information intentionally created and disseminated to deceive audiences or manipulate public perception.',
    definition_ar:
      'نَشْرُ مَعْلُومَاتٍ كَاذِبَةٍ أَوْ مُفَبْرَكَةٍ عَنْ قَصْدٍ بِهَدَفِ خِدَاعِ الْجُمْهُورِ أَوْ تَوْجِيهِ الرَّأْيِ الْعَامِّ.',
    detailed_explanation:
      'In communication studies, disinformation (intentional deception: التَّضْلِيلُ الْمُتَعَمَّدُ) is strictly distinguished from misinformation (unintentional error: الْمَعْلُومَاتُ الْمَغْلُوطَةُ).',
    example_en:
      'Fact-checking desks distinguish inadvertent misinformation from coordinated disinformation campaigns.',
    example_ar:
      'تُمَيِّزُ وَحَدَاتُ تَدْقِيقِ الْمَعْلُومَاتِ بَيْنَ الْخَطَأِ غَيْرِ الْمَقْصُودِ وَحَمَلَاتِ التَّضْلِيلِ الْإِعْلَامِيِّ الْمُنَظَّمَةِ.',
    usage_notes: 'Always distinguish تَضْلِيلٌ مُتَعَمَّدٌ (disinformation) from خَطَأٌ مَعْلُومَاتِيٌّ (misinformation).',
    source_reference: 'UNESCO Journalism, Fake News & Disinformation Handbook',
    verified_at: '2026-12-08',
    review_status: 'approved',
  },
  {
    id: 'spec-med-5',
    slug: 'media-and-communication-crisis-communication',
    category: 'Media and Communication',
    discipline: 'Media and Communication',
    subcategory: 'Public Relations & Strategic Communication',
    term_scope: 'specialized',
    english_term: 'Crisis communication',
    english_meanings: ['Emergency public messaging'],
    arabic_term: 'الِاتِّصَالُ فِي الْأَزَمَاتِ',
    transliteration: 'al-ittiṣāl fī l-azamāt',
    multilingual_equivalents: {
      fr: 'Communication de crise',
      es: 'Comunicación de crisis',
    },
    part_of_speech: 'noun phrase',
    definition_en:
      'A specialized sub-discipline of public relations designed to protect organizational credibility and deliver accurate public guidance during emergencies.',
    definition_ar:
      'فَرْعٌ مُتَخَصِّصٌ فِي الْعَلَاقَاتِ الْعَامَّةِ يُعْنَى بِإِدَارَةِ الرَّسَائِلِ الْإِعْلَامِيَّةِ الدَّقِيقَةِ وَحِمَايَةِ الثِّقَةِ الْمُؤَسَّسِيَّةِ أَثْنَاءَ الطَّوَارِئِ.',
    detailed_explanation:
      'Focuses on rapid verification, transparent spokesperson briefings, stakeholder coordination, and post-crisis evaluation.',
    example_en:
      'Effective crisis communication prioritizes verified facts within the first hour of an incident.',
    example_ar:
      'يُعْطِي الِاتِّصَالُ الْفَعَّالُ فِي الْأَزَمَاتِ الْأَوْلَوِيَّةَ لِلْحَقَائِقِ الْمُوَثَّقَةِ خِلَالَ السَّاعَةِ الْأُولَى مِنَ الْحَدَثِ.',
    usage_notes: 'Used interchangeably in institutional PR guides with «إِدَارَةُ الْإِعْلَامِ أَثْنَاءَ الْأَزَمَاتِ».',
    source_reference: 'CIPR International Public Relations Terminology Standard',
    verified_at: '2026-12-08',
    review_status: 'approved',
  },

  // 2. Medicine and Health Sciences
  {
    id: 'spec-hlth-1',
    slug: 'medicine-and-health-sciences-epidemiology',
    category: 'Medicine and Health Sciences',
    discipline: 'Medicine and Health Sciences',
    subcategory: 'Public Health & Epidemiology',
    term_scope: 'specialized',
    english_term: 'Epidemiology',
    english_meanings: ['Study of disease distribution'],
    arabic_term: 'عِلْمُ الْأَوْبِئَةِ',
    transliteration: 'ʿilm al-awbiʾa',
    multilingual_equivalents: {
      fr: 'Épidémiologie',
      es: 'Epidemiología',
    },
    part_of_speech: 'noun',
    definition_en:
      'The medical science studying the distribution, determinants, and control of health-related states and diseases in defined human populations.',
    definition_ar:
      'الْعِلْمُ الطِّبِّيُّ الَّذِي يَدْرُسُ انْتِشَارَ الْأَمْرَاضِ وَمُحَدِّدَاتِهَا وَسُبُلَ السَّيْطَرَةِ عَلَيْهَا بَيْنَ السُّكَّانِ.',
    detailed_explanation:
      'Forms the quantitative foundation of preventive medicine and public health policy through cohort studies, incidence tracking, and outbreak investigation.',
    example_en:
      'Field epidemiology teams traced the vector of transmission across three municipalities.',
    example_ar:
      'تَتَبَّعَتْ فِرَقُ عِلْمِ الْأَوْبِئَةِ الْمَيْدَانِيَّةِ مَسَارَ انْتِقَالِ الْعَدْوَى عَبْرَ ثَلَاثِ بَلَدِيَّاتٍ.',
    synonyms_en: ['population health science'],
    synonyms_ar: ['عِلْمُ الْوَبَائِيَّاتِ'],
    usage_notes: 'WHO EMRO Unified Medical Dictionary standardizes «عِلْمُ الْوَبَائِيَّاتِ» alongside «عِلْمُ الْأَوْبِئَةِ».',
    source_reference: 'WHO Unified Medical Dictionary (UMD)',
    verified_at: '2026-12-08',
    review_status: 'approved',
  },
  {
    id: 'spec-hlth-2',
    slug: 'medicine-and-health-sciences-differential-diagnosis',
    category: 'Medicine and Health Sciences',
    discipline: 'Medicine and Health Sciences',
    subcategory: 'Clinical Diagnostics',
    term_scope: 'specialized',
    english_term: 'Differential diagnosis',
    english_meanings: ['Clinical differentiation'],
    arabic_term: 'التَّشْخِيصُ التَّفْرِيقِيُّ',
    transliteration: 'at-tashkhīṣ at-tafrīqī',
    multilingual_equivalents: {
      fr: 'Diagnostic différentiel',
      es: 'Diagnóstico diferencial',
    },
    part_of_speech: 'noun phrase',
    definition_en:
      'The systematic clinical process of distinguishing a specific condition from other diseases that present with similar signs and symptoms.',
    definition_ar:
      'الْعَمَلِيَّةُ السَّرِيرِيَّةُ الْمَنْهَجِيَّةُ لِلتَّمْيِيزِ بَيْنَ مَرَضٍ مُعَيَّنٍ وَأَمْرَاضٍ أُخْرَى تَتَشَابَهُ مَعَهُ فِي الْأَعْرَاضِ وَالْعَلَامَاتِ.',
    detailed_explanation:
      'Physicians narrow the differential list through targeted laboratory assays, diagnostic imaging, and patient history.',
    example_en:
      'Early pulmonary imaging helped narrow the differential diagnosis rapidly.',
    example_ar:
      'سَاعَدَ التَّصْوِيرُ الرِّئَوِيُّ الْمُبَكِّرُ عَلَى حَصْرِ التَّشْخِيصِ التَّفْرِيقِيِّ بِسُرْعَةٍ.',
    usage_notes: 'Standardized across Arab medical faculties teaching clinical medicine.',
    source_reference: 'WHO Unified Medical Dictionary (UMD)',
    verified_at: '2026-12-08',
    review_status: 'approved',
  },
  {
    id: 'spec-hlth-3',
    slug: 'medicine-and-health-sciences-pharmacokinetics',
    category: 'Medicine and Health Sciences',
    discipline: 'Medicine and Health Sciences',
    subcategory: 'Pharmacology & Therapeutics',
    term_scope: 'specialized',
    english_term: 'Pharmacokinetics',
    english_meanings: ['Drug absorption & metabolism'],
    arabic_term: 'حَرَكِيَّةُ الدَّوَاءِ',
    transliteration: 'ḥarakiyyat ad-dawāʾ',
    multilingual_equivalents: {
      fr: 'Pharmacocinétique',
      es: 'Farmacocinética',
    },
    part_of_speech: 'noun',
    definition_en:
      'The branch of pharmacology concerned with how the body absorbs, distributes, metabolizes, and excretes a therapeutic drug over time.',
    definition_ar:
      'فَرْعٌ مِنْ عِلْمِ الْأَدْوِيَةِ يَدْرُسُ امْتِصَاصَ الدَّوَاءِ وَتَوْزِيعَهُ وَأَيْضَهُ وَإِطْرَاحَهُ دَاخِلَ الْجِسْمِ عَبْرَ الزَّمَنِ.',
    detailed_explanation:
      'Often summarized by the ADME model (Absorption, Distribution, Metabolism, Excretion), distinct from pharmacodynamics (الدِّينَامِيكَا الدَّوَائِيَّةُ).',
    example_en:
      'Renal impairment alters drug pharmacokinetics and requires adjusted dosing intervals.',
    example_ar:
      'يُؤَثِّرُ الْقُصُورُ الْكُلَوِيُّ فِي حَرَكِيَّةِ الدَّوَاءِ مِمَّا يَسْتَدْعِي تَعْدِيلَ فَتَرَاتِ الْجُرْعَةِ.',
    usage_notes: 'Contrast حَرَكِيَّةُ الدَّوَاءِ (what the body does to the drug) vs. دِينَامِيكِيَّةُ الدَّوَاءِ (what the drug does to the body).',
    source_reference: 'WHO Unified Medical Dictionary & Arab League Medical Committee',
    verified_at: '2026-12-08',
    review_status: 'approved',
  },
  {
    id: 'spec-hlth-4',
    slug: 'medicine-and-health-sciences-informed-consent',
    category: 'Medicine and Health Sciences',
    discipline: 'Medicine and Health Sciences',
    subcategory: 'Medical Ethics & Health Systems',
    term_scope: 'specialized',
    english_term: 'Informed consent',
    english_meanings: ['Voluntary clinical consent'],
    arabic_term: 'الْمُوَافَقَةُ الْمُسْتَنِيرَةُ',
    transliteration: 'al-muwāfaqa al-mustanīra',
    multilingual_equivalents: {
      fr: 'Consentement éclairé',
      es: 'Consentimiento informado',
    },
    part_of_speech: 'noun phrase',
    definition_en:
      'A patient’s autonomous authorization of a medical intervention or clinical trial participation after receiving full disclosure of risks, benefits, and alternatives.',
    definition_ar:
      'إِقْرَارُ الْمَرِيضِ الطَّوْعِيُّ بِإِجْرَاءٍ طِبِّيٍّ أَوْ مُشَارَكَةٍ بَحْثِيَّةٍ بَعْدَ إِحَاطَتِهِ عِلْمًا بِالْمَخَاطِرِ وَالْفَوَائِدِ وَالْبَدَائِلِ.',
    detailed_explanation:
      'Requires patient decision-making capacity, non-coercive disclosure in clear language, and documented comprehension.',
    example_en:
      'Institutional review boards mandate written informed consent prior to clinical enrollment.',
    example_ar:
      'تُوجِبُ لِجَانُ أَخْلَاقِيَّاتِ الْبَحْثِ الْحُصُولَ عَلَى الْمُوَافَقَةِ الْمُسْتَنِيرَةِ خَطِّيًّا قَبْلَ الِانْضِمَامِ لِلتَّجْرِبَةِ السَّرِيرِيَّةِ.',
    usage_notes: 'Shared across bioethics, clinical law, and human-subjects academic research.',
    source_reference: 'Declaration of Helsinki Arabic Translation & CIOMS Bioethics Guidelines',
    verified_at: '2026-12-08',
    review_status: 'approved',
  },
  {
    id: 'spec-hlth-5',
    slug: 'medicine-and-health-sciences-homeostasis',
    category: 'Medicine and Health Sciences',
    discipline: 'Medicine and Health Sciences',
    subcategory: 'Clinical Diagnostics',
    term_scope: 'specialized',
    english_term: 'Homeostasis',
    english_meanings: ['Physiological equilibrium'],
    arabic_term: 'الِاسْتِتْبَابُ الدَّاخِلِيُّ',
    transliteration: 'al-istitbāb ad-dākhilī',
    multilingual_equivalents: {
      fr: 'Homéostasie',
      es: 'Homeostasis',
    },
    part_of_speech: 'noun phrase',
    definition_en:
      'The self-regulating physiological process by which biological systems maintain internal stability such as temperature, pH, and electrolyte balance.',
    definition_ar:
      'الْعَمَلِيَّةُ الْحَيَوِيَّةُ الَّتِي تُحَافِظُ بِهَا الْكَائِنَاتُ الْحَيَّةُ عَلَى ثَبَاتِ بِيئَتِهَا الدَّاخِلِيَّةِ كَالْحَرَارَةِ وَالْحُمُوضَةِ.',
    detailed_explanation:
      'Maintained primarily through negative feedback loops coordinating endocrine and autonomic nervous responses.',
    example_en:
      'Endocrine feedback mechanisms preserve glucose homeostasis during fasting.',
    example_ar:
      'تُحَافِظُ آلِيَّاتُ التَّغْذِيَةِ الرَّاجِعَةِ الصَّمَّاوِيَّةُ عَلَى الِاسْتِتْبَابِ الدَّاخِلِيِّ لِلْجُلُوكُوزِ أَثْنَاءَ الصِّيَامِ.',
    synonyms_en: ['internal balance'],
    synonyms_ar: ['التَّوَازُنُ الدَّاخِلِيُّ'],
    usage_notes: '«الِاسْتِتْبَابُ» is the formal Arabic academy term from root ت-ب-ب meaning settled order.',
    source_reference: 'Cairo Arabic Language Academy Physiology Dictionary',
    verified_at: '2026-12-08',
    review_status: 'approved',
  },

  // 3. Education
  {
    id: 'spec-edu-1',
    slug: 'education-pedagogy',
    category: 'Education',
    discipline: 'Education',
    subcategory: 'Curriculum & Instruction',
    term_scope: 'specialized',
    english_term: 'Pedagogy',
    english_meanings: ['Instructional science', 'Art and science of teaching'],
    arabic_term: 'عِلْمُ أُصُولِ التَّدْرِيسِ',
    transliteration: 'ʿilm uṣūl at-tadrīs',
    multilingual_equivalents: {
      fr: 'Pédagogie',
      es: 'Pedagogía',
    },
    part_of_speech: 'noun phrase',
    definition_en:
      'The systematic theory and practice of teaching, instructional design, and learning facilitation across educational stages.',
    definition_ar:
      'النَّظَرِيَّةُ وَالْمُمَارَسَةُ الْمَنْهَجِيَّةُ لِلتَّعْلِيمِ وَطَرَائِقِ التَّدْرِيسِ وَتَيْسِيرِ التَّعَلُّمِ فِي الْمَرَاحِلِ الدِّرَاسِيَّةِ.',
    detailed_explanation:
      'Encompasses instructional scaffolding, cognitive load management, classroom discourse, and learner-centered differentiation (often contrasted with andragogy for adult learners).',
    example_en:
      'Modern teacher preparation programs integrate digital pedagogy with supervised practicum.',
    example_ar:
      'تَدْمِجُ بَرَامِجُ إِعْدَادِ الْمُعَلِّمِينَ الْحَدِيثَةُ عِلْمَ أُصُولِ التَّدْرِيسِ الرَّقْمِيِّ مَعَ التَّدْرِيبِ الْمَيْدَانِيِّ.',
    synonyms_en: ['didactics', 'instructional methodology'],
    synonyms_ar: ['الْبِيدَاغُوجْيَا', 'طَرَائِقُ التَّدْرِيسِ'],
    usage_notes: 'Maghrebi academic works often transliterate «البيداغوجيا», whereas Mashriq and Gulf universities prefer «عِلْمُ أُصُولِ التَّدْرِيسِ».',
    source_reference: 'ALECSO Unified Educational Terminology Lexicon',
    verified_at: '2026-12-08',
    review_status: 'approved',
  },
  {
    id: 'spec-edu-2',
    slug: 'education-formative-assessment',
    category: 'Education',
    discipline: 'Education',
    subcategory: 'Assessment & Accreditation',
    term_scope: 'specialized',
    english_term: 'Formative assessment',
    english_meanings: ['Ongoing diagnostic evaluation'],
    arabic_term: 'التَّقْوِيمُ التَّكْوِينِيُّ',
    transliteration: 'at-taqwīm at-takwīnī',
    multilingual_equivalents: {
      fr: 'Évaluation formative',
      es: 'Evaluación formativa',
    },
    part_of_speech: 'noun phrase',
    definition_en:
      'Ongoing diagnostic evaluation conducted during the learning process to monitor student comprehension and guide instructional adjustments.',
    definition_ar:
      'تَقْوِيمٌ مُسْتَمِرٌّ يُجْرَى أَثْنَاءَ عَمَلِيَّةِ التَّعَلُّمِ لِمُتَابَعَةِ فَهْمِ الطُّلَّابِ وَتَعْدِيلِ طَرَائِقِ التَّدْرِيسِ.',
    detailed_explanation:
      'Contrasts directly with summative assessment (التَّقْوِيمُ الْخِتَامِيُّ), which evaluates mastery at the end of an instructional unit.',
    example_en:
      'Short concept checks serve as formative assessment before the final seminar paper.',
    example_ar:
      'تُعَدُّ الِاخْتِبَارَاتُ التَّشْخِيصِيَّةُ الْقَصِيرَةُ أَدَاةً لِلتَّقْوِيمِ التَّكْوِينِيِّ قَبْلَ وَرَقَةِ الْبَحْثِ النِّهَائِيَّةِ.',
    synonyms_en: ['continuous evaluation'],
    synonyms_ar: ['التَّقْوِيمُ الْبِنَائِيُّ'],
    usage_notes: 'Note the distinction: تَقْوِيمٌ (assessment/correction) vs. تَقْيِيمٌ (valuation/rating); Arab educational councils prefer تَقْوِيمٌ.',
    source_reference: 'UNESCO International Bureau of Education Terminology',
    verified_at: '2026-12-08',
    review_status: 'approved',
  },
  {
    id: 'spec-edu-3',
    slug: 'education-academic-accreditation',
    category: 'Education',
    discipline: 'Education',
    subcategory: 'Assessment & Accreditation',
    term_scope: 'specialized',
    english_term: 'Academic accreditation',
    english_meanings: ['Institutional quality assurance recognition'],
    arabic_term: 'الِاعْتِمَادُ الْأَكَادِيمِيُّ',
    transliteration: 'al-iʿtimād al-akādīmī',
    multilingual_equivalents: {
      fr: 'Accréditation académique',
      es: 'Acreditación académica',
    },
    part_of_speech: 'noun phrase',
    definition_en:
      'Formal external recognition granted by a quality assurance authority verifying that an educational institution or degree program meets defined academic standards.',
    definition_ar:
      'اعْتِرَافٌ رَسْمِيٌّ تَمْنَحُهُ هَيْئَةُ ضَمَانِ الْجَوْدَةِ بَعْدَ التَّحَقُّقِ مِنِ اسْتِيفَاءِ الْمُؤَسَّسَةِ أَوِ الْبَرْنَامَجِ لِلْمَعَايِيرِ الْأَكَادِيمِيَّةِ.',
    detailed_explanation:
      'Divided into institutional accreditation (الِاعْتِمَادُ الْمُؤَسَّسِيُّ) and programmatic accreditation (الِاعْتِمَادُ الْبَرَامِجِيُّ).',
    example_en:
      'The medical faculty renewed its international academic accreditation following peer review.',
    example_ar:
      'جَدَّدَتْ كُلِّيَّةُ الطِّبِّ اعْتِمَادَهَا الْأَكَادِيمِيَّ الدَّوْلِيَّ عَقِبَ مُرَاجَعَةِ النُّظَرَاءِ.',
    usage_notes: 'Core higher-education governance term across Arab quality assurance commissions.',
    source_reference: 'Arab Network for Quality Assurance in Higher Education (ANQAHE)',
    verified_at: '2026-12-08',
    review_status: 'approved',
  },
  {
    id: 'spec-edu-4',
    slug: 'education-blended-learning',
    category: 'Education',
    discipline: 'Education',
    subcategory: 'Educational Technology',
    term_scope: 'specialized',
    english_term: 'Blended learning',
    english_meanings: ['Hybrid instruction'],
    arabic_term: 'التَّعَلُّمُ الْمُدْمَجُ',
    transliteration: 'at-taʿallum al-mudmaj',
    multilingual_equivalents: {
      fr: 'Apprentissage hybride',
      es: 'Aprendizaje semipresencial',
    },
    part_of_speech: 'noun phrase',
    definition_en:
      'An instructional approach combining face-to-face classroom teaching with structured online learning activities.',
    definition_ar:
      'نَمُوذَجٌ تَعْلِيمِيٌّ يَجْمَعُ بَيْنَ التَّدْرِيسِ الْحُضُورِيِّ فِي الْقَاعَةِ الدِّرَاسِيَّةِ وَالْأَنْشِطَةِ التَّعْلِيمِيَّةِ الرَّقْمِيَّةِ عَبْرَ الْإِنْتَرْنِتِ.',
    detailed_explanation:
      'Allows asynchronous conceptual preparation online paired with synchronous seminar problem-solving.',
    example_en:
      'Graduate seminars adopted blended learning to accommodate international researchers.',
    example_ar:
      'اعْتَمَدَتْ حَلَقَاتُ الدِّرَاسَاتِ الْعُلْيَا التَّعَلُّمَ الْمُدْمَجَ لِتَيْسِيرِ مُشَارَكَةِ الْبَاحِثِينَ الدَّوْلِيِّينَ.',
    synonyms_en: ['hybrid education'],
    synonyms_ar: ['التَّعْلِيمُ الْهَجِينُ'],
    usage_notes: '«التَّعَلُّمُ الْمُدْمَجُ» is preferred by ministries of education over «الهجين».',
    source_reference: 'ALECSO Distance & Digital Education Glossary',
    verified_at: '2026-12-08',
    review_status: 'approved',
  },

  // 4. Political Science and International Relations
  {
    id: 'spec-pol-1',
    slug: 'political-science-and-international-relations-sovereignty',
    category: 'Political Science and International Relations',
    discipline: 'Political Science and International Relations',
    subcategory: 'Political Theory & Governance',
    term_scope: 'specialized',
    english_term: 'State sovereignty',
    english_meanings: ['Sovereignty', 'Supreme territorial authority'],
    arabic_term: 'سِيَادَةُ الدَّوْلَةِ',
    transliteration: 'siyādat ad-dawla',
    multilingual_equivalents: {
      fr: 'Souveraineté de l’État',
      es: 'Soberanía estatal',
    },
    part_of_speech: 'noun phrase',
    definition_en:
      'The supreme, independent legal authority of a state over its territory and population, free from external subordination under international law.',
    definition_ar:
      'السُّلْطَةُ الْعُلْيَا الْمُسْتَقِلَّةُ لِلدَّوْلَةِ عَلَى إِقْلِيمِهَا وَشَعْبِهَا، وَعَدَمُ خُضُوعِهَا لِأَيِّ سُلْطَةٍ خَارِجِيَّةٍ وَفْقَ الْقَانُونِ الدَّوْلِيِّ.',
    detailed_explanation:
      'Encompasses internal supremacy (السِّيَادَةُ الدَّاخِلِيَّةُ) and external legal equality among states under Article 2(1) of the UN Charter.',
    example_en:
      'The treaty reaffirms mutual respect for territorial integrity and state sovereignty.',
    example_ar:
      'تُؤَكِّدُ الْمُعَاهَدَةُ الِاحْتِرَامَ الْمُتَبَادَلَ لِوَحْدَةِ الْأَرَاضِي وَسِيَادَةِ الدَّوْلَةِ.',
    synonyms_en: ['national sovereignty'],
    synonyms_ar: ['السِّيَادَةُ الْوَطَنِيَّةُ'],
    usage_notes: 'Foundational concept across constitutional law and Westphalian international relations.',
    source_reference: 'United Nations UNTERM & Arab Political Science Encyclopedia',
    verified_at: '2026-12-08',
    review_status: 'approved',
  },
  {
    id: 'spec-pol-2',
    slug: 'political-science-and-international-relations-multilateralism',
    category: 'Political Science and International Relations',
    discipline: 'Political Science and International Relations',
    subcategory: 'Diplomacy & Peace',
    term_scope: 'specialized',
    english_term: 'Multilateralism',
    english_meanings: ['Multilateral diplomacy'],
    arabic_term: 'التَّعَدُّدِيَّةُ الدَّوْلِيَّةُ',
    transliteration: 'at-taʿaddudiyya ad-dawliyya',
    multilingual_equivalents: {
      fr: 'Multilatéralisme',
      es: 'Multilateralismo',
    },
    part_of_speech: 'noun',
    definition_en:
      'Coordination of foreign policy, trade, or security norms among three or more sovereign states through shared international institutions.',
    definition_ar:
      'تَنْسِيقُ السِّيَاسَاتِ الدَّوْلِيَّةِ وَالِاتِّفَاقِيَّاتِ بَيْنَ ثَلَاثِ دُوَلٍ أَوْ أَكْثَرَ عَبْرَ مُؤَسَّسَاتٍ وَقَوَاعِدَ مُشْتَرَكَةٍ.',
    detailed_explanation:
      'Distinguished from bilateralism (الثُّنَائِيَّةُ) and unilateralism (الْأُحَادِيَّةُ) in diplomatic negotiations.',
    example_en:
      'Regional climate accords depend on durable multilateralism and transparent verification.',
    example_ar:
      'تَعْتَمِدُ اتِّفَاقِيَّاتُ الْمُنَاخِ الْإِقْلِيمِيَّةُ عَلَى تَعَدُّدِيَّةٍ دَوْلِيَّةٍ فَاعِلَةٍ وَآلِيَّاتِ تَحَقُّقٍ شَفَّافَةٍ.',
    synonyms_en: ['multilateral cooperation'],
    synonyms_ar: ['الْعَمَلُ مُتَعَدِّدُ الْأَطْرَافِ'],
    usage_notes: 'In UN documents, «التَّعَدُّدِيَّةُ» and «الْعَمَلُ مُتَعَدِّدُ الْأَطْرَافِ» are both authoritative.',
    source_reference: 'UN Multilingual Terminology Database (UNTERM)',
    verified_at: '2026-12-08',
    review_status: 'approved',
  },
  {
    id: 'spec-pol-3',
    slug: 'political-science-and-international-relations-diplomatic-immunity',
    category: 'Political Science and International Relations',
    discipline: 'Political Science and International Relations',
    subcategory: 'Treaties & International Law',
    term_scope: 'specialized',
    english_term: 'Diplomatic immunity',
    english_meanings: ['Diplomatic inviolability'],
    arabic_term: 'الْحَصَانَةُ الدِّبْلُومَاسِيَّةُ',
    transliteration: 'al-ḥaṣāna ad-diblūmāsiyya',
    multilingual_equivalents: {
      fr: 'Immunité diplomatique',
      es: 'Inmunidad diplomática',
    },
    part_of_speech: 'noun phrase',
    definition_en:
      'A principle of international law granting accredited diplomats exemption from local criminal prosecution and civil jurisdiction in the host country.',
    definition_ar:
      'مَبْدَأٌ فِي الْقَانُونِ الدَّوْلِيِّ يَمْنَحُ الْمَبْعُوثِينَ الدِّبْلُومَاسِيِّينَ حِمَايَةً مِنَ الْمُلَاحَقَةِ الْقَضَائِيَّةِ الْمَحَلِّيَّةِ فِي الدَّوْلَةِ الْمُضِيفَةِ.',
    detailed_explanation:
      'Codified by the 1961 Vienna Convention on Diplomatic Relations to enable uninterrupted state-to-state representation.',
    example_en:
      'The Vienna Convention specifies the exact scope and waiver conditions of diplomatic immunity.',
    example_ar:
      'تُحَدِّدُ اتِّفَاقِيَّةُ فِييِنَّا النِّطَاقَ الدَّقِيقَ لِلْحَصَانَةِ الدِّبْلُومَاسِيَّةِ وَشُرُوطَ رَفْعِهَا.',
    usage_notes: 'Contrast «حَصَانَةٌ دِبْلُومَاسِيَّةٌ» (diplomatic) with «حَصَانَةٌ بَرْلَمَانِيَّةٌ» (parliamentary immunity).',
    source_reference: 'Vienna Convention on Diplomatic Relations (1961) Official Arabic Text',
    verified_at: '2026-12-08',
    review_status: 'approved',
  },
  {
    id: 'spec-pol-4',
    slug: 'political-science-and-international-relations-soft-power',
    category: 'Political Science and International Relations',
    discipline: 'Political Science and International Relations',
    subcategory: 'International Security',
    term_scope: 'specialized',
    english_term: 'Soft power',
    english_meanings: ['Cultural & normative influence'],
    arabic_term: 'الْقُوَّةُ النَّاعِمَةُ',
    transliteration: 'al-quwwa an-nāʿima',
    multilingual_equivalents: {
      fr: 'Pouvoir doux (Soft power)',
      es: 'Poder blando',
    },
    part_of_speech: 'noun phrase',
    definition_en:
      'The ability of a state or international actor to shape the preferences of others through cultural appeal, values, and diplomacy rather than coercion.',
    definition_ar:
      'قُدْرَةُ الدَّوْلَةِ عَلَى التَّأْثِيرِ فِي تَوَجُّهَاتِ الْآخَرِينَ عَبْرَ الْجَاذِبِيَّةِ الثَّقَافِيَّةِ وَالْقِيَمِ وَالدِّبْلُومَاسِيَّةِ بَدَلًا مِنَ الْإِكْرَاهِ.',
    detailed_explanation:
      'Coined by political scientist Joseph Nye in contrast to hard military or economic coercion (الْقُوَّةُ الصَّلْبَةُ).',
    example_en:
      'Academic exchange scholarships serve as an enduring instrument of cultural soft power.',
    example_ar:
      'تُعَدُّ الْمِنَحُ الدِّرَاسِيَّةُ وَالتَّبَادُلُ الْأَكَادِيمِيُّ أَدَاةً مُسْتَدَامَةً لِلْقُوَّةِ النَّاعِمَةِ الثَّقَافِيَّةِ.',
    usage_notes: 'Standardized in Arabic political science journals opposite «الْقُوَّةُ الصَّلْبَةُ» (hard power).',
    source_reference: 'Arab Center for Research and Policy Studies Lexicon',
    verified_at: '2026-12-08',
    review_status: 'approved',
  },

  // 5. Engineering
  {
    id: 'spec-eng-1',
    slug: 'engineering-thermodynamics',
    category: 'Engineering',
    discipline: 'Engineering',
    subcategory: 'Mechanical & Energy Systems',
    term_scope: 'specialized',
    english_term: 'Thermodynamics',
    english_meanings: ['Thermal energy science'],
    arabic_term: 'الدِّينَامِيكَا الْحَرَارِيَّةُ',
    transliteration: 'ad-dīnāmīkā al-ḥarāriyya',
    multilingual_equivalents: {
      fr: 'Thermodynamique',
      es: 'Termodinámica',
    },
    part_of_speech: 'noun phrase',
    definition_en:
      'The branch of physics and engineering dealing with heat, work, temperature, and their relations to energy, entropy, and physical properties of matter.',
    definition_ar:
      'فَرْعٌ مِنَ الْهَنْدَسَةِ وَالْفِيزْيَاءِ يَدْرُسُ الْعَلَاقَةَ بَيْنَ الْحَرَارَةِ وَالشُّغْلِ وَالطَّاقَةِ وَالْإِنْتْرُوبِيَا فِي الْأَنْظِمَةِ الْمَادِّيَّةِ.',
    detailed_explanation:
      'Governed by four fundamental laws underpinning turbine power generation, refrigeration cycles, and chemical reactors.',
    example_en:
      'The second law of thermodynamics limits the maximum theoretical efficiency of any heat engine.',
    example_ar:
      'يُحَدِّدُ الْقَانُونُ الثَّانِي لِلدِّينَامِيكَا الْحَرَارِيَّةِ الْحَدَّ الْأَقْصَى لِكَفَاءَةِ أَيِّ مُحَرِّكٍ حَرَارِيٍّ.',
    synonyms_en: ['thermal mechanics'],
    synonyms_ar: ['التَّحْرِيكُ الْحَرَارِيُّ'],
    usage_notes: 'Arab academies use both «التَّحْرِيكُ الْحَرَارِيُّ» and «الدِّينَامِيكَا الْحَرَارِيَّةُ» in engineering curricula.',
    source_reference: 'Union of Arab Engineers Technical Glossary',
    verified_at: '2026-12-08',
    review_status: 'approved',
  },
  {
    id: 'spec-eng-2',
    slug: 'engineering-structural-load',
    category: 'Engineering',
    discipline: 'Engineering',
    subcategory: 'Civil & Structural Engineering',
    term_scope: 'specialized',
    english_term: 'Structural load',
    english_meanings: ['Design load', 'Applied force'],
    arabic_term: 'الْحِمْلُ الْإِنْشَائِيُّ',
    transliteration: 'al-ḥiml al-inshāʾī',
    multilingual_equivalents: {
      fr: 'Charge structurelle',
      es: 'Carga estructural',
    },
    part_of_speech: 'noun phrase',
    definition_en:
      'Any static or dynamic force, deformation, or acceleration applied to structural components that a building or bridge must safely resist.',
    definition_ar:
      'الْقُوَى السَّاكِنَةُ أَوِ الْمُتَحَرِّكَةُ الْمُؤَثِّرَةُ فِي الْعَنَاصِرِ الْإِنْشَائِيَّةِ وَالَّتِي يَجِبُ أَنْ يَتَحَمَّلَهَا الْمَبْنَى أَوِ الْجِسْرُ بِأَمَانٍ.',
    detailed_explanation:
      'Categorized into dead loads (الْأَحْمَالُ الْمَيِّتَةُ), live loads (الْأَحْمَالُ الْحَيَّةُ), wind loads, and seismic loads.',
    example_en:
      'Civil engineers calculate dead and seismic structural loads before sizing reinforced concrete columns.',
    example_ar:
      'يَحْسُبُ الْمُهَنْدِسُونَ الْمَدَنِيُّونَ الْأَحْمَالَ الْإِنْشَائِيَّةَ الْمَيِّتَةَ وَالزِّلْزَالِيَّةَ قَبْلَ تَحْدِيدِ أَبْعَادِ الْأَعْمِدَةِ الْخَرَسَانِيَّةِ.',
    usage_notes: 'Note careful diacritic: حِمْل (weight/load) vs. حَمْل (carrying/pregnancy).',
    source_reference: 'Arab Unified Building Code & Civil Engineering Lexicon',
    verified_at: '2026-12-08',
    review_status: 'approved',
  },
  {
    id: 'spec-eng-3',
    slug: 'engineering-finite-element-analysis',
    category: 'Engineering',
    discipline: 'Engineering',
    subcategory: 'Civil & Structural Engineering',
    term_scope: 'specialized',
    english_term: 'Finite element analysis',
    english_meanings: ['FEA', 'Computational stress simulation'],
    arabic_term: 'تَحْلِيلُ الْعَنَاصِرِ الْمَحْدُودَةِ',
    transliteration: 'taḥlīl al-ʿanāṣir al-maḥdūda',
    multilingual_equivalents: {
      fr: 'Analyse par éléments finis',
      es: 'Análisis por elementos finitos',
    },
    part_of_speech: 'noun phrase',
    definition_en:
      'A numerical simulation technique dividing a complex geometry into discrete mesh elements to solve differential equations for stress, heat, or fluid flow.',
    definition_ar:
      'تَقْنِيَةُ مُحَاكَاةٍ عَدَدِيَّةٍ تُقَسِّمُ الْأَجْسَامَ الْهَنْدَسِيَّةَ إِلَى شَبَكَةِ عَنَاصِرَ دَقِيقَةٍ لِحِسَابِ الْإِجْهَادِ أَوِ الْحَرَارَةِ أَوِ التَّدَفُّقِ.',
    detailed_explanation:
      'Essential in aerospace, mechanical, and structural design prior to physical prototyping.',
    example_en:
      'Finite element analysis identified high stress concentrations near the turbine flange.',
    example_ar:
      'كَشَفَ تَحْلِيلُ الْعَنَاصِرِ الْمَحْدُودَةِ عَنْ تَرَكُّزٍ عَالٍ لِلْإِجْهَادِ قُرْبَ شَفَّةِ التُّورْبِينِ.',
    usage_notes: 'Standardized across Arab mechanical and aerospace engineering departments.',
    source_reference: 'Arabization Coordination Bureau (Rabat) Engineering Dictionary',
    verified_at: '2026-12-08',
    review_status: 'approved',
  },
  {
    id: 'spec-eng-4',
    slug: 'engineering-feedback-control-system',
    category: 'Engineering',
    discipline: 'Engineering',
    subcategory: 'Electrical & Semiconductors',
    term_scope: 'specialized',
    english_term: 'Control system',
    english_meanings: ['Closed-loop automation system'],
    arabic_term: 'نِظَامُ التَّحَكُّمِ الْآلِيِّ',
    transliteration: 'niẓām at-taḥakkum al-ālī',
    multilingual_equivalents: {
      fr: 'Système de commande automatique',
      es: 'Sistema de control automático',
    },
    part_of_speech: 'noun phrase',
    definition_en:
      'An engineered assembly of sensors, controllers, and actuators that regulates the behavior of a physical system to achieve a desired output.',
    definition_ar:
      'مَنْظُومَةٌ هَنْدَسِيَّةٌ تَضُمُّ مُسْتَشْعِرَاتٍ وَمُتَحَكِّمَاتٍ وَمُشَغِّلَاتٍ لِضَبْطِ أَدَاءِ النِّظَامِ وَبُلُوغِ الْمُخْرَجَاتِ الْمَطْلُوبَةِ.',
    detailed_explanation:
      'Includes open-loop (الحلقة المفتوحة) and closed-loop PID feedback architectures (الحلقة المغلقة).',
    example_en:
      'Closed-loop feedback keeps the voltage stable in automated industrial control systems.',
    example_ar:
      'يُحَافِظُ التَّحَكُّمُ ذُو الْحَلْقَةِ الْمُغْلَقَةِ عَلَى اسْتِقْرَارِ الْجُهْدِ فِي أَنْظِمَةِ التَّحَكُّمِ الْآلِيِّ الصِّنَاعِيَّةِ.',
    usage_notes: 'Used throughout electrical, mechatronic, and chemical process engineering.',
    source_reference: 'IEEE / Arab Electrical Engineering Reference Terms',
    verified_at: '2026-12-08',
    review_status: 'approved',
  },

  // 6. Social Sciences
  {
    id: 'spec-soc-1',
    slug: 'social-sciences-social-stratification',
    category: 'Social Sciences',
    discipline: 'Social Sciences',
    subcategory: 'Sociology & Social Structure',
    term_scope: 'specialized',
    english_term: 'Social stratification',
    english_meanings: ['Socioeconomic hierarchy'],
    arabic_term: 'التَّدَرُّجُ الِاجْتِمَاعِيُّ',
    transliteration: 'at-tadarruj al-ijtimāʿī',
    multilingual_equivalents: {
      fr: 'Stratification sociale',
      es: 'Estratificación social',
    },
    part_of_speech: 'noun phrase',
    definition_en:
      'A society’s structured categorization of groups into socioeconomic tiers based on wealth, education, occupation, and institutional power.',
    definition_ar:
      'تَقْسِيمُ الْمُجْتَمَعِ إِلَى طَبَقَاتٍ وَفِئَاتٍ مُتَفَاوِتَةٍ تَبَعًا لِلثَّرْوَةِ وَالتَّعْلِيمِ وَالْمَكَانَةِ الْمِهْنِيَّةِ وَالنُّفُوذِ.',
    detailed_explanation:
      'Contrasts with social mobility (الحَرَاكُ الِاجْتِمَاعِيُّ), which measures movement across strata between or within generations.',
    example_en:
      'Sociological surveys examine how educational access shapes intergenerational social stratification.',
    example_ar:
      'تَدْرُسُ الْمُسُوحُ الِاجْتِمَاعِيَّةُ أَثَرَ إِتَاحَةِ التَّعْلِيمِ فِي تَشْكِيلِ التَّدَرُّجِ الِاجْتِمَاعِيِّ عَبْرَ الْأَجْيَالِ.',
    synonyms_en: ['class hierarchy'],
    synonyms_ar: ['الطَّبَقِيَّةُ الِاجْتِمَاعِيَّةُ'],
    usage_notes: '«التَّدَرُّجُ الِاجْتِمَاعِيُّ» is neutral and analytical in sociological scholarship.',
    source_reference: 'UNESCO Social Sciences Arabic Terminology Dictionary',
    verified_at: '2026-12-08',
    review_status: 'approved',
  },
  {
    id: 'spec-soc-2',
    slug: 'social-sciences-qualitative-research',
    category: 'Social Sciences',
    discipline: 'Social Sciences',
    subcategory: 'Research Methodology',
    term_scope: 'specialized',
    english_term: 'Qualitative research',
    english_meanings: ['Interpretive empirical inquiry'],
    arabic_term: 'الْبَحْثُ النَّوْعِيُّ',
    transliteration: 'al-baḥth an-nawʿī',
    multilingual_equivalents: {
      fr: 'Recherche qualitative',
      es: 'Investigación cualitativa',
    },
    part_of_speech: 'noun phrase',
    definition_en:
      'An empirical research methodology collecting and analyzing non-numerical data such as interviews, field observations, and texts to interpret lived social meaning.',
    definition_ar:
      'مَنْهَجٌ بَحْثِيٌّ يَجْمَعُ وَيُحَلِّلُ الْبَيَانَاتِ غَيْرَ الرَّقْمِيَّةِ كَالْمُقَابَلَاتِ وَالْمُلَاحَظَةِ الْمَيْدَانِيَّةِ لِفَهْمِ الظَّوَاهِرِ الِاجْتِمَاعِيَّةِ بِعُمْقٍ.',
    detailed_explanation:
      'Often paired with quantitative methods (الْبَحْثُ الْكَمِّيُّ) in mixed-methods social science designs.',
    example_en:
      'The anthropologists used qualitative research interviews across rural cooperatives.',
    example_ar:
      'اعْتَمَدَ الْبَاحِثُونَ الْأَنْثْرُوبُولُوجِيُّونَ عَلَى مُقَابَلَاتِ الْبَحْثِ النَّوْعِيِّ فِي التَّعَاوُنِيَّاتِ الرِّيفِيَّةِ.',
    synonyms_en: ['qualitative inquiry'],
    synonyms_ar: ['الْبَحْثُ الْكَيْفِيُّ'],
    usage_notes: '«الْبَحْثُ النَّوْعِيُّ» and «الْبَحْثُ الْكَيْفِيُّ» are both accepted academic equivalents opposite «الْبَحْثُ الْكَمِّيُّ».',
    source_reference: 'Arab Sociological Association Methodological Glossary',
    verified_at: '2026-12-08',
    review_status: 'approved',
  },
  {
    id: 'spec-soc-3',
    slug: 'social-sciences-ethnography',
    category: 'Social Sciences',
    discipline: 'Social Sciences',
    subcategory: 'Anthropology & Culture',
    term_scope: 'specialized',
    english_term: 'Ethnography',
    english_meanings: ['Cultural field description'],
    arabic_term: 'الْإِثْنُوغْرَافِيَا',
    transliteration: 'al-ithnūghrāfiyā',
    multilingual_equivalents: {
      fr: 'Ethnographie',
      es: 'Etnografía',
    },
    part_of_speech: 'noun',
    definition_en:
      'The systematic field study of communities, customs, and social practices through sustained participant observation.',
    definition_ar:
      'الدِّرَاسَةُ الْمَيْدَانِيَّةُ الْمَنْهَجِيَّةُ لِلْمُجْتَمَعَاتِ وَعَادَاتِهَا وَمُمَارَسَاتِهَا الثَّقَافِيَّةِ عَبْرَ الْمُلَاحَظَةِ بِالْمُشَارَكَةِ.',
    detailed_explanation:
      'Also referred to descriptively as «عِلْمُ وَصْفِ الشُّعُوبِ وَالثَّقَافَاتِ» in classical Arab anthropology texts.',
    example_en:
      'Urban ethnography documents how neighborhood markets anchor informal mutual support.',
    example_ar:
      'تُوَثِّقُ الْإِثْنُوغْرَافِيَا الْحَضَرِيَّةُ دَوْرَ الْأَسْوَاقِ الْمَحَلِّيَّةِ فِي تَعْزِيزِ التَّكَافُلِ الِاجْتِمَاعِيِّ.',
    synonyms_en: ['descriptive anthropology'],
    synonyms_ar: ['وَصْفُ الثَّقَافَاتِ'],
    usage_notes: 'Transliterated «الإثنوغرافيا» is standard across peer-reviewed Arab sociology journals.',
    source_reference: 'Encyclopedia of Social Sciences (Arabic Academy Edition)',
    verified_at: '2026-12-08',
    review_status: 'approved',
  },
  {
    id: 'spec-soc-4',
    slug: 'social-sciences-social-cohesion',
    category: 'Social Sciences',
    discipline: 'Social Sciences',
    subcategory: 'Sociology & Social Structure',
    term_scope: 'specialized',
    english_term: 'Social cohesion',
    english_meanings: ['Civic solidarity', 'Community solidarity'],
    arabic_term: 'التَّمَاسُكُ الِاجْتِمَاعِيُّ',
    transliteration: 'at-tamāsuk al-ijtimāʿī',
    multilingual_equivalents: {
      fr: 'Cohésion sociale',
      es: 'Cohesión social',
    },
    part_of_speech: 'noun phrase',
    definition_en:
      'The strength of trust, shared belonging, and institutional solidarity connecting individuals and groups within a pluralistic society.',
    definition_ar:
      'قُوَّةُ الرَّوَابِطِ وَالثِّقَةِ الْمُتَبَادَلَةِ وَالِانْتِمَاءِ الْمُشْتَرَكِ الَّتِي تَصُونُ تَضَامُنَ الْمُجْتَمَعِ وَاسْتِقْرَارَهُ.',
    detailed_explanation:
      'Echoes Ibn Khaldun’s classical concept of social solidarity (العَصَبِيَّةُ / العُمْرَانُ البَشَرِيُّ) in modern empirical policy frameworks.',
    example_en:
      'Equitable public services strengthen long-term social cohesion in diverse cities.',
    example_ar:
      'يُعَزِّزُ تَكَافُؤُ الْخَدَمَاتِ الْعَامَّةِ التَّمَاسُكَ الِاجْتِمَاعِيَّ الْمُسْتَدَامَ فِي الْمُدُنِ الْمُتَنَوِّعَةِ.',
    usage_notes: 'Standardized across UNDP and ESCWA Arabic development reports.',
    source_reference: 'UN ESCWA Arabic Social Policy Terminology',
    verified_at: '2026-12-08',
    review_status: 'approved',
  },

  // 7. Law / Economics / Tech / Islamic flagship multilingual enrichments
  {
    id: 'spec-law-1',
    slug: 'law-burden-of-proof',
    category: 'Law',
    discipline: 'Law',
    subcategory: 'Legal Principles',
    term_scope: 'specialized',
    english_term: 'Burden of proof',
    english_meanings: ['Onus of proof'],
    arabic_term: 'عِبْءُ الْإِثْبَاتِ',
    transliteration: 'ʿibʾ al-ithbāt',
    multilingual_equivalents: {
      fr: 'Charge de la preuve',
      es: 'Carga de la prueba',
    },
    part_of_speech: 'noun phrase',
    definition_en:
      'The legal obligation imposed on a party in litigation to produce sufficient evidence proving a disputed allegation or fact.',
    definition_ar:
      'الِالْتِزَامُ الْقَانُونِيُّ الَّذِي يَقَعُ عَلَى عَاتِقِ أَحَدِ أَطْرَافِ الدَّعْوَى لِتَقْدِيمِ الدَّلِيلِ الْكَافِي عَلَى صِحَّةِ ادِّعَائِهِ.',
    detailed_explanation:
      'Grounded in the classical maxim “The burden of proof rests upon the claimant” (الْبَيِّنَةُ عَلَى مَنِ ادَّعَى).',
    example_en:
      'In criminal proceedings, the burden of proof lies with the public prosecution.',
    example_ar:
      'فِي الدَّعَاوَى الْجِنَائِيَّةِ يَقَعُ عِبْءُ الْإِثْبَاتِ عَلَى عَاتِقِ النِّيَابَةِ الْعَامَّةِ.',
    usage_notes: 'Universal across civil law and Sharia procedural codes.',
    source_reference: 'Faruqi’s Law Dictionary & Arab Civil Procedure Codes',
    verified_at: '2026-12-08',
    review_status: 'approved',
  },
  {
    id: 'spec-eco-1',
    slug: 'economics-and-business-fiscal-policy',
    category: 'Economics and Business',
    discipline: 'Economics and Business',
    subcategory: 'Economics',
    term_scope: 'specialized',
    english_term: 'Fiscal policy',
    english_meanings: ['Public budget and taxation policy'],
    arabic_term: 'السِّيَاسَةُ الْمَالِيَّةُ',
    transliteration: 'as-siyāsa al-māliyya',
    multilingual_equivalents: {
      fr: 'Politique budgétaire',
      es: 'Política fiscal',
    },
    part_of_speech: 'noun phrase',
    definition_en:
      'Government use of public expenditure and taxation levels to influence aggregate demand, employment, and macroeconomic stability.',
    definition_ar:
      'تَوْظِيفُ الْحُكُومَةِ لِلْإِنْفَاقِ الْعَامِّ وَالضَّرَائِبِ لِلتَّأْثِيرِ فِي الطَّلَبِ الْكُلِّيِّ وَالتَّوْظِيفِ وَالِاسْتِقْرَارِ الِاقْتِصَادِيِّ.',
    detailed_explanation:
      'Operates alongside monetary policy (السِّيَاسَةُ النَّقْدِيَّةُ), which is managed by the central bank.',
    example_en:
      'Counter-cyclical fiscal policy supports infrastructure investment during economic slowdowns.',
    example_ar:
      'تَدْعَمُ السِّيَاسَةُ الْمَالِيَّةُ الْمُضَادَّةُ لِلدَّوْرَاتِ الِاقْتِصَادِيَّةِ الِاسْتِثْمَارَ فِي الْبِنْيَةِ التَّحْتِيَّةِ أَثْنَاءَ التَّبَاطُؤِ.',
    usage_notes: 'Do not confuse «السِّيَاسَةُ الْمَالِيَّةُ» (fiscal policy — Treasury/Finance Ministry) with «السِّيَاسَةُ النَّقْدِيَّةُ» (monetary policy — Central Bank).',
    source_reference: 'IMF Arabic Macroeconomic Glossary',
    verified_at: '2026-12-08',
    review_status: 'approved',
  },
  {
    id: 'spec-tech-1',
    slug: 'technology-and-artificial-intelligence-large-language-model',
    category: 'Technology and Artificial Intelligence',
    discipline: 'Technology and Artificial Intelligence',
    subcategory: 'Artificial Intelligence',
    term_scope: 'specialized',
    english_term: 'Large language model',
    english_meanings: ['LLM', 'Foundation language model'],
    arabic_term: 'نَمُوذَجُ اللُّغَةِ الْكَبِيرُ',
    transliteration: 'namūdhaj al-lugha al-kabīr',
    multilingual_equivalents: {
      fr: 'Grand modèle de langage',
      es: 'Modelo extenso de lenguaje',
    },
    part_of_speech: 'noun phrase',
    definition_en:
      'A neural network trained on massive text corpora to model linguistic probability distributions, reason across context, and generate structured text.',
    definition_ar:
      'نَمُوذَجُ تَعَلُّمٍ عَمِيقٍ مُدَرَّبٌ عَلَى مَدَوَّنَاتٍ نَصِّيَّةٍ ضَخْمَةٍ لِفَهْمِ السِّيَاقِ اللُّغَوِيِّ وَتَوْلِيدِ النُّصُوصِ وَالتَّحْلِيلِ.',
    detailed_explanation:
      'Built on transformer self-attention architectures (بِنْيَةُ الْمُحَوِّلَاتِ) and evaluated on multilingual precision and factual grounding.',
    example_en:
      'Domain-grounded terminology databases reduce hallucination in large language model outputs.',
    example_ar:
      'تُقَلِّلُ قَوَاعِدُ الْمُصْطَلَحَاتِ الْمُوَثَّقَةُ مِنَ الْأَخْطَاءِ فِي مُخْرَجَاتِ نَمَاذِجِ اللُّغَةِ الْكَبِيرَةِ.',
    synonyms_en: ['foundation model'],
    synonyms_ar: ['النَّمُوذَجُ اللُّغَوِيُّ الضَّخْمُ'],
    usage_notes: 'Plural form: نَمَاذِجُ اللُّغَةِ الْكَبِيرَةُ.',
    source_reference: 'Saudi Data & AI Authority (SDAIA) Arabic AI Lexicon',
    verified_at: '2026-12-08',
    review_status: 'approved',
  },
  {
    id: 'spec-isl-1',
    slug: 'islamic-studies-maqasid-al-shariah',
    category: 'Islamic Studies',
    discipline: 'Islamic Studies',
    subcategory: 'Jurisprudence',
    term_scope: 'specialized',
    english_term: 'Higher objectives of Islamic law (Maqasid al-Shariah)',
    english_meanings: ['Maqasid al-Shariah', 'Purposes of Islamic jurisprudence'],
    arabic_term: 'مَقَاصِدُ الشَّرِيعَةِ',
    transliteration: 'maqāṣid ash-sharīʿa',
    multilingual_equivalents: {
      fr: 'Finalités supérieures de la charia (Maqasid)',
      es: 'Objetivos superiores de la ley islámica',
    },
    part_of_speech: 'noun phrase',
    definition_en:
      'The overarching ethical objectives and public interests that Islamic legal rulings seek to preserve, classically encompassing faith, life, intellect, lineage, and property.',
    definition_ar:
      'الْغَايَاتُ وَالْحِكَمُ الْكُلِّيَّةُ الَّتِي تَسْعَى الْأَحْكَامُ الشَّرْعِيَّةُ إِلَى تَحْقِيقِهَا وَحِفْظِهَا، وَفِي مُقَدِّمَتِهَا الضَّرُورِيَّاتُ الْخَمْسُ.',
    detailed_explanation:
      'Systematized by jurists such as al-Juwayni, al-Ghazali, and al-Shatibi into necessities (الضَّرُورِيَّاتُ), needs (الْحَاجِيَّاتُ), and refinements (التَّحْسِينِيَّاتُ).',
    example_en:
      'Contemporary bioethics councils apply Maqasid al-Shariah when evaluating novel medical procedures.',
    example_ar:
      'تَسْتَنِدُ الْمَجَامِعُ الْفِقْهِيَّةُ الْمُعَاصِرَةُ إِلَى مَقَاصِدِ الشَّرِيعَةِ عِنْدَ دِرَاسَةِ النَّوَازِلِ الطِّبِّيَّةِ الْحَدِيثَةِ.',
    usage_notes: 'Core methodological pillar in Islamic jurisprudence (أُصُولُ الْفِقْهِ).',
    source_reference: 'International Islamic Fiqh Academy (OIC) Terminology Standard',
    verified_at: '2026-12-08',
    review_status: 'approved',
  },
];
