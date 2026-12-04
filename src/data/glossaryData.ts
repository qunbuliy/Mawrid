import { CategoryMeta, TermEntry } from '../types/glossary.ts';

export const CATEGORY_LIST: CategoryMeta[] = [
  {
    name: 'Football',
    name_ar: 'كُرَةُ الْقَدَمِ',
    name_fr: 'Football',
    name_es: 'Fútbol',
    description: {
      en: 'Tactics, officiating, match commentary, and pitch terminology.',
      ar: 'التكتيكات والتحكيم والتعليق الرياضي ومصطلحات الملعب.',
      fr: 'Tactiques, arbitrage, commentaires sportifs et lexique du terrain.',
      es: 'Tácticas, arbitraje, narración deportiva y terminología del campo.',
    },
  },
  {
    name: 'Journalism',
    name_ar: 'الصِّحَافَةُ',
    name_fr: 'Journalisme',
    name_es: 'Periodismo',
    description: {
      en: 'Newsroom reporting, editorial standards, and broadcast media.',
      ar: 'التحرير الصحفي والمعايير المهنية والإعلام المرئي والمسموع.',
      fr: 'Rédaction, déontologie éditoriale et médias audiovisuels.',
      es: 'Redacción periodística, ética editorial y medios audiovisuales.',
    },
  },
  {
    name: 'Education',
    name_ar: 'التَّعْلِيمُ',
    name_fr: 'Éducation',
    name_es: 'Educación',
    description: {
      en: 'Pedagogy, academic institutions, assessment, and curricula.',
      ar: 'طرائق التدريس والمؤسسات الأكاديمية والتقويم والمناهج.',
      fr: 'Pédagogie, établissements académiques, évaluation et programmes.',
      es: 'Pedagogía, instituciones académicas, evaluación y planes de estudio.',
    },
  },
  {
    name: 'Law',
    name_ar: 'الْقَانُونُ',
    name_fr: 'Droit',
    name_es: 'Derecho',
    description: {
      en: 'Constitutional principles, courts, contracts, and legal procedure.',
      ar: 'المبادئ الدستورية والمحاكم والعقود والإجراءات القضائية.',
      fr: 'Principes constitutionnels, tribunaux, contrats et procédure.',
      es: 'Principios constitucionales, tribunales, contratos y procedimiento.',
    },
  },
  {
    name: 'Health',
    name_ar: 'الصِّحَّةُ',
    name_fr: 'Santé',
    name_es: 'Salud',
    description: {
      en: 'Clinical care, diagnostics, public health, and pharmacology.',
      ar: 'الرعاية السريرية والتشخيص والصحة العامة وعلم الأدوية.',
      fr: 'Soins cliniques, diagnostic, santé publique et pharmacologie.',
      es: 'Atención clínica, diagnóstico, salud pública y farmacología.',
    },
  },
  {
    name: 'Technology',
    name_ar: 'التِّقْنِيَّةُ',
    name_fr: 'Technologie',
    name_es: 'Tecnología',
    description: {
      en: 'Software engineering, cybersecurity, networks, and computing.',
      ar: 'هندسة البرمجيات والأمن السيبراني والشبكات والحوسبة.',
      fr: 'Génie logiciel, cybersécurité, réseaux et informatique.',
      es: 'Ingeniería de software, ciberseguridad, redes y computación.',
    },
  },
];

export const STARTER_TERMS: TermEntry[] = [
  // ===================== FOOTBALL (10) =====================
  {
    id: 'fb-1',
    slug: 'football-offside',
    english_term: 'Offside',
    arabic_term: 'التَّسَلُّلُ',
    transliteration: 'at-tasallul',
    part_of_speech: 'noun',
    category: 'Football',
    definition_en:
      "A rule infraction occurring when an attacking player is nearer to the opponent's goal line than both the ball and the second-last opponent when the ball is played.",
    definition_ar:
      'مُخَالَفَةٌ تَقَعُ عِنْدَمَا يَكُونُ اللَّاعِبُ الْمُهَاجِمُ أَقْرَبَ إِلَى خَطِّ مَرْمَى الْخَصْمِ مِنَ الْكُرَةِ وَمِنْ ثَانِي آخِرِ مُدَافِعٍ لَحْظَةَ تَمْرِيرِ الْكُرَةِ.',
    example_en: 'The referee disallowed the goal after VAR confirmed the striker was offside.',
    example_ar: 'أَلْغَى الْحَكَمُ الْهَدَفَ بَعْدَ أَنْ أَكَّدَتْ تَقْنِيَةُ الْفِيدْيُو وُقُوعَ الْمُهَاجِمِ فِي مَوْقِعِ التَّسَلُّلِ.',
    synonyms_en: ['offside position', 'offside trap'],
    synonyms_ar: ['مَوْقِعُ التَّسَلُّلِ', 'مَصْيَدَةُ التَّسَلُّلِ'],
    idioms: [
      {
        en: 'Caught in the offside trap',
        ar: 'وَقَعَ فِي مَصْيَدَةِ التَّسَلُّلِ',
        transliteration: 'waqaʿa fī maṣyadati t-tasallul',
      },
    ],
    usage_notes:
      'MSA uses «التَّسَلُّلُ» across all official FIFA Arabic broadcasts. In informal Egyptian and Levantine speech, fans sometimes borrow «أُوفْسَايْد» (ofsayd).',
    review_status: 'approved',
  },
  {
    id: 'fb-2',
    slug: 'football-penalty-kick',
    english_term: 'Penalty kick',
    arabic_term: 'رَكْلَةُ جَزَاءٍ',
    transliteration: 'raklatu jazāʾ',
    part_of_speech: 'noun phrase',
    category: 'Football',
    definition_en:
      'A direct free kick awarded to the attacking team from the penalty spot when a foul is committed inside the penalty area.',
    definition_ar:
      'رَكْلَةٌ حُرَّةٌ مُبَاشِرَةٌ تُحْتَسَبُ لِلْفَرِيقِ الْمُهَاجِمِ مِنْ نُقْطَةِ الْجَزَاءِ عِنْدَ ارْتِكَابِ مُخَالَفَةٍ دَاخِلَ مِنْطَقَةِ الْجَزَاءِ.',
    example_en: 'The captain calmly converted the penalty kick in the final minute.',
    example_ar: 'سَدَّدَ قَائِدُ الْفَرِيقِ رَكْلَةَ الْجَزَاءِ بِهُدُوءٍ فِي الدَّقِيقَةِ الْأَخِيرَةِ.',
    synonyms_en: ['spot kick'],
    synonyms_ar: ['ضَرْبَةُ جَزَاءٍ'],
    idioms: [],
    usage_notes:
      'Both «رَكْلَةُ جَزَاءٍ» (preferred in formal Gulf and pan-Arab commentary) and «ضَرْبَةُ جَزَاءٍ» are standard MSA; Egyptian colloquial frequently uses «بِلَنْتِي» (belanti).',
    review_status: 'approved',
  },
  {
    id: 'fb-3',
    slug: 'football-clean-sheet',
    english_term: 'Clean sheet',
    arabic_term: 'شِبَاكٌ نَظِيفَةٌ',
    transliteration: 'shibāk naẓīfa',
    part_of_speech: 'noun phrase',
    category: 'Football',
    definition_en:
      'Completing a match without conceding a single goal to the opposing team.',
    definition_ar:
      'إِنْهَاءُ الْمُبَارَاةِ دُونَ أَنْ يَسْتَقْبِلَ مَرْمَى الْفَرِيقِ أَيَّ هَدَفٍ مِنَ الْخَصْمِ.',
    example_en: 'The goalkeeper kept his fifth consecutive clean sheet this season.',
    example_ar: 'حَافَظَ حَارِسُ الْمَرْمَى عَلَى شِبَاكِهِ نَظِيفَةً لِلْمُبَارَاةِ الْخَامِسَةِ عَلَى التَّوَالِي هَذَا الْمَوْسِمَ.',
    synonyms_en: ['shutout'],
    synonyms_ar: ['عَدَمُ اسْتِقْبَالِ أَهْدَافٍ'],
    idioms: [
      {
        en: 'Keep a clean sheet',
        ar: 'حَافَظَ عَلَى نَظَافَةِ شِبَاكِهِ',
        transliteration: 'ḥāfaẓa ʿalā naẓāfati shibākih',
      },
    ],
    usage_notes:
      'Sports journalism uses the idiomatic «شِبَاكٌ نَظِيفَةٌ» rather than literal paper-sheet wording.',
    review_status: 'approved',
  },
  {
    id: 'fb-4',
    slug: 'football-through-ball',
    english_term: 'Through ball',
    arabic_term: 'تَمْرِيرَةٌ بَيْنِيَّةٌ',
    transliteration: 'tamrīra bayniyya',
    part_of_speech: 'noun phrase',
    category: 'Football',
    definition_en:
      'A penetrating pass played between two defenders into open space for a teammate to run onto.',
    definition_ar:
      'تَمْرِيرَةٌ حَاسِمَةٌ تُلْعَبُ بَيْنَ مُدَافِعَيْنِ نَحْوَ مِسَاحَةٍ خَالِيَةٍ لِيَنْطَلِقَ نَحْوَهَا الزَّمِيلُ.',
    example_en: 'Her incisive through ball split the entire back four.',
    example_ar: 'شَقَّتْ تَمْرِيرَتُهَا الْبَيْنِيَّةُ الْمُتْقَنَةُ خَطَّ الدِّفَاعِ بِأَكْمَلِهِ.',
    synonyms_en: ['splitting pass'],
    synonyms_ar: ['تَمْرِيرَةٌ فِي الْعُمْقِ'],
    idioms: [],
    usage_notes:
      '«بَيْنِيَّةٌ» derives from «بَيْنَ» (between), neatly capturing the ball passing between defenders.',
    review_status: 'needs_review',
  },
  {
    id: 'fb-5',
    slug: 'football-corner-kick',
    english_term: 'Corner kick',
    arabic_term: 'رَكْلَةٌ رُكْنِيَّةٌ',
    transliteration: 'rakla rukniyya',
    part_of_speech: 'noun phrase',
    category: 'Football',
    definition_en:
      'A restart of play from the corner arc awarded to the attacking team after the ball crosses the goal line last touched by a defender.',
    definition_ar:
      'رَكْلَةٌ تُنَفَّذُ مِنْ زَاوِيَةِ الْمَلْعَبِ لِصَالِحِ الْفَرِيقِ الْمُهَاجِمِ بَعْدَ خُرُوجِ الْكُرَةِ مِنْ خَطِّ الْمَرْمَى بِلَمْسٍ مِنْ مُدَافِعٍ.',
    example_en: 'The centre-back headed the ball home directly from the corner kick.',
    example_ar: 'أَسْكَنَ قَلْبُ الدِّفَاعِ الْكُرَةَ الشِّبَاكَ بِرَأْسِهِ مُبَاشَرَةً مِنَ الرَّكْلَةِ الرُّكْنِيَّةِ.',
    synonyms_en: ['corner'],
    synonyms_ar: ['ضَرْبَةٌ رُكْنِيَّةٌ', 'رُكْنِيَّةٌ'],
    idioms: [],
    usage_notes:
      'Often shortened in commentary to «رُكْنِيَّةٌ» in MSA or «كُورْنَر» in casual Egyptian and Maghrebi speech.',
    review_status: 'approved',
  },
  {
    id: 'fb-6',
    slug: 'football-counter-attack',
    english_term: 'Counter-attack',
    arabic_term: 'هَجْمَةٌ مُرْتَدَّةٌ',
    transliteration: 'hajma murtadda',
    part_of_speech: 'noun phrase',
    category: 'Football',
    definition_en:
      'A rapid offensive transition launched immediately after regaining possession from the opponent.',
    definition_ar:
      'انْطِلَاقَةٌ هُجُومِيَّةٌ سَرِيعَةٌ تَبْدَأُ فَوْرَ اسْتِعَادَةِ الْكُرَةِ مِنَ الْفَرِيقِ الْمُنَافِسِ.',
    example_en: 'They absorbed pressure for seventy minutes and struck on a clinical counter-attack.',
    example_ar: 'امْتَصُّوا الضَّغْطَ لِسَبْعِينَ دَقِيقَةً ثُمَّ سَجَّلُوا مِنْ هَجْمَةٍ مُرْتَدَّةٍ خَاطِفَةٍ.',
    synonyms_en: ['fast break'],
    synonyms_ar: ['تَحَوُّلٌ هُجُومِيٌّ سَرِيعٌ'],
    idioms: [],
    usage_notes:
      'Widely used in both MSA tactical analysis and spoken Arabic football discussions.',
    review_status: 'approved',
  },
  {
    id: 'fb-7',
    slug: 'football-stoppage-time',
    english_term: 'Stoppage time',
    arabic_term: 'الْوَقْتُ بَدَلُ الضَّائِعِ',
    transliteration: 'al-waqt badalu ḍ-ḍāʾiʿ',
    part_of_speech: 'noun phrase',
    category: 'Football',
    definition_en:
      'Additional minutes added by the referee at the end of each half to compensate for injuries, substitutions, and delays.',
    definition_ar:
      'الدَّقَائِقُ الْإِضَافِيَّةُ الَّتِي يَحْتَسِبُهَا الْحَكَمُ فِي نِهَايَةِ كُلِّ شَوْطٍ تَعْوِيضًا عَنِ التَّوَقُّفَاتِ.',
    example_en: 'The fourth official signaled six minutes of stoppage time.',
    example_ar: 'أَشَارَ الْحَكَمُ الرَّابِعُ إِلَى احْتِسَابِ سِتِّ دَقَائِقَ كَوَقْتٍ بَدَلَ ضَائِعٍ.',
    synonyms_en: ['injury time', 'added time'],
    synonyms_ar: ['الْوَقْتُ الْمُحْتَسَبُ بَدَلًا مِنَ الضَّائِعِ'],
    idioms: [],
    usage_notes:
      'Distinct from «الْوَقْتُ الْإِضَافِيُّ» (extra time played in knockout draws). Keep the two strictly separate.',
    review_status: 'approved',
  },
  {
    id: 'fb-8',
    slug: 'football-relegation',
    english_term: 'Relegation',
    arabic_term: 'الْهُبُوطُ',
    transliteration: 'al-hubūṭ',
    part_of_speech: 'noun',
    category: 'Football',
    definition_en:
      'The demotion of the lowest-ranked clubs at the end of a league season to a lower division.',
    definition_ar:
      'انْتِقَالُ الْفِرَقِ الَّتِي تَحْتَلُّ الْمَرَاكِزَ الْأَخِيرَةَ فِي نِهَايَةِ الْمَوْسِمِ إِلَى دَرَجَةٍ أَدْنَى.',
    example_en: 'Two late victories saved the club from relegation.',
    example_ar: 'أَنْقَذَ انْتِصَارَانِ مُتَأَخِّرَانِ النَّادِيَ مِنْ شَبَحِ الْهُبُوطِ.',
    synonyms_en: ['demotion'],
    synonyms_ar: ['النُّزُولُ إِلَى الدَّرَجَةِ الْأَدْنَى'],
    idioms: [
      {
        en: 'Relegation battle',
        ar: 'صِرَاعُ الْبَقَاءِ وَالْهُبُوطِ',
        transliteration: 'ṣirāʿu l-baqāʾi wa-l-hubūṭ',
      },
    ],
    usage_notes:
      'Its opposite is «الصُّعُودُ» (promotion). Maghrebi outlets also use «النُّزُولُ» alongside «الْهُبُوطُ».',
    review_status: 'needs_review',
  },
  {
    id: 'fb-9',
    slug: 'football-midfielder',
    english_term: 'Midfielder',
    arabic_term: 'لَاعِبُ خَطِّ الْوَسَطِ',
    transliteration: 'lāʿibu khaṭṭi l-wasaṭ',
    part_of_speech: 'noun phrase',
    category: 'Football',
    definition_en:
      'A player positioned between the defenders and forwards whose role links defense and attack.',
    definition_ar:
      'لَاعِبٌ يَتَمَرْكَزُ بَيْنَ خَطَّيِ الدِّفَاعِ وَالْهُجُومِ لِرَبْطِ اللَّعِبِ وَالِاسْتِحْوَاذِ عَلَى الْكُرَةِ.',
    example_en: 'The holding midfielder dictated the tempo throughout the match.',
    example_ar: 'تَحَكَّمَ لَاعِبُ خَطِّ الْوَسَطِ الدِّفَاعِيُّ فِي إِيقَاعِ اللَّعِبِ طَوَالَ الْمُبَارَاةِ.',
    synonyms_en: ['central midfielder'],
    synonyms_ar: ['مُتَوَسِّطُ الْمَيْدَانِ'],
    idioms: [],
    usage_notes:
      'North African (Moroccan, Algerian, Tunisian) sports press often prefers «مُتَوَسِّطُ الْمَيْدَانِ» (calqued from French milieu de terrain).',
    review_status: 'approved',
  },
  {
    id: 'fb-10',
    slug: 'football-aggregate-score',
    english_term: 'Aggregate score',
    arabic_term: 'مَجْمُوعُ الْمُبَارَاتَيْنِ',
    transliteration: 'majmūʿu l-mubārātayn',
    part_of_speech: 'noun phrase',
    category: 'Football',
    definition_en:
      'The combined total of goals scored by each team across both legs of a two-legged knockout tie.',
    definition_ar:
      'حَصِيلَةُ الْأَهْدَافِ الَّتِي يُسَجِّلُهَا كُلُّ فَرِيقٍ فِي مُبَارَاتَيِ الذَّهَابِ وَالْإِيَابِ مَعًا.',
    example_en: 'They advanced to the semifinals 4–2 on aggregate.',
    example_ar: 'تَأَهَّلُوا إِلَى نِصْفِ النِّهَائِيِّ بِفَوْزِهِمْ أَرْبَعَةَ أَهْدَافٍ مُقَابِلَ هَدَفَيْنِ فِي مَجْمُوعِ الْمُبَارَاتَيْنِ.',
    synonyms_en: ['combined score'],
    synonyms_ar: ['مَجْمُوعُ لِقَاءَيِ الذَّهَابِ وَالْإِيَابِ'],
    idioms: [],
    usage_notes:
      'Always pair with «الذَّهَابُ» (first leg) and «الْإِيَابُ» (second leg) in tournament coverage.',
    review_status: 'approved',
  },

  // ===================== JOURNALISM (10) =====================
  {
    id: 'jn-1',
    slug: 'journalism-press-release',
    english_term: 'Press release',
    arabic_term: 'بَيَانٌ صَحَفِيٌّ',
    transliteration: 'bayān ṣaḥafī',
    part_of_speech: 'noun phrase',
    category: 'Journalism',
    definition_en:
      'An official written statement issued to news media to announce a development or institutional position.',
    definition_ar:
      'تَصْرِيحٌ رَسْمِيٌّ مَكْتُوبٌ يُوَجَّهُ إِلَى وَسَائِلِ الْإِعْلَامِ لِلْإِعْلَانِ عَنْ حَدَثٍ أَوْ مَوْقِفٍ مُؤَسَّسِيٍّ.',
    example_en: 'The ministry issued a press release clarifying the new scholarship criteria.',
    example_ar: 'أَصْدَرَتِ الْوِزَارَةُ بَيَانًا صَحَفِيًّا تُوَضِّحُ فِيهِ مَعَايِيرَ الْمِنَحِ الدِّرَاسِيَّةِ الْجَدِيدَةِ.',
    synonyms_en: ['media release'],
    synonyms_ar: ['بَيَانٌ إِعْلَامِيٌّ', 'بَلَاغٌ صَحَفِيٌّ'],
    idioms: [],
    usage_notes:
      '«بَيَانٌ صَحَفِيٌّ» is standard across Mashreq and Gulf outlets; Maghrebi media also frequently uses «بَلَاغٌ صَحَفِيٌّ».',
    review_status: 'approved',
  },
  {
    id: 'jn-2',
    slug: 'journalism-investigative',
    english_term: 'Investigative journalism',
    arabic_term: 'الصِّحَافَةُ الِاسْتِقْصَائِيَّةُ',
    transliteration: 'aṣ-ṣiḥāfa al-istiqṣāʾiyya',
    part_of_speech: 'noun phrase',
    category: 'Journalism',
    definition_en:
      'In-depth reporting in which journalists systematically investigate a single topic of public interest over an extended period.',
    definition_ar:
      'نَمَطٌ صَحَفِيٌّ يَقُومُ عَلَى التَّحَرِّي الْمُعَمَّقِ وَجَمْعِ الْأَدِلَّةِ وَالْوَثَائِقِ حَوْلَ قَضَايَا تَهُمُّ الرَّأْيَ الْعَامَّ.',
    example_en: 'The investigative journalism unit spent eight months verifying public procurement records.',
    example_ar: 'قَضَتْ وَحْدَةُ الصِّحَافَةِ الِاسْتِقْصَائِيَّةِ ثَمَانِيَةَ أَشْهُرٍ فِي تَدْقِيقِ سِجِلَّاتِ الْمُشْتَرَيَاتِ الْعَامَّةِ.',
    synonyms_en: ['in-depth reporting'],
    synonyms_ar: ['التَّحْقِيقُ الصَّحَفِيُّ الْمُعَمَّقُ'],
    idioms: [],
    usage_notes:
      'From the verb «اسْتَقْصَى» (to inquire thoroughly), distinct from «التَّحْقِيقُ الْجِنَائِيُّ» (criminal investigation).',
    review_status: 'approved',
  },
  {
    id: 'jn-3',
    slug: 'journalism-editorial',
    english_term: 'Editorial',
    arabic_term: 'مَقَالٌ افْتِتَاحِيٌّ',
    transliteration: 'maqāl iftitāḥī',
    part_of_speech: 'noun phrase',
    category: 'Journalism',
    definition_en:
      'A prominent article written by the senior editors that expresses the publication’s official opinion on an issue.',
    definition_ar:
      'مَقَالٌ رَئِيسِيٌّ يُعَبِّرُ عَنِ الْمَوْقِفِ الرَّسْمِيِّ لِهَيْئَةِ تَحْرِيرِ الصَّحِيفَةِ أَوِ الْمَجَلَّةِ تُجَاهَ قَضِيَّةٍ رَاهِنَةٍ.',
    example_en: 'Sunday’s editorial called for greater transparency in municipal budgets.',
    example_ar: 'دَعَا الْمَقَالُ الِافْتِتَاحِيُّ لِيَوْمِ الْأَحَدِ إِلَى مَزِيدٍ مِنَ الشَّفَافِيَّةِ فِي مِيزَانِيَّاتِ الْبَلَدِيَّاتِ.',
    synonyms_en: ['leading article'],
    synonyms_ar: ['الِافْتِتَاحِيَّةُ'],
    idioms: [],
    usage_notes:
      'Often shortened simply to «الِافْتِتَاحِيَّةُ» in print newspapers and Arabic literary journals.',
    review_status: 'approved',
  },
  {
    id: 'jn-4',
    slug: 'journalism-breaking-news',
    english_term: 'Breaking news',
    arabic_term: 'خَبَرٌ عَاجِلٌ',
    transliteration: 'khabar ʿājil',
    part_of_speech: 'noun phrase',
    category: 'Journalism',
    definition_en:
      'Newly received information about an unfolding event judged urgent enough to interrupt regular programming or updates.',
    definition_ar:
      'نَبَأٌ فَوْرِيٌّ عَنْ حَدَثٍ جَارٍ يُبَثُّ عَلَى وَجْهِ السُّرْعَةِ لِأَهَمِّيَّتِهِ وَآنِيَّتِهِ.',
    example_en: 'Broadcasters interrupted the panel to deliver breaking news from the summit.',
    example_ar: 'قَطَعَتِ الْقَنَوَاتُ النِّقَاشَ لِبَثِّ خَبَرٍ عَاجِلٍ وَرَدَ مِنْ مَقَرِّ الْقِمَّةِ.',
    synonyms_en: ['news flash'],
    synonyms_ar: ['نَبَأٌ عَاجِلٌ', 'عَاجِلٌ'],
    idioms: [],
    usage_notes:
      'On Arabic news tickers, the single word «عَاجِلٌ» serves as the standard banner equivalent of "BREAKING".',
    review_status: 'approved',
  },
  {
    id: 'jn-5',
    slug: 'journalism-fact-checking',
    english_term: 'Fact-checking',
    arabic_term: 'تَقَصِّي الْحَقَائِقِ',
    transliteration: 'taqaṣṣī l-ḥaqāʾiq',
    part_of_speech: 'noun phrase',
    category: 'Journalism',
    definition_en:
      'The systematic verification of factual claims, figures, and visual evidence prior to or following publication.',
    definition_ar:
      'عَمَلِيَّةُ التَّحَقُّقِ الْمَنْهَجِيِّ مِنْ صِحَّةِ التَّصْرِيحَاتِ وَالْأَرْقَامِ وَالصُّوَرِ قَبْلَ نَشْرِهَا أَوْ بَعْدَهُ.',
    example_en: 'Independent fact-checking desks help curb viral misinformation during elections.',
    example_ar: 'تُسْهِمُ مَنَصَّاتُ تَقَصِّي الْحَقَائِقِ الْمُسْتَقِلَّةُ فِي الْحَدِّ مِنَ التَّضْلِيلِ الْإِعْلَامِيِّ أَثْنَاءَ الِانْتِخَابَاتِ.',
    synonyms_en: ['verification'],
    synonyms_ar: ['التَّحَقُّقُ مِنَ الْمَعْلُومَاتِ', 'تَدْقِيقُ الْحَقَائِقِ'],
    idioms: [],
    usage_notes:
      'Both «تَقَصِّي الْحَقَائِقِ» and «تَدْقِيقُ الْمَعْلُومَاتِ» are standard in Arabic journalism style guides.',
    review_status: 'needs_review',
  },
  {
    id: 'jn-6',
    slug: 'journalism-off-the-record',
    english_term: 'Off the record',
    arabic_term: 'خَارِجَ نِطَاقِ النَّشْرِ',
    transliteration: 'khārija niṭāqi n-nashr',
    part_of_speech: 'adverbial phrase',
    category: 'Journalism',
    definition_en:
      'Information shared with a reporter on condition that it will not be published or attributed to the source.',
    definition_ar:
      'مَعْلُومَاتٌ يُدْلِي بِهَا الْمَصْدَرُ لِلصَّحَفِيِّ بِشَرْطِ عَدَمِ نَشْرِهَا أَوْ نِسْبَتِهَا إِلَيْهِ.',
    example_en: 'The official agreed to provide context off the record before the briefing.',
    example_ar: 'وَافَقَ الْمَسْؤُولُ عَلَى تَقْدِيمِ إِيضَاحَاتٍ خَارِجَ نِطَاقِ النَّشْرِ قَبْلَ الْمُؤْتَمَرِ الصَّحَفِيِّ.',
    synonyms_en: ['not for attribution'],
    synonyms_ar: ['لَيْسَ لِلنَّشْرِ', 'سِرِّيٌّ غَيْرُ مُعَدٍّ لِلنَّشْرِ'],
    idioms: [],
    usage_notes:
      'Always avoid literal translation ("خارج التسجيل"); newsrooms say «خَارِجَ نِطَاقِ النَّشْرِ» or «لَيْسَ لِلنَّشْرِ».',
    review_status: 'approved',
  },
  {
    id: 'jn-7',
    slug: 'journalism-correspondent',
    english_term: 'Correspondent',
    arabic_term: 'مُرَاسِلٌ صَحَفِيٌّ',
    transliteration: 'murāsil ṣaḥafī',
    part_of_speech: 'noun phrase',
    category: 'Journalism',
    definition_en:
      'A journalist stationed in a specific city, country, or beat who files regular reports to a news organization.',
    definition_ar:
      'صَحَفِيٌّ مُقِيمٌ فِي مَدِينَةٍ أَوْ دَوْلَةٍ مُعَيَّنَةٍ يَنْقُلُ الْأَخْبَارَ وَالتَّقَارِيرَ بِانْتِظَامٍ إِلَى مُؤَسَّسَتِهِ الْإِعْلَامِيَّةِ.',
    example_en: 'Our Cairo correspondent filed an eyewitness report on the book fair.',
    example_ar: 'وَسَّعَ مُرَاسِلُنَا فِي الْقَاهِرَةِ تَغْطِيَتَهُ بِتَقْرِيرٍ مَيْدَانِيٍّ عَنْ مَعْرِضِ الْكِتَابِ.',
    synonyms_en: ['field reporter'],
    synonyms_ar: ['مَوْفُودٌ صَحَفِيٌّ'],
    idioms: [],
    usage_notes:
      '«مُرَاسِلٌ» is universal in both MSA and spoken Arabic; «مَوْفُودٌ خَاصٌّ» denotes a special envoy sent temporarily.',
    review_status: 'approved',
  },
  {
    id: 'jn-8',
    slug: 'journalism-headline',
    english_term: 'Headline',
    arabic_term: 'عُنْوَانٌ رَئِيسِيٌّ',
    transliteration: 'ʿunwān raʾīsī',
    part_of_speech: 'noun phrase',
    category: 'Journalism',
    definition_en:
      'The bold display title at the top of a news story summarizing its central point.',
    definition_ar:
      'الْعِبَارَةُ الْبَارِزَةُ فِي صَدْرِ الْخَبَرِ أَوِ الْمَقَالِ الَّتِي تُلَخِّصُ مَضْمُونَهُ الرَّئِيسِيَّ.',
    example_en: 'The front-page headline drew immediate attention to the climate accord.',
    example_ar: 'لَفَتَ الْعُنْوَانُ الرَّئِيسِيُّ فِي الصَّفْحَةِ الْأُولَى الْأَنْظَارَ إِلَى اتِّفَاقِيَّةِ الْمُنَاخِ.',
    synonyms_en: ['banner headline'],
    synonyms_ar: ['مَانْشِيتٌ', 'عُنْوَانٌ عَرِيضٌ'],
    idioms: [
      {
        en: 'Make headlines',
        ar: 'تَصَدَّرَ عَنَاوِينَ الصُّحُفِ',
        transliteration: 'taṣaddara ʿanāwīna ṣ-ṣuḥuf',
      },
    ],
    usage_notes:
      'Egyptian and Mashreq print press also uses the loanword «مَانْشِيت» (from French manchette) for large front-page banners.',
    review_status: 'approved',
  },
  {
    id: 'jn-9',
    slug: 'journalism-freedom-of-press',
    english_term: 'Freedom of the press',
    arabic_term: 'حُرِّيَّةُ الصِّحَافَةِ',
    transliteration: 'ḥurriyyatu ṣ-ṣiḥāfa',
    part_of_speech: 'noun phrase',
    category: 'Journalism',
    definition_en:
      'The principle that journalists and news outlets may report and publish freely without arbitrary state censorship.',
    definition_ar:
      'الْمَبْدَأُ الَّذِي يَكْفُلُ لِلصَّحَفِيِّينَ وَوَسَائِلِ الْإِعْلَامِ حَقَّ النَّشْرِ وَالتَّعْبِيرِ دُونَ رَقَابَةٍ تَعَسُّفِيَّةٍ.',
    example_en: 'Constitutional safeguards for freedom of the press strengthen public accountability.',
    example_ar: 'تُعَزِّزُ الضَّمَانَاتُ الدُّسْتُورِيَّةُ لِحُرِّيَّةِ الصِّحَافَةِ مَبْدَأَ الْمُسَاءَلَةِ الْعَامَّةِ.',
    synonyms_en: ['press freedom'],
    synonyms_ar: ['حُرِّيَّةُ الْإِعْلَامِ'],
    idioms: [],
    usage_notes:
      'Standard across UN, constitutional, and human-rights Arabic terminology.',
    review_status: 'approved',
  },
  {
    id: 'jn-10',
    slug: 'journalism-byline',
    english_term: 'Byline',
    arabic_term: 'اسْمُ كَاتِبِ التَّقْرِيرِ',
    transliteration: 'ismu kātibi t-taqrīr',
    part_of_speech: 'noun phrase',
    category: 'Journalism',
    definition_en:
      'The line at the beginning or end of an article naming the journalist who wrote it.',
    definition_ar:
      'السَّطْرُ الَّذِي يَظْهَرُ فِي بِدَايَةِ الْمَقَالِ أَوْ نِهَايَتِهِ وَيَحْمِلُ اسْمَ الصَّحَفِيِّ الَّذِي أَعَدَّهُ.',
    example_en: 'Her first front-page byline appeared in Tuesday’s edition.',
    example_ar: 'ظَهَرَ اسْمُهَا كَكَاتِبَةٍ لِلتَّقْرِيرِ عَلَى الصَّفْحَةِ الْأُولَى لِأَوَّلِ مَرَّةٍ فِي عَدَدِ الثُّلَاثَاءِ.',
    synonyms_en: ['author credit'],
    synonyms_ar: ['تَوْقِيعُ الصَّحَفِيِّ'],
    idioms: [],
    usage_notes:
      'Arabic editorial manuals also use «تَوْقِيعُ الصَّحَفِيِّ» when referring to signed vs unsigned newsroom pieces.',
    review_status: 'needs_review',
  },

  // ===================== EDUCATION (10) =====================
  {
    id: 'ed-1',
    slug: 'education-curriculum',
    english_term: 'Curriculum',
    arabic_term: 'مَنْهَجٌ دِرَاسِيٌّ',
    transliteration: 'manhaj dirāsī',
    part_of_speech: 'noun phrase',
    category: 'Education',
    definition_en:
      'The structured set of courses, learning objectives, and instructional materials offered by an educational institution.',
    definition_ar:
      'مَجْمُوعَةُ الْمَوَادِّ وَالْأَهْدَافِ التَّعْلِيمِيَّةِ وَالْمُحْتَوَى الْمُنَظَّمِ الَّذِي تُقَدِّمُهُ الْمُؤَسَّسَةُ التَّعْلِيمِيَّةُ.',
    example_en: 'The university updated its Arabic linguistics curriculum to include corpus methods.',
    example_ar: 'حَدَّثَتِ الْجَامِعَةُ مَنْهَجَهَا الدِّرَاسِيَّ فِي اللِّسَانِيَّاتِ الْعَرَبِيَّةِ لِيَشْمَلَ مَنَاهِجَ الْمُدَوَّنَاتِ اللُّغَوِيَّةِ.',
    synonyms_en: ['course of study'],
    synonyms_ar: ['مِنْهَاجٌ تَعْلِيمِيٌّ', 'مُقَرَّرٌ دِرَاسِيٌّ'],
    idioms: [],
    usage_notes:
      '«مَنْهَجٌ» (pl. مَنَاهِجُ) denotes the overarching curriculum, whereas «مُقَرَّرٌ» refers to a single syllabus or course. Levantine and Gulf ministries also use «مِنْهَاجٌ».',
    review_status: 'approved',
    is_term_of_day: true,
  },
  {
    id: 'ed-2',
    slug: 'education-pedagogy',
    english_term: 'Pedagogy',
    arabic_term: 'عِلْمُ التَّرْبِيَةِ وَالتَّدْرِيسِ',
    transliteration: 'ʿilmu t-tarbiya wa-t-tadrīs',
    part_of_speech: 'noun phrase',
    category: 'Education',
    definition_en:
      'The theory and practice of teaching, instructional methods, and how learners acquire knowledge.',
    definition_ar:
      'الْعِلْمُ الَّذِي يَبْحَثُ فِي أُصُولِ التَّدْرِيسِ وَطَرَائِقِهِ وَأَسَالِيبِ تَيْسِيرِ التَّعَلُّمِ.',
    example_en: 'Modern pedagogy emphasizes active inquiry over rote memorization.',
    example_ar: 'يُؤَكِّدُ عِلْمُ التَّرْبِيَةِ وَالتَّدْرِيسِ الْحَدِيثُ عَلَى التَّعَلُّمِ النَّشِطِ بَدَلًا مِنَ التَّلْقِينِ.',
    synonyms_en: ['teaching methodology'],
    synonyms_ar: ['الْبِيدَاغُوجِيَا', 'طَرَائِقُ التَّدْرِيسِ'],
    idioms: [],
    usage_notes:
      'Maghrebi universities frequently use the Arabized loanword «الْبِيدَاغُوجِيَا», whereas Mashreq faculties prefer «طَرَائِقُ التَّدْرِيسِ» or «عِلْمُ التَّرْبِيَةِ».',
    review_status: 'approved',
  },
  {
    id: 'ed-3',
    slug: 'education-scholarship',
    english_term: 'Scholarship',
    arabic_term: 'مِنْحَةٌ دِرَاسِيَّةٌ',
    transliteration: 'minḥa dirāsiyya',
    part_of_speech: 'noun phrase',
    category: 'Education',
    definition_en:
      'A financial award granted to a student based on academic merit or need to support their education.',
    definition_ar:
      'دَعْمٌ مَالِيٌّ يُقَدَّمُ لِلطَّالِبِ بِنَاءً عَلَى تَفَوُّقِهِ الْأَكَادِيمِيِّ أَوْ حَاجَتِهِ لِتَغْطِيَةِ تَكَالِيفِ دِرَاسَتِهِ.',
    example_en: 'She earned a full scholarship to study comparative literature in Cairo.',
    example_ar: 'حَصَلَتْ عَلَى مِنْحَةٍ دِرَاسِيَّةٍ كَامِلَةٍ لِدِرَاسَةِ الْأَدَبِ الْمُقَارَنِ فِي الْقَاهِرَةِ.',
    synonyms_en: ['fellowship', 'academic grant'],
    synonyms_ar: ['بَعْثَةٌ دِرَاسِيَّةٌ'],
    idioms: [],
    usage_notes:
      'Universally understood across MSA and dialects; «بَعْثَةٌ» specifically denotes a government-sponsored study abroad mission.',
    review_status: 'approved',
  },
  {
    id: 'ed-4',
    slug: 'education-critical-thinking',
    english_term: 'Critical thinking',
    arabic_term: 'التَّفْكِيرُ النَّقْدِيُّ',
    transliteration: 'at-tafkīr an-naqdī',
    part_of_speech: 'noun phrase',
    category: 'Education',
    definition_en:
      'The objective analysis and evaluation of evidence and arguments to form a reasoned judgment.',
    definition_ar:
      'الْقُدْرَةُ عَلَى تَحْلِيلِ الْحُجَجِ وَتَقْوِيمِ الْأَدِلَّةِ بِمَوْضُوعِيَّةٍ لِلْوُصُولِ إِلَى حُكْمٍ سَلِيمٍ.',
    example_en: 'Seminar discussions cultivate critical thinking and clear argumentation.',
    example_ar: 'تُنَمِّي حَلَقَاتُ النِّقَاشِ مَهَارَاتِ التَّفْكِيرِ النَّقْدِيِّ وَبِنَاءَ الْحُجَّةِ الرَّصِينَةِ.',
    synonyms_en: ['analytical reasoning'],
    synonyms_ar: ['التَّفْكِيرُ التَّحْلِيلِيُّ'],
    idioms: [],
    usage_notes:
      'Note that «نَقْدِيٌّ» here means "evaluative/critical", not "monetary" (which shares the same root ن-ق-د).',
    review_status: 'approved',
  },
  {
    id: 'ed-5',
    slug: 'education-literacy',
    english_term: 'Literacy',
    arabic_term: 'مَحْوُ الْأُمِّيَّةِ',
    transliteration: 'maḥwu l-ummiyya',
    part_of_speech: 'noun phrase',
    category: 'Education',
    definition_en:
      'The ability to read and write competently, or organized programs to eradicate illiteracy.',
    definition_ar:
      'الْقُدْرَةُ عَلَى الْقِرَاءَةِ وَالْكِتَابَةِ وَفَهْمِ النُّصُوصِ، أَوِ الْجُهُودُ التَّعْلِيمِيَّةُ لِإِكْسَابِهَا.',
    example_en: 'Community libraries play a vital role in boosting adult literacy.',
    example_ar: 'تُؤَدِّي الْمَكْتَبَاتُ الْمَجْتَمَعِيَّةُ دَوْرًا حَيَوِيًّا فِي دَعْمِ بَرَامِجِ مَحْوِ الْأُمِّيَّةِ لِلْكِبَارِ.',
    synonyms_en: ['reading and writing proficiency'],
    synonyms_ar: ['الْإِلْمَامُ بِالْقِرَاءَةِ وَالْكِتَابَةِ'],
    idioms: [],
    usage_notes:
      'In policy contexts, Arabic uses «مَحْوُ الْأُمِّيَّةِ» (literally "erasing illiteracy"), while «الثَّقَافَةُ الرَّقْمِيَّةُ» is used for "digital literacy".',
    review_status: 'approved',
  },
  {
    id: 'ed-6',
    slug: 'education-dissertation',
    english_term: 'Dissertation',
    arabic_term: 'أُطْرُوحَةُ الدُّكْتُورَاهْ',
    transliteration: 'uṭrūḥatu d-duktūrāh',
    part_of_speech: 'noun phrase',
    category: 'Education',
    definition_en:
      'An extended piece of original academic research submitted in fulfillment of a doctoral degree.',
    definition_ar:
      'بَحْثٌ عِلْمِيٌّ أَصِيلٌ مُطَوَّلٌ يُقَدَّمُ لِنَيْلِ دَرَجَةِ الدُّكْتُورَاهْ.',
    example_en: 'He defended his dissertation on Andalusian lexicography before the committee.',
    example_ar: 'نَاقَشَ أُطْرُوحَةَ الدُّكْتُورَاهْ حَوْلَ الْمَعَاجِمِ الْأَنْدَلُسِيَّةِ أَمَامَ لَجْنَةِ التَّحْكِيمِ.',
    synonyms_en: ['doctoral thesis'],
    synonyms_ar: ['رِسَالَةُ الدُّكْتُورَاهْ'],
    idioms: [],
    usage_notes:
      '«رِسَالَةٌ» is commonly used for Master’s theses («رِسَالَةُ الْمَاجِسْتِيرِ») and doctoral theses alike in Egypt and the Levant; «أُطْرُوحَةٌ» is standard across the Arab world for doctoral work.',
    review_status: 'approved',
  },
  {
    id: 'ed-7',
    slug: 'education-formative-assessment',
    english_term: 'Formative assessment',
    arabic_term: 'التَّقْوِيمُ التَّكْوِينِيُّ',
    transliteration: 'at-taqwīm at-takwīnī',
    part_of_speech: 'noun phrase',
    category: 'Education',
    definition_en:
      'Ongoing evaluation conducted during the learning process to provide feedback and guide instruction.',
    definition_ar:
      'تَقْيِيمٌ مُسْتَمِرٌّ يُجْرَى أَثْنَاءَ عَمَلِيَّةِ التَّعَلُّمِ لِتَقْدِيمِ التَّغْذِيَةِ الرَّاجِعَةِ وَتَحْسِينِ الْأَدَاءِ.',
    example_en: 'Weekly quizzes serve as formative assessment rather than final grading.',
    example_ar: 'تُعَدُّ الِاخْتِبَارَاتُ الْأُسْبُوعِيَّةُ أَدَاةً لِلتَّقْوِيمِ التَّكْوِينِيِّ لَا لِلرَّصْدِ النِّهَائِيِّ.',
    synonyms_en: ['continuous assessment'],
    synonyms_ar: ['التَّقْوِيمُ الْبِنَائِيُّ', 'التَّقْوِيمُ الْمُسْتَمِرُّ'],
    idioms: [],
    usage_notes:
      'Educational Arabic distinguishes «التَّقْوِيمُ» (holistic assessment & remediation) from «التَّقْيِيمُ» (assigning value/score).',
    review_status: 'needs_review',
  },
  {
    id: 'ed-8',
    slug: 'education-distance-learning',
    english_term: 'Distance learning',
    arabic_term: 'التَّعَلُّمُ عَنْ بُعْدٍ',
    transliteration: 'at-taʿallum ʿan buʿd',
    part_of_speech: 'noun phrase',
    category: 'Education',
    definition_en:
      'Education delivered to students who are not physically present in a traditional classroom, typically via digital platforms.',
    definition_ar:
      'نِظَامٌ تَعْلِيمِيٌّ يَتِمُّ فِيهِ التَّوَاصُلُ بَيْنَ الْمُعَلِّمِ وَالْمُتَعَلِّمِ عَبْرَ الْوَسَائِطِ الرَّقْمِيَّةِ دُونَ حُضُورٍ مَكَانِيٍّ مُشْتَرَكٍ.',
    example_en: 'Distance learning expanded access to specialized Arabic courses worldwide.',
    example_ar: 'وَسَّعَ التَّعَلُّمُ عَنْ بُعْدٍ نِطَاقَ الْوُصُولِ إِلَى دَوْرَاتِ اللُّغَةِ الْعَرَبِيَّةِ الْمُتَخَصِّصَةِ حَوْلَ الْعَالَمِ.',
    synonyms_en: ['remote education', 'online learning'],
    synonyms_ar: ['التَّعْلِيمُ عَنْ بُعْدٍ', 'التَّعَلُّمُ الْإِلِكْتْرُونِيُّ'],
    idioms: [],
    usage_notes:
      '«التَّعَلُّمُ» centers on the learner; «التَّعْلِيمُ» centers on the teaching system. Both appear widely in ministry guidelines.',
    review_status: 'approved',
  },
  {
    id: 'ed-9',
    slug: 'education-plagiarism',
    english_term: 'Plagiarism',
    arabic_term: 'الِانْتِحَالُ الْأَكَادِيمِيُّ',
    transliteration: 'al-intiḥāl al-akādīmī',
    part_of_speech: 'noun phrase',
    category: 'Education',
    definition_en:
      'Presenting another person’s words, ideas, or research as one’s own without proper attribution.',
    definition_ar:
      'نِسْبَةُ أَفْكَارِ الْآخَرِينَ أَوْ نُصُوصِهِمْ إِلَى النَّفْسِ دُونَ تَوْثِيقٍ أَوْ إِشَارَةٍ إِلَى الْمَصْدَرِ الْأَصْلِيِّ.',
    example_en: 'Proper citation practices protect students against accidental plagiarism.',
    example_ar: 'يَحْمِي التَّوْثِيقُ الْعِلْمِيُّ الدَّقِيقُ الطَّلَبَةَ مِنَ الْوُقُوعِ فِي الِانْتِحَالِ الْأَكَادِيمِيِّ.',
    synonyms_en: ['academic dishonesty'],
    synonyms_ar: ['السَّرِقَةُ الْعِلْمِيَّةُ', 'الِانْتِحَالُ الْعِلْمِيُّ'],
    idioms: [],
    usage_notes:
      'Classical Arabic philology already used «الِانْتِحَالُ» for misattributed poetry; modern universities use «الِانْتِحَالُ الْأَكَادِيمِيُّ» or «السَّرِقَةُ الْعِلْمِيَّةُ».',
    review_status: 'approved',
  },
  {
    id: 'ed-10',
    slug: 'education-vocational-training',
    english_term: 'Vocational training',
    arabic_term: 'التَّدْرِيبُ الْمِهْنِيُّ',
    transliteration: 'at-tadrīb al-mihanī',
    part_of_speech: 'noun phrase',
    category: 'Education',
    definition_en:
      'Practical instruction that equips learners with specific technical or trade skills for direct employment.',
    definition_ar:
      'تَأْهِيلٌ عَمَلِيٌّ يُزَوِّدُ الْمُتَدَرِّبِينَ بِمَهَارَاتٍ تِقْنِيَّةٍ وَحِرَفِيَّةٍ مُبَاشِرَةٍ لِسُوقِ الْعَمَلِ.',
    example_en: 'The ministry invested in vocational training centers for renewable energy technicians.',
    example_ar: 'اسْتَثْمَرَتِ الْوِزَارَةُ فِي مَرَاكِزِ التَّدْرِيبِ الْمِهْنِيِّ لِتَأْهِيلِ فَنِّيِّي الطَّاقَةِ الْمُتَجَدِّدَةِ.',
    synonyms_en: ['career education'],
    synonyms_ar: ['التَّكْوِينُ الْمِهْنِيُّ', 'التَّعْلِيمُ الْفَنِّيُّ'],
    idioms: [],
    usage_notes:
      'Maghrebi countries (Morocco, Algeria, Tunisia) consistently use «التَّكْوِينُ الْمِهْنِيُّ» (from French formation professionnelle), whereas Mashreq and Gulf states use «التَّدْرِيبُ الْمِهْنِيُّ».',
    review_status: 'needs_review',
  },

  // ===================== LAW (10) =====================
  {
    id: 'lw-1',
    slug: 'law-due-process',
    english_term: 'Due process',
    arabic_term: 'الْإِجْرَاءَاتُ الْقَانُونِيَّةُ الْوَاجِبَةُ',
    transliteration: 'al-ijrāʾāt al-qānūniyya al-wājiba',
    part_of_speech: 'noun phrase',
    category: 'Law',
    definition_en:
      'The legal requirement that the state must respect all fair procedural rights owed to a person before depriving them of liberty or property.',
    definition_ar:
      'الضَّمَانَاتُ وَالْإِجْرَاءَاتُ الْقَضَائِيَّةُ الْعَادِلَةُ الَّتِي يَجِبُ اتِّبَاعُهَا قَانُونًا قَبْلَ الْمَسَاسِ بِحُقُوقِ الْفَرْدِ أَوْ حُرِّيَّتِهِ.',
    example_en: 'Every defendant is entitled to due process and legal representation under the constitution.',
    example_ar: 'يَحِقُّ لِكُلِّ مُتَّهَمٍ التَّمَتُّعُ بِالْإِجْرَاءَاتِ الْقَانُونِيَّةِ الْوَاجِبَةِ وَالِاسْتِعَانَةِ بِمُحَامٍ بِمُوجَبِ الدُّسْتُورِ.',
    synonyms_en: ['procedural fairness'],
    synonyms_ar: ['ضَمَانَاتُ الْمُحَاكَمَةِ الْعَادِلَةِ', 'الْأُصُولُ الْقَانُونِيَّةُ'],
    idioms: [],
    usage_notes:
      'Legal Arabic avoids literal word-for-word translation. «الْإِجْرَاءَاتُ الْقَانُونِيَّةُ الْوَاجِبَةُ» is standard in constitutional texts, while Levantine courts use «الْأُصُولُ الْقَانُونِيَّةُ».',
    review_status: 'needs_review',
  },
  {
    id: 'lw-2',
    slug: 'law-jurisdiction',
    english_term: 'Jurisdiction',
    arabic_term: 'الِاخْتِصَاصُ الْقَضَائِيُّ',
    transliteration: 'al-ikhtiṣāṣ al-qaḍāʾī',
    part_of_speech: 'noun phrase',
    category: 'Law',
    definition_en:
      'The official legal authority of a court or state body to hear cases and enforce laws within a defined territory or subject matter.',
    definition_ar:
      'السُّلْطَةُ الْقَانُونِيَّةُ الْمُخَوَّلَةُ لِلْمَحْكَمَةِ لِلنَّظَرِ فِي النِّزَاعَاتِ وَإِصْدَارِ الْأَحْكَامِ ضِمْنَ نِطَاقٍ مَكَانِيٍّ أَوْ نَوْعِيٍّ.',
    example_en: 'The commercial court ruled that the dispute fell outside its jurisdiction.',
    example_ar: 'قَضَتِ الْمَحْكَمَةُ التِّجَارِيَّةُ بِأَنَّ النِّزَاعَ يَخْرُجُ عَنْ نِطَاقِ اخْتِصَاصِهَا الْقَضَائِيِّ.',
    synonyms_en: ['legal authority'],
    synonyms_ar: ['الْوِلَايَةُ الْقَضَائِيَّةُ'],
    idioms: [],
    usage_notes:
      '«الِاخْتِصَاصُ» refers to procedural/subject jurisdiction, while «الْوِلَايَةُ الْقَضَائِيَّةُ» is frequently used in international law.',
    review_status: 'approved',
  },
  {
    id: 'lw-3',
    slug: 'law-presumption-of-innocence',
    english_term: 'Presumption of innocence',
    arabic_term: 'قَرِينَةُ الْبَرَاءَةِ',
    transliteration: 'qarīnatu l-barāʾa',
    part_of_speech: 'noun phrase',
    category: 'Law',
    definition_en:
      'The fundamental legal principle that any accused person is considered innocent until proven guilty by a final judgment.',
    definition_ar:
      'الْمَبْدَأُ الْقَانُونِيُّ الَّذِي يَقْضِي بِأَنَّ الْمُتَّهَمَ بَرِيءٌ حَتَّى تَثْبُتَ إِدَانَتُهُ بِحُكْمٍ قَضَائِيٍّ بَاتٍّ.',
    example_en: 'Media coverage must respect the presumption of innocence during ongoing trials.',
    example_ar: 'يَجِبُ أَنْ تَحْتَرِمَ التَّغْطِيَةُ الْإِعْلَامِيَّةُ قَرِينَةَ الْبَرَاءَةِ خِلَالَ سَيْرِ الْمُحَاكَمَاتِ.',
    synonyms_en: ['innocent until proven guilty'],
    synonyms_ar: ['الْمُتَّهَمُ بَرِيءٌ حَتَّى تَثْبُتَ إِدَانَتُهُ'],
    idioms: [],
    usage_notes:
      'Rooted in both modern Arab constitutions and classical Islamic jurisprudence («الْأَصْلُ بَرَاءَةُ الذِّمَّةِ»).',
    review_status: 'approved',
  },
  {
    id: 'lw-4',
    slug: 'law-plaintiff',
    english_term: 'Plaintiff',
    arabic_term: 'الْمُدَّعِي',
    transliteration: 'al-muddaʿī',
    part_of_speech: 'noun',
    category: 'Law',
    definition_en:
      'The party who initiates a civil lawsuit before a court seeking a legal remedy.',
    definition_ar:
      'الطَّرَفُ الَّذِي يَرْفَعُ الدَّعْوَى الْقَضَائِيَّةَ أَمَامَ الْمَحْكَمَةِ مُطَالِبًا بِحَقٍّ أَوْ تَعْوِيضٍ.',
    example_en: 'The plaintiff submitted documentary evidence of the breach of contract.',
    example_ar: 'قَدَّمَ الْمُدَّعِي أَدِلَّةً مُسْتَنَدِيَّةً تُثْبِتُ الْإِخْلَالَ بِشُرُوطِ الْعَقْدِ.',
    synonyms_en: ['claimant'],
    synonyms_ar: ['رَافِعُ الدَّعْوَى'],
    idioms: [],
    usage_notes:
      'Paired with «الْمُدَّعَى عَلَيْهِ» (defendant in civil suits), whereas criminal defendants are «الْمُتَّهَمُ».',
    review_status: 'approved',
  },
  {
    id: 'lw-5',
    slug: 'law-breach-of-contract',
    english_term: 'Breach of contract',
    arabic_term: 'الْإِخْلَالُ بِالْعَقْدِ',
    transliteration: 'al-ikhlāl bi-l-ʿaqd',
    part_of_speech: 'noun phrase',
    category: 'Law',
    definition_en:
      'Failure without legal excuse to perform any promise or obligation that forms part of a binding agreement.',
    definition_ar:
      'عَدَمُ وَفَاءِ أَحَدِ الْأَطْرَافِ بِالْتِزَامَاتِهِ التَّعَاقُدِيَّةِ دُونَ مُبَرِّرٍ قَانُونِيٍّ مَشْرُوعٍ.',
    example_en: 'The supplier faced damages for breach of contract after missing delivery deadlines.',
    example_ar: 'طُولِبَ الْمُوَرِّدُ بِالتَّعْوِيضِ عَنِ الْإِخْلَالِ بِالْعَقْدِ بَعْدَ تَأَخُّرِهِ عَنْ مَوَاعِيدِ التَّسْلِيمِ.',
    synonyms_en: ['contractual default'],
    synonyms_ar: ['نَقْضُ الْعَقْدِ', 'مُخَالَفَةُ بُنُودِ الْعَقْدِ'],
    idioms: [],
    usage_notes:
      '«الْإِخْلَالُ بِالْتِزَامٍ تَعَاقُدِيٍّ» is standard across Arab civil codes derived from Sanhuri’s civil code tradition.',
    review_status: 'approved',
  },
  {
    id: 'lw-6',
    slug: 'law-verdict',
    english_term: 'Verdict',
    arabic_term: 'الْحُكْمُ الْقَضَائِيُّ',
    transliteration: 'al-ḥukm al-qaḍāʾī',
    part_of_speech: 'noun phrase',
    category: 'Law',
    definition_en:
      'The formal decision or finding delivered by a judge or jury at the conclusion of a trial.',
    definition_ar:
      'الْقَرَارُ الرَّسْمِيُّ الَّذِي تُصْدِرُهُ الْمَحْكَمَةُ لِلْفَصْلِ فِي الدَّعْوَى بَعْدَ خِتَامِ الْمُرَافَعَاتِ.',
    example_en: 'The appellate panel upheld the original verdict after reviewing the record.',
    example_ar: 'أَيَّدَتْ دَائِرَةُ الِاسْتِئْنَافِ الْحُكْمَ الْقَضَائِيَّ الِابْتِدَائِيَّ بَعْدَ مُرَاجَعَةِ مَلَفِّ الدَّعْوَى.',
    synonyms_en: ['judgment', 'ruling'],
    synonyms_ar: ['مَنْطُوقُ الْحُكْمِ', 'قَرَارُ الْمَحْكَمَةِ'],
    idioms: [],
    usage_notes:
      '«مَنْطُوقُ الْحُكْمِ» specifically denotes the operative ruling clause read aloud in court.',
    review_status: 'approved',
  },
  {
    id: 'lw-7',
    slug: 'law-power-of-attorney',
    english_term: 'Power of attorney',
    arabic_term: 'تَوْكِيلٌ رَسْمِيٌّ',
    transliteration: 'tawkīl rasmī',
    part_of_speech: 'noun phrase',
    category: 'Law',
    definition_en:
      'A written legal instrument authorizing one person to act on another’s behalf in legal or financial matters.',
    definition_ar:
      'سَنَدٌ قَانُونِيٌّ يُفَوِّضُ بِمُوجَبِهِ شَخْصٌ شَخْصًا آخَرَ لِلتَّصَرُّفِ نِيَابَةً عَنْهُ فِي الشُّؤُونِ الْقَانُونِيَّةِ أَوِ الْمَالِيَّةِ.',
    example_en: 'He signed a notarized power of attorney so his lawyer could complete the property transfer.',
    example_ar: 'وَقَّعَ تَوْكِيلًا رَسْمِيًّا مُوَثَّقًا لِتَمْكِينِ مُحَامِيهِ مِنْ إِتْمَامِ إِجْرَاءَاتِ نَقْلِ الْمِلْكِيَّةِ.',
    synonyms_en: ['legal proxy'],
    synonyms_ar: ['وَكَالَةٌ قَانُونِيَّةٌ'],
    idioms: [],
    usage_notes:
      'Egyptian and Gulf registries commonly say «تَوْكِيلٌ رَسْمِيٌّ», while Jordanian, Lebanese, and Maghrebi notaries often say «وَكَالَةٌ عَدْلِيَّةٌ» or «وَكَالَةٌ خَاصَّةٌ».',
    review_status: 'approved',
  },
  {
    id: 'lw-8',
    slug: 'law-intellectual-property',
    english_term: 'Intellectual property',
    arabic_term: 'الْمِلْكِيَّةُ الْفِكْرِيَّةُ',
    transliteration: 'al-milkiyya al-fikriyya',
    part_of_speech: 'noun phrase',
    category: 'Law',
    definition_en:
      'Legal rights protecting creations of the mind, such as inventions, literary works, designs, and trademarks.',
    definition_ar:
      'الْحُقُوقُ الْقَانُونِيَّةُ الَّتِي تَحْمِي الْإِبْدَاعَاتِ الذِّهْنِيَّةَ كَالِاخْتِرَاعَاتِ وَالْمُصَنَّفَاتِ الْأَدَبِيَّةِ وَالْعَلَامَاتِ التِّجَارِيَّةِ.',
    example_en: 'Software licensing agreements govern intellectual property ownership.',
    example_ar: 'تُنَظِّمُ اتِّفَاقِيَّاتُ تَرْخِيصِ الْبَرْمَجِيَّاتِ حُقُوقَ الْمِلْكِيَّةِ الْفِكْرِيَّةِ.',
    synonyms_en: ['IP rights'],
    synonyms_ar: ['حُقُوقُ الْمِلْكِيَّةِ الْفِكْرِيَّةِ'],
    idioms: [],
    usage_notes:
      'Standardized across WIPO Arabic documents and Arab national patent offices.',
    review_status: 'approved',
  },
  {
    id: 'lw-9',
    slug: 'law-statute-of-limitations',
    english_term: 'Statute of limitations',
    arabic_term: 'التَّقَادُمُ الْمُسْقِطُ لِلدَّعْوَى',
    transliteration: 'at-taqādum al-musqiṭ li-d-daʿwā',
    part_of_speech: 'noun phrase',
    category: 'Law',
    definition_en:
      'A statutory time limit after which legal proceedings can no longer be initiated for a given offense or claim.',
    definition_ar:
      'الْمُدَّةُ الزَّمَنِيَّةُ الَّتِي يَسْقُطُ بِانْقِضَائِهَا الْحَقُّ فِي رَفْعِ الدَّعْوَى أَوِ الْمُطَالَبَةِ الْقَضَائِيَّةِ.',
    example_en: 'The defense argued that the civil claim was barred by the statute of limitations.',
    example_ar: 'دَفَعَ الدِّفَاعُ بِسُقُوطِ الدَّعْوَى الْمَدَنِيَّةِ بِالتَّقَادُمِ.',
    synonyms_en: ['prescription period'],
    synonyms_ar: ['التَّقَادُمُ الْقَانُونِيُّ'],
    idioms: [
      {
        en: 'Time-barred / lapsed by limitation',
        ar: 'سَقَطَ بِالتَّقَادُمِ',
        transliteration: 'saqaṭa bi-t-taqādum',
      },
    ],
    usage_notes:
      'In civil law jurisdictions across the Arab world, the core concept is expressed succinctly by «التَّقَادُمُ».',
    review_status: 'needs_review',
  },
  {
    id: 'lw-10',
    slug: 'law-arbitration',
    english_term: 'Arbitration',
    arabic_term: 'التَّحْكِيمُ',
    transliteration: 'at-taḥkīm',
    part_of_speech: 'noun',
    category: 'Law',
    definition_en:
      'An alternative dispute resolution mechanism in which parties agree to submit their dispute to one or more impartial arbitrators for a binding decision.',
    definition_ar:
      'وَسِيلَةٌ بَدِيلَةٌ لِفَضِّ النِّزَاعَاتِ يَتَّفِقُ فِيهَا الْأَطْرَافُ عَلَى عَرْضِ الْخِلَافِ عَلَى مُحَكَّمٍ أَوْ هَيْئَةِ تَحْكِيمٍ لإِصْدَارِ حُكْمٍ مُلْزِمٍ.',
    example_en: 'International commercial contracts frequently include an arbitration clause.',
    example_ar: 'غَالِبًا مَا تَتَضَمَّنُ الْعُقُودُ التِّجَارِيَّةُ الدَّوْلِيَّةُ شَرْطَ اللُّجُوءِ إِلَى التَّحْكِيمِ.',
    synonyms_en: ['alternative dispute resolution'],
    synonyms_ar: ['التَّحْكِيمُ التِّجَارِيُّ'],
    idioms: [],
    usage_notes:
      'Used identically in commercial law, labor law, and sports officiating (with context distinguishing them).',
    review_status: 'approved',
  },

  // ===================== HEALTH (10) =====================
  {
    id: 'hl-1',
    slug: 'health-chronic-condition',
    english_term: 'Chronic condition',
    arabic_term: 'حَالَةٌ مَرَضِيَّةٌ مُزْمِنَةٌ',
    transliteration: 'ḥāla maraḍiyya muzmina',
    part_of_speech: 'noun phrase',
    category: 'Health',
    definition_en:
      'A long-lasting health condition or illness that persists over an extended period and requires ongoing medical care.',
    definition_ar:
      'حَالَةٌ صِحِّيَّةٌ أَوْ مَرَضٌ يَسْتَمِرُّ لِفَتْرَةٍ طَوِيلَةٍ وَيَتَطَلَّبُ رِعَايَةً طِبِّيَّةً مُتَوَاصِلَةً.',
    example_en: 'Regular monitoring helps patients manage a chronic condition such as diabetes.',
    example_ar: 'تُسَاعِدُ الْمُتَابَعَةُ الدَّوْرِيَّةُ الْمَرْضَى عَلَى التَّعَايُشِ مَعَ أَيِّ حَالَةٍ مَرَضِيَّةٍ مُزْمِنَةٍ كَالسُّكَّرِيِّ.',
    synonyms_en: ['chronic illness'],
    synonyms_ar: ['مَرَضٌ مُزْمِنٌ'],
    idioms: [],
    usage_notes:
      '«مُزْمِنٌ» is universally understood in both MSA clinical records and everyday spoken dialects.',
    review_status: 'approved',
  },
  {
    id: 'hl-2',
    slug: 'health-diagnosis',
    english_term: 'Diagnosis',
    arabic_term: 'التَّشْخِيصُ الطِّبِّيُّ',
    transliteration: 'at-tashkhīṣ aṭ-ṭibbī',
    part_of_speech: 'noun phrase',
    category: 'Health',
    definition_en:
      'The identification of the nature and cause of an illness or condition through clinical examination and tests.',
    definition_ar:
      'تَحْدِيدُ طَبِيعَةِ الْمَرَضِ وَأَسْبَابِهِ انْطِلَاقًا مِنَ الْفَحْصِ السَّرِيرِيِّ وَالتَّحَالِيلِ الْمِخْبَرِيَّةِ.',
    example_en: 'Early diagnosis significantly improves treatment outcomes.',
    example_ar: 'يُحَسِّنُ التَّشْخِيصُ الْمُبَكِّرُ نَتَائِجَ الْعِلَاجِ بِشَكْلٍ مَلْحُوظٍ.',
    synonyms_en: ['clinical identification'],
    synonyms_ar: ['تَشْخِيصُ الْمَرَضِ'],
    idioms: [],
    usage_notes:
      'Often shortened to «التَّشْخِيصُ» in clinical conversations across all Arabic-speaking regions.',
    review_status: 'approved',
  },
  {
    id: 'hl-3',
    slug: 'health-preventive-care',
    english_term: 'Preventive care',
    arabic_term: 'الرِّعَايَةُ الْوِقَائِيَّةُ',
    transliteration: 'ar-riʿāya al-wiqāʾiyya',
    part_of_speech: 'noun phrase',
    category: 'Health',
    definition_en:
      'Medical services such as screenings, checkups, and vaccinations designed to prevent illness before symptoms develop.',
    definition_ar:
      'الْخَدَمَاتُ الطِّبِّيَّةُ كَالْفُحُوصَاتِ الدَّوْرِيَّةِ وَالتَّطْعِيمَاتِ الَّتِي تَهْدِفُ إِلَى تَجَنُّبِ الْمَرَضِ قَبْلَ حُدُوثِهِ.',
    example_en: 'Public health campaigns prioritize preventive care and routine screenings.',
    example_ar: 'تُعْطِي حَمَلَاتُ الصِّحَّةِ الْعَامَّةِ الْأَوْلَوِيَّةَ لِلرِّعَايَةِ الْوِقَائِيَّةِ وَالْفُحُوصَاتِ الدَّوْرِيَّةِ.',
    synonyms_en: ['preventative medicine'],
    synonyms_ar: ['الطِّبُّ الْوِقَائِيُّ'],
    idioms: [
      {
        en: 'Prevention is better than cure',
        ar: 'الْوِقَايَةُ خَيْرٌ مِنَ الْعِلَاجِ',
        transliteration: 'al-wiqāyatu khayrun mina l-ʿilāj',
      },
    ],
    usage_notes:
      'The classical maxim «الْوِقَايَةُ خَيْرٌ مِنَ الْعِلَاجِ» is deeply embedded in both formal and colloquial Arabic.',
    review_status: 'approved',
  },
  {
    id: 'hl-4',
    slug: 'health-side-effect',
    english_term: 'Side effect',
    arabic_term: 'عَرَضٌ جَانِبِيٌّ',
    transliteration: 'ʿaraḍ jānibī',
    part_of_speech: 'noun phrase',
    category: 'Health',
    definition_en:
      'A secondary, usually unintended reaction caused by a medication or medical procedure.',
    definition_ar:
      'تَأْثِيرٌ ثَانَوِيٌّ غَيْرُ مَقْصُودٍ قَدْ يَظْهَرُ نَتِيجَةَ تَنَاوُلِ دَوَاءٍ أَوْ إِجْرَاءٍ عِلَاجِيٍّ.',
    example_en: 'Mild drowsiness is a common side effect of this antihistamine.',
    example_ar: 'يُعَدُّ النُّعَاسُ الْخَفِيفُ عَرَضًا جَانِبِيًّا شَائِعًا لِهَذَا الدَّوَاءِ الْمُضَادِّ لِلْحَسَاسِيَةِ.',
    synonyms_en: ['adverse effect'],
    synonyms_ar: ['تَأْثِيرٌ جَانِبِيٌّ', 'أَثَرٌ جَانِبِيٌّ'],
    idioms: [],
    usage_notes:
      'Plural is «أَعْرَاضٌ جَانِبِيَّةٌ» (not to be confused with «أَغْرَاضٌ» meaning purposes).',
    review_status: 'approved',
  },
  {
    id: 'hl-5',
    slug: 'health-immune-system',
    english_term: 'Immune system',
    arabic_term: 'الْجِهَازُ الْمَنَاعِيُّ',
    transliteration: 'al-jihāz al-manāʿī',
    part_of_speech: 'noun phrase',
    category: 'Health',
    definition_en:
      'The network of cells, tissues, and organs that defends the body against pathogens and infection.',
    definition_ar:
      'مَنْظُومَةُ الْخَلَايَا وَالْأَنْسِجَةِ وَالْأَعْضَاءِ الَّتِي تَحْمِي الْجِسْمَ مِنَ الْجَرَاثِيمِ وَالْعَدْوَى.',
    example_en: 'Adequate sleep and balanced nutrition support a healthy immune system.',
    example_ar: 'يَدْعَمُ النَّوْمُ الْكَافِي وَالتَّغْذِيَةُ الْمُتَوَازِنَةُ سَلَامَةَ الْجِهَازِ الْمَنَاعِيِّ.',
    synonyms_en: ['immunity'],
    synonyms_ar: ['جِهَازُ الْمَنَاعَةِ'],
    idioms: [],
    usage_notes:
      'Both «الْجِهَازُ الْمَنَاعِيُّ» and «جِهَازُ الْمَنَاعَةِ» are standard in medical textbooks and everyday speech.',
    review_status: 'approved',
  },
  {
    id: 'hl-6',
    slug: 'health-prescription',
    english_term: 'Prescription',
    arabic_term: 'وَصْفَةٌ طِبِّيَّةٌ',
    transliteration: 'waṣfa ṭibbiyya',
    part_of_speech: 'noun phrase',
    category: 'Health',
    definition_en:
      'A written order from a licensed physician authorizing a pharmacist to dispense specific medication to a patient.',
    definition_ar:
      'مُسْتَنَدٌ يُحَرِّرُهُ الطَّبِيبُ الْمُخْتَصُّ لِصَرْفِ الدَّوَاءِ الْمُنَاسِبِ لِلْمَرِيضِ مِنَ الصَّيْدَلِيَّةِ.',
    example_en: 'Antibiotics may only be dispensed with a valid medical prescription.',
    example_ar: 'لَا يَجُوزُ صَرْفُ الْمُضَادَّاتِ الْحَيَوِيَّةِ إِلَّا بِمُوجَبِ وَصْفَةٍ طِبِّيَّةٍ سَارِيَةٍ.',
    synonyms_en: ['medical order'],
    synonyms_ar: ['رُوشِتَّةٌ طِبِّيَّةٌ'],
    idioms: [],
    usage_notes:
      'MSA uses «وَصْفَةٌ طِبِّيَّةٌ». In Egyptian colloquial, «رُوشِتَّة» (from Italian ricetta) is dominant, while Maghrebi speakers may say «أُورْدُونَانْس» in casual French-influenced speech.',
    review_status: 'approved',
  },
  {
    id: 'hl-7',
    slug: 'health-outpatient',
    english_term: 'Outpatient',
    arabic_term: 'مَرِيضٌ مُرَاجِعٌ',
    transliteration: 'marīḍ murājiʿ',
    part_of_speech: 'noun phrase',
    category: 'Health',
    definition_en:
      'A patient who receives medical consultation or treatment at a hospital or clinic without staying overnight.',
    definition_ar:
      'مَرِيضٌ يَتَلَقَّى الْفَحْصَ أَوِ الْعِلَاجَ فِي الْمُسْتَشْفَى أَوِ الْعِيَادَةِ دُونَ الْمَبِيتِ فِيهَا.',
    example_en: 'The hospital opened a new wing dedicated to outpatient clinics.',
    example_ar: 'افْتَتَحَ الْمُسْتَشْفَى جَنَاحًا جَدِيدًا مُخَصَّصًا لِلْعِيَادَاتِ الْخَارِجِيَّةِ وَالْمَرْضَى الْمُرَاجِعِينَ.',
    synonyms_en: ['ambulatory patient'],
    synonyms_ar: ['مَرِيضُ الْعِيَادَةِ الْخَارِجِيَّةِ'],
    idioms: [],
    usage_notes:
      'For the hospital department itself, Arabic hospitals universally use «الْعِيَادَاتُ الْخَارِجِيَّةُ» (outpatient clinics).',
    review_status: 'needs_review',
  },
  {
    id: 'hl-8',
    slug: 'health-vaccination',
    english_term: 'Vaccination',
    arabic_term: 'التَّطْعِيمُ',
    transliteration: 'at-taṭʿīm',
    part_of_speech: 'noun',
    category: 'Health',
    definition_en:
      'The administration of a vaccine to stimulate the body’s immune defense against a specific infectious disease.',
    definition_ar:
      'إِعْطَاءُ اللَّقَاحِ لِتَحْفِيزِ الْجِهَازِ الْمَنَاعِيِّ وَحِمَايَةِ الْجِسْمِ مِنْ أَمْرَاضٍ مُعْدِيَةٍ مُحَدَّدَةٍ.',
    example_en: 'Childhood vaccination schedules are coordinated through primary care centers.',
    example_ar: 'تُنَسَّقُ جَدَاوِلُ التَّطْعِيمِ لِلْأَطْفَالِ عَبْرَ مَرَاكِزِ الرِّعَايَةِ الصِّحِّيَّةِ الْأَوَّلِيَّةِ.',
    synonyms_en: ['immunization'],
    synonyms_ar: ['التَّلْقِيحُ', 'التَّحْصِينُ'],
    idioms: [],
    usage_notes:
      'Mashreq and Gulf ministries commonly say «التَّطْعِيمُ» or «التَّحْصِينُ»; Maghrebi ministries favor «التَّلْقِيحُ» (from لَقَاحٌ, vaccine).',
    review_status: 'approved',
  },
  {
    id: 'hl-9',
    slug: 'health-physical-therapy',
    english_term: 'Physical therapy',
    arabic_term: 'الْعِلَاجُ الطَّبِيعِيُّ',
    transliteration: 'al-ʿilāj aṭ-ṭabīʿī',
    part_of_speech: 'noun phrase',
    category: 'Health',
    definition_en:
      'Rehabilitative care using targeted exercises, manual techniques, and movement to restore mobility and reduce pain.',
    definition_ar:
      'تَأْهِيلٌ طِبِّيٌّ يَعْتَمِدُ عَلَى التَّمَارِينِ الْعِلَاجِيَّةِ وَالْوَسَائِلِ الْفِيزْيَائِيَّةِ لِاسْتِعَادَةِ الْحَرَكَةِ وَتَخْفِيفِ الْأَلَمِ.',
    example_en: 'Six weeks of physical therapy helped her recover full knee mobility.',
    example_ar: 'سَاعَدَتْهَا سِتَّةُ أَسَابِيعَ مِنَ الْعِلَاجِ الطَّبِيعِيِّ عَلَى اسْتِعَادَةِ حَرَكَةِ الرُّكْبَةِ كَامِلَةً.',
    synonyms_en: ['physiotherapy'],
    synonyms_ar: ['التَّرْوِيضُ الطِّبِّيُّ', 'الْعِلَاجُ الْفِيزْيَائِيُّ'],
    idioms: [],
    usage_notes:
      '«الْعِلَاجُ الطَّبِيعِيُّ» is standard in Egypt, the Levant, and the Gulf; Morocco and Tunisia often use «التَّرْوِيضُ الطِّبِّيُّ».',
    review_status: 'approved',
  },
  {
    id: 'hl-10',
    slug: 'health-blood-pressure',
    english_term: 'Blood pressure',
    arabic_term: 'ضَغْطُ الدَّمِ',
    transliteration: 'ḍaghṭu d-dam',
    part_of_speech: 'noun phrase',
    category: 'Health',
    definition_en:
      'The force exerted by circulating blood against the walls of the body’s arteries.',
    definition_ar:
      'الْقُوَّةُ الَّتِي يَدْفَعُ بِهَا الدَّمُ جُدْرَانَ الشَّرَايِينِ أَثْنَاءَ دَوَرَانِهِ فِي الْجِسْمِ.',
    example_en: 'The nurse measured his blood pressure before the consultation.',
    example_ar: 'قَاسَتِ الْمُمَرِّضَةُ ضَغْطَ دَمِهِ قَبْلَ الدُّخُولِ إِلَى الطَّبِيبِ.',
    synonyms_en: ['arterial pressure'],
    synonyms_ar: ['الضَّغْطُ الشِّرْيَانِيُّ'],
    idioms: [],
    usage_notes:
      'High blood pressure is «ارْتِفَاعُ ضَغْطِ الدَّمِ»; in spoken Arabic it is often shortened simply to «الضَّغْط».',
    review_status: 'approved',
  },

  // ===================== TECHNOLOGY (10) =====================
  {
    id: 'tc-1',
    slug: 'technology-encryption',
    english_term: 'Encryption',
    arabic_term: 'التَّشْفِيرُ',
    transliteration: 'at-tashfīr',
    part_of_speech: 'noun',
    category: 'Technology',
    definition_en:
      'The process of encoding readable data into an unreadable format so that only authorized parties with the key can decode it.',
    definition_ar:
      'عَمَلِيَّةُ تَحْوِيلِ الْبَيَانَاتِ الْمَقْرُوءَةِ إِلَى صِيغَةٍ مَرْمُوزَةٍ لَا يَفُكُّهَا إِلَّا مَنْ يَمْلِكُ مِفْتَاحَ التَّشْفِيرِ الْمُخَوَّلَ.',
    example_en: 'End-to-end encryption protects private messages from unauthorized interception.',
    example_ar: 'يَحْمِي التَّشْفِيرُ التَّامُّ بَيْنَ الطَّرَفَيْنِ الرَّسَائِلَ الْخَاصَّةَ مِنَ الِاعْتِرَاضِ غَيْرِ الْمُصَرَّحِ بِهِ.',
    synonyms_en: ['cryptography'],
    synonyms_ar: ['التَّعْمِيَةُ'],
    idioms: [],
    usage_notes:
      '«التَّشْفِيرُ» is standard across modern software engineering; «التَّعْمِيَةُ» is the classical term coined by al-Kindi and still used in academic cryptography.',
    review_status: 'needs_review',
  },
  {
    id: 'tc-2',
    slug: 'technology-algorithm',
    english_term: 'Algorithm',
    arabic_term: 'خَوَارِزْمِيَّةٌ',
    transliteration: 'khawārizmiyya',
    part_of_speech: 'noun',
    category: 'Technology',
    definition_en:
      'A finite, step-by-step set of well-defined rules or instructions designed to solve a problem or perform a computation.',
    definition_ar:
      'مَجْمُوعَةٌ مُنَظَّمَةٌ وَمُحَدَّدَةٌ مِنَ الْخُطُوَاتِ الْمَنْطِقِيَّةِ لِحَلِّ مُشْكِلَةٍ أَوْ إِجْرَاءِ عَمَلِيَّةٍ حِسَابِيَّةٍ.',
    example_en: 'The search algorithm ranks entries by relevance and exact morphological match.',
    example_ar: 'تُرَتِّبُ خَوَارِزْمِيَّةُ الْبَحْثِ النَّتَائِجَ وَفْقَ الصِّلَةِ وَالتَّطَابُقِ الصَّرْفِيِّ الدَّقِيقِ.',
    synonyms_en: ['computational procedure'],
    synonyms_ar: ['مَنْهَجِيَّةٌ حِسَابِيَّةٌ'],
    idioms: [],
    usage_notes:
      'Named after the 9th-century scholar Muhammad ibn Musa al-Khwarizmi; plural is «خَوَارِزْمِيَّاتٌ».',
    review_status: 'approved',
  },
  {
    id: 'tc-3',
    slug: 'technology-artificial-intelligence',
    english_term: 'Artificial intelligence',
    arabic_term: 'الذَّكَاءُ الِاصْطِنَاعِيُّ',
    transliteration: 'adh-dhakāʾ al-iṣṭināʿī',
    part_of_speech: 'noun phrase',
    category: 'Technology',
    definition_en:
      'The capability of computer systems to perform tasks that typically require human cognitive abilities such as reasoning, perception, and language understanding.',
    definition_ar:
      'قُدْرَةُ الْأَنْظِمَةِ الْحَاسُوبِيَّةِ عَلَى أَدَاءِ مَهَامَّ تَتَطَلَّبُ عَادَةً ذَكَاءً بَشَرِيًّا كَالِاسْتِنْتَاجِ وَفَهْمِ اللُّغَةِ.',
    example_en: 'Researchers apply artificial intelligence to analyze historical Arabic manuscripts.',
    example_ar: 'يُوَظِّفُ الْبَاحِثُونَ الذَّكَاءَ الِاصْطِنَاعِيَّ فِي تَحْلِيلِ الْمَخْطُوطَاتِ الْعَرَبِيَّةِ التَّارِيخِيَّةِ.',
    synonyms_en: ['AI'],
    synonyms_ar: ['الذَّكَاءُ الصِّنَاعِيُّ'],
    idioms: [],
    usage_notes:
      '«الذَّكَاءُ الِاصْطِنَاعِيُّ» is the predominant MSA standard, though «الذَّكَاءُ الصِّنَاعِيُّ» also appears in Egyptian and Gulf tech media.',
    review_status: 'approved',
  },
  {
    id: 'tc-4',
    slug: 'technology-cloud-computing',
    english_term: 'Cloud computing',
    arabic_term: 'الْحَوْسَبَةُ السَّحَابِيَّةُ',
    transliteration: 'al-ḥawsaba as-saḥābiyya',
    part_of_speech: 'noun phrase',
    category: 'Technology',
    definition_en:
      'The on-demand delivery of computing services, servers, storage, and software over the internet.',
    definition_ar:
      'تَوْفِيرُ مَوَارِدِ الْحَوْسَبَةِ وَالتَّخْزِينِ وَالْبَرْمَجِيَّاتِ عَبْرَ شَبَكَةِ الْإِنْتَرْنِتْ عِنْدَ الطَّلَبِ.',
    example_en: 'Cloud computing enables small research teams to scale applications globally.',
    example_ar: 'تُمَكِّنُ الْحَوْسَبَةُ السَّحَابِيَّةُ فِرَقَ الْبَحْثِ الصَّغِيرَةَ مِنْ تَوْسِيعِ تَطْبِيقَاتِهَا عَالَمِيًّا.',
    synonyms_en: ['cloud services'],
    synonyms_ar: ['الْخَدَمَاتُ السَّحَابِيَّةُ'],
    idioms: [],
    usage_notes:
      '«الْحَوْسَبَةُ» is a modern MSA morphological coinage (فَوْعَلَة) derived from «حَاسُوبٌ» (computer).',
    review_status: 'approved',
  },
  {
    id: 'tc-5',
    slug: 'technology-cybersecurity',
    english_term: 'Cybersecurity',
    arabic_term: 'الْأَمْنُ السِّيبَرَانِيُّ',
    transliteration: 'al-amn as-sībarānī',
    part_of_speech: 'noun phrase',
    category: 'Technology',
    definition_en:
      'The practice of protecting networks, devices, and data from unauthorized access, disruption, or digital attack.',
    definition_ar:
      'حِمَايَةُ الشَّبَكَاتِ وَالْأَنْظِمَةِ الرَّقْمِيَّةِ وَالْبَيَانَاتِ مِنَ الِاخْتِرَاقِ أَوِ الْهَجَمَاتِ الْإِلِكْتْرُونِيَّةِ.',
    example_en: 'Universities now offer specialized master’s degrees in cybersecurity.',
    example_ar: 'تُقَدِّمُ الْجَامِعَاتُ الْآنَ بَرَامِجَ مَاجِسْتِير مُتَخَصِّصَةً فِي الْأَمْنِ السِّيبَرَانِيِّ.',
    synonyms_en: ['information security'],
    synonyms_ar: ['أَمْنُ الْمَعْلُومَاتِ', 'الْأَمْنُ الرَّقْمِيُّ'],
    idioms: [],
    usage_notes:
      '«الْأَمْنُ السِّيبَرَانِيُّ» is the official name used by national cybersecurity authorities across the Arab world.',
    review_status: 'approved',
  },
  {
    id: 'tc-6',
    slug: 'technology-open-source',
    english_term: 'Open source',
    arabic_term: 'مَفْتُوحُ الْمَصْدَرِ',
    transliteration: 'maftūḥu l-maṣdar',
    part_of_speech: 'adjective phrase',
    category: 'Technology',
    definition_en:
      'Software whose source code is made publicly available for inspection, modification, and redistribution under an open license.',
    definition_ar:
      'بَرْمَجِيَّاتٌ تُتَاحُ شَفْرَتُهَا الْمَصْدَرِيَّةُ لِلْعُمُومِ لِلِاطِّلَاعِ وَالتَّعْدِيلِ وَإِعَادَةِ التَّوْزِيعِ وَفْقَ رُخْصَةٍ حُرَّةٍ.',
    example_en: 'Open-source Arabic NLP libraries accelerate academic language tools.',
    example_ar: 'تُسَرِّعُ الْمَكْتَبَاتُ الْبَرْمَجِيَّةُ مَفْتُوحَةُ الْمَصْدَرِ تَطْوِيرَ أَدَوَاتِ مُعَالَجَةِ اللُّغَةِ الْعَرَبِيَّةِ.',
    synonyms_en: ['free and open-source'],
    synonyms_ar: ['حُرٌّ وَمَفْتُوحُ الْمَصْدَرِ'],
    idioms: [],
    usage_notes:
      'Agrees in gender with the modified noun: «بَرْنَامَجٌ مَفْتُوحُ الْمَصْدَرِ» (masc.) vs «مَكْتَبَةٌ مَفْتُوحَةُ الْمَصْدَرِ» (fem.).',
    review_status: 'approved',
  },
  {
    id: 'tc-7',
    slug: 'technology-database',
    english_term: 'Database',
    arabic_term: 'قَاعِدَةُ بَيَانَاتٍ',
    transliteration: 'qāʿidatu bayānāt',
    part_of_speech: 'noun phrase',
    category: 'Technology',
    definition_en:
      'An organized collection of structured data stored electronically for rapid retrieval, querying, and management.',
    definition_ar:
      'مَجْمُوعَةٌ مُنَظَّمَةٌ مِنَ الْبَيَانَاتِ الْمُهَيْكَلَةِ تُخَزَّنُ إِلِكْتْرُونِيًّا لِتَسْهِيلِ الْبَحْثِ وَالِاسْتِرْجَاعِ وَالْإِدَارَةِ.',
    example_en: 'The terminology database supports diacritic-insensitive Arabic queries.',
    example_ar: 'تَدْعَمُ قَاعِدَةُ بَيَانَاتِ الْمُصْطَلَحَاتِ الْبَحْثَ بِالْعَرَبِيَّةِ دُونَ التَّقَيُّدِ بِالتَّشْكِيلِ.',
    synonyms_en: ['data repository'],
    synonyms_ar: ['قَاعِدَةُ مُعْطَيَاتٍ'],
    idioms: [],
    usage_notes:
      'Mashreq and Gulf tech standards use «قَاعِدَةُ بَيَانَاتٍ», whereas North African Arabic also uses «قَاعِدَةُ مُعْطَيَاتٍ» (French base de données).',
    review_status: 'approved',
  },
  {
    id: 'tc-8',
    slug: 'technology-user-interface',
    english_term: 'User interface',
    arabic_term: 'وَاجِهَةُ الْمُسْتَخْدِمِ',
    transliteration: 'wājihatu l-mustakhdim',
    part_of_speech: 'noun phrase',
    category: 'Technology',
    definition_en:
      'The visual and interactive layer through which a human user interacts with a software application or device.',
    definition_ar:
      'الْجُزْءُ الْمَرْئِيُّ وَالتَّفَاعُلِيُّ الَّذِي يَتَوَاصَلُ مِنْ خِلَالِهِ الْمُسْتَخْدِمُ مَعَ التَّطْبِيقِ أَوِ الْجِهَازِ.',
    example_en: 'A bilingual user interface must support seamless right-to-left mirroring.',
    example_ar: 'يَجِبُ أَنْ تَدْعَمَ وَاجِهَةُ الْمُسْتَخْدِمِ ثُنَائِيَّةُ اللُّغَةِ الِاتِّجَاهَ مِنَ الْيَمِينِ إِلَى الْيَسَارِ بِسَلَاسَةٍ.',
    synonyms_en: ['UI'],
    synonyms_ar: ['الْوَاجِهَةُ الرُّسُومِيَّةُ'],
    idioms: [],
    usage_notes:
      'Paired with «تَجْرِبَةُ الْمُسْتَخْدِمِ» for User Experience (UX).',
    review_status: 'approved',
  },
  {
    id: 'tc-9',
    slug: 'technology-bandwidth',
    english_term: 'Bandwidth',
    arabic_term: 'عَرْضُ النِّطَاقِ التَّرَدُّدِيِّ',
    transliteration: 'ʿarḍu n-niṭāq at-taraddudī',
    part_of_speech: 'noun phrase',
    category: 'Technology',
    definition_en:
      'The maximum data transfer capacity of a network connection over a given period of time.',
    definition_ar:
      'السَّعَةُ الْقُصْوَى لِنَقْلِ الْبَيَانَاتِ عَبْرَ قَنَاةِ اتِّصَالٍ شَبَكِيٍّ خِلَالَ ثَانِيَةٍ وَاحِدَةٍ.',
    example_en: 'Compressing audio assets reduces bandwidth usage on mobile networks.',
    example_ar: 'يُقَلِّلُ ضَغْطُ الْمِلَفَّاتِ الصَّوْتِيَّةِ مِنْ اسْتِهْلَاكِ عَرْضِ النِّطَاقِ التَّرَدُّدِيِّ عَلَى شَبَكَاتِ الْهَاتِفِ.',
    synonyms_en: ['network capacity'],
    synonyms_ar: ['سَعَةُ النِّطَاقِ'],
    idioms: [],
    usage_notes:
      'Often shortened to «سَعَةُ النِّطَاقِ» in everyday web hosting and IT administration.',
    review_status: 'needs_review',
  },
  {
    id: 'tc-10',
    slug: 'technology-api',
    english_term: 'Application programming interface',
    arabic_term: 'وَاجِهَةُ بَرْمَجَةِ التَّطْبِيقَاتِ',
    transliteration: 'wājihatu barmajati t-taṭbīqāt',
    part_of_speech: 'noun phrase',
    category: 'Technology',
    definition_en:
      'A formal set of protocols and endpoints enabling two software applications to communicate and exchange data.',
    definition_ar:
      'مَجْمُوعَةٌ مِنَ الْقَوَاعِدِ وَالْبْرُوتُوكُولَاتِ الَّتِي تَسْمَحُ لِتَطْبِيقَيْنِ بِالتَّوَاصُلِ وَتَبَادُلِ الْبَيَانَاتِ بِأَمَانٍ.',
    example_en: 'The client communicates with the language model through a server-side API.',
    example_ar: 'يَتَوَاصَلُ الْمُتَصَفِّحُ مَعَ النَّمُوذَجِ اللُّغَوِيِّ عَبْرَ وَاجِهَةِ بَرْمَجَةِ التَّطْبِيقَاتِ عَلَى الْخَادِمِ.',
    synonyms_en: ['API'],
    synonyms_ar: ['الْوَاجِهَةُ الْبَرْمَجِيَّةُ'],
    idioms: [],
    usage_notes:
      'In Arabic developer communities, the acronym «API» is often kept in Latin script inside Arabic sentences alongside «وَاجِهَةُ بَرْمَجَةِ التَّطْبِيقَاتِ».',
    review_status: 'approved',
  },
];
