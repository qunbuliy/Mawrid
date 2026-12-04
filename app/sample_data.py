import json
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models import ReviewStatus, Term
from app.utils.arabic import normalize_arabic, slugify

PHASE_1_SAMPLE_TERMS: list[dict] = [
    {
        "english_term": "Offside",
        "arabic_term": "التَّسَلُّلُ",
        "transliteration": "at-tasallul",
        "part_of_speech": "noun",
        "category": "Football",
        "definition_en": (
            "A rule infraction occurring when an attacking player is nearer to the "
            "opponent's goal line than both the ball and the second-last opponent when "
            "the ball is played to them."
        ),
        "definition_ar": (
            "مُخَالَفَةٌ تَقَعُ عِنْدَمَا يَكُونُ اللَّاعِبُ الْمُهَاجِمُ أَقْرَبَ إِلَى خَطِّ مَرْمَى الْخَصْمِ "
            "مِنَ الْكُرَةِ وَمِنْ ثَانِي آخِرِ مُدَافِعٍ لَحْظَةَ تَمْرِيرِ الْكُرَةِ إِلَيْهِ."
        ),
        "example_en": "The referee disallowed the goal after VAR confirmed the striker was offside.",
        "example_ar": "أَلْغَى الْحَكَمُ الْهَدَفَ بَعْدَ أَنْ أَكَّدَتْ تَقْنِيَةُ الْفِيدْيُو وُقُوعَ الْمُهَاجِمِ فِي مَوْقِعِ التَّسَلُّلِ.",
        "synonyms_en": ["offside position", "offside trap"],
        "synonyms_ar": ["مَوْقِعُ التَّسَلُّلِ", "مَصْيَدَةُ التَّسَلُّلِ"],
        "idioms": [
            {
                "en": "Caught in the offside trap",
                "ar": "وَقَعَ فِي مَصْيَدَةِ التَّسَلُّلِ",
                "transliteration": "waqaʿa fī maṣyadati t-tasallul",
            }
        ],
        "usage_notes": (
            "Modern Standard Arabic uses «التَّسَلُّل» across official FIFA Arabic broadcasts "
            "and press reports. In informal Egyptian and Levantine speech, speakers sometimes "
            "borrow the English word «أُوفْسَايْد» (ofsayd)."
        ),
        "review_status": ReviewStatus.APPROVED.value,
        "is_term_of_day": False,
    },
    {
        "english_term": "Press release",
        "arabic_term": "بَيَانٌ صَحَفِيٌّ",
        "transliteration": "bayān ṣaḥafī",
        "part_of_speech": "noun phrase",
        "category": "Journalism",
        "definition_en": (
            "An official written statement issued to news media to announce a "
            "development, event, or institutional position."
        ),
        "definition_ar": (
            "تَصْرِيحٌ رَسْمِيٌّ مَكْتُوبٌ يُوَجَّهُ إِلَى وَسَائِلِ الْإِعْلَامِ لِلْإِعْلَانِ عَنْ حَدَثٍ "
            "أَوْ مَوْقِفٍ مُؤَسَّسِيٍّ."
        ),
        "example_en": "The ministry issued a press release clarifying the new scholarship criteria.",
        "example_ar": "أَصْدَرَتِ الْوِزَارَةُ بَيَانًا صَحَفِيًّا تُوَضِّحُ فِيهِ مَعَايِيرَ الْمِنَحِ الدِّرَاسِيَّةِ الْجَدِيدَةِ.",
        "synonyms_en": ["media release", "official statement"],
        "synonyms_ar": ["بَيَانٌ إِعْلَامِيٌّ", "تَصْرِيحٌ صَحَفِيٌّ"],
        "idioms": [],
        "usage_notes": (
            "«بَيَانٌ صَحَفِيٌّ» is the established MSA newsroom term. In Maghrebi Arabic "
            "journalism, «بَلَاغٌ صَحَفِيٌّ» is also widely used."
        ),
        "review_status": ReviewStatus.APPROVED.value,
        "is_term_of_day": False,
    },
    {
        "english_term": "Curriculum",
        "arabic_term": "مَنْهَجٌ دِرَاسِيٌّ",
        "transliteration": "manhaj dirāsī",
        "part_of_speech": "noun phrase",
        "category": "Education",
        "definition_en": (
            "The structured set of courses, learning objectives, and instructional "
            "materials offered by an educational institution."
        ),
        "definition_ar": (
            "مَجْمُوعَةُ الْمَوَادِّ وَالْأَهْدَافِ التَّعْلِيمِيَّةِ وَالْمُحْتَوَى الْمُنَظَّمِ "
            "الَّذِي تُقَدِّمُهُ الْمُؤَسَّسَةُ التَّعْلِيمِيَّةُ."
        ),
        "example_en": "The university updated its Arabic linguistics curriculum to include corpus methods.",
        "example_ar": "حَدَّثَتِ الْجَامِعَةُ مَنْهَجَهَا الدِّرَاسِيَّ فِي اللِّسَانِيَّاتِ الْعَرَبِيَّةِ لِيَشْمَلَ مَنَاهِجَ الْمُدَوَّنَاتِ اللُّغَوِيَّةِ.",
        "synonyms_en": ["syllabus", "course of study"],
        "synonyms_ar": ["مُقَرَّرٌ دِرَاسِيٌّ", "مِنْهَاجٌ تَعْلِيمِيٌّ"],
        "idioms": [],
        "usage_notes": (
            "In MSA, «مَنْهَجٌ دِرَاسِيٌّ» (plural: مَنَاهِجُ دِرَاسِيَّةٌ) denotes the full curriculum, "
            "whereas «مُقَرَّرٌ» refers to an individual course. In Levantine and Gulf ministries "
            "of education, «مِنْهَاجٌ» is equally standard."
        ),
        "review_status": ReviewStatus.APPROVED.value,
        "is_term_of_day": True,
    },
    {
        "english_term": "Due process",
        "arabic_term": "الْإِجْرَاءَاتُ الْقَانُونِيَّةُ الْوَاجِبَةُ",
        "transliteration": "al-ijrāʾāt al-qānūniyya al-wājiba",
        "part_of_speech": "noun phrase",
        "category": "Law",
        "definition_en": (
            "The legal requirement that the state must respect all fair procedural "
            "rights owed to a person before depriving them of liberty or property."
        ),
        "definition_ar": (
            "الضَّمَانَاتُ وَالْإِجْرَاءَاتُ الْقَضَائِيَّةُ الْعَادِلَةُ الَّتِي يَجِبُ اتِّبَاعُهَا قَانُونًا "
            "قَبْلَ الْمَسَاسِ بِحُقُوقِ الْفَرْدِ أَوْ حُرِّيَّتِهِ."
        ),
        "example_en": "Every defendant is entitled to due process and legal representation under the constitution.",
        "example_ar": "يَحِقُّ لِكُلِّ مُتَّهَمٍ التَّمَتُّعُ بِالْإِجْرَاءَاتِ الْقَانُونِيَّةِ الْوَاجِبَةِ وَالِاسْتِعَانَةِ بِمُحَامٍ بِمُوجَبِ الدُّسْتُورِ.",
        "synonyms_en": ["procedural fairness", "fair trial guarantees"],
        "synonyms_ar": ["ضَمَانَاتُ الْمُحَاكَمَةِ الْعَادِلَةِ", "الْأُصُولُ الْقَانُونِيَّةُ"],
        "idioms": [],
        "usage_notes": (
            "Legal Arabic avoids word-for-word rendering. «الْإِجْرَاءَاتُ الْقَانُونِيَّةُ الْوَاجِبَةُ» "
            "is standard in constitutional instruments, while Levantine courts often use «الْأُصُولُ الْقَانُونِيَّةُ»."
        ),
        "review_status": ReviewStatus.NEEDS_REVIEW.value,
        "is_term_of_day": False,
    },
    {
        "english_term": "Chronic condition",
        "arabic_term": "حَالَةٌ مَرَضِيَّةٌ مُزْمِنَةٌ",
        "transliteration": "ḥāla maraḍiyya muzmina",
        "part_of_speech": "noun phrase",
        "category": "Health",
        "definition_en": (
            "A long-lasting health condition or illness that persists over an extended "
            "period and requires ongoing medical management."
        ),
        "definition_ar": (
            "حَالَةٌ صِحِّيَّةٌ أَوْ مَرَضٌ يَسْتَمِرُّ لِفَتْرَةٍ طَوِيلَةٍ وَيَتَطَلَّبُ رِعَايَةً طِبِّيَّةً مُتَوَاصِلَةً."
        ),
        "example_en": "Regular monitoring helps patients manage a chronic condition such as diabetes.",
        "example_ar": "تُسَاعِدُ الْمُتَابَعَةُ الدَّوْرِيَّةُ الْمَرْضَى عَلَى التَّعَايُشِ مَعَ أَيِّ حَالَةٍ مَرَضِيَّةٍ مُزْمِنَةٍ كَالسُّكَّرِيِّ.",
        "synonyms_en": ["chronic illness", "long-term condition"],
        "synonyms_ar": ["مَرَضٌ مُزْمِنٌ", "دَاءٌ مُزْمِنٌ"],
        "idioms": [],
        "usage_notes": (
            "«مُزْمِنٌ» (from the root ز-م-ن) is universally used in both MSA medical literature "
            "and spoken Arabic dialects across the region."
        ),
        "review_status": ReviewStatus.APPROVED.value,
        "is_term_of_day": False,
    },
    {
        "english_term": "Encryption",
        "arabic_term": "التَّشْفِيرُ",
        "transliteration": "at-tashfīr",
        "part_of_speech": "noun",
        "category": "Technology",
        "definition_en": (
            "The process of encoding readable data into an unreadable format so that "
            "only authorized parties with the proper key can decode it."
        ),
        "definition_ar": (
            "عَمَلِيَّةُ تَحْوِيلِ الْبَيَانَاتِ الْمَقْرُوءَةِ إِلَى صِيغَةٍ مَرْمُوزَةٍ "
            "لَا يَفُكُّهَا إِلَّا مَنْ يَمْلِكُ مِفْتَاحَ التَّشْفِيرِ الْمُخَوَّلَ."
        ),
        "example_en": "End-to-end encryption protects private messages from unauthorized interception.",
        "example_ar": "يَحْمِي التَّشْفِيرُ التَّامُّ بَيْنَ الطَّرَفَيْنِ الرَّسَائِلَ الْخَاصَّةَ مِنَ الِاعْتِرَاضِ غَيْرِ الْمُصَرَّحِ بِهِ.",
        "synonyms_en": ["cryptography", "ciphering"],
        "synonyms_ar": ["التَّعْمِيَةُ", "الرَّمْزُ الْأَمْنِيُّ"],
        "idioms": [],
        "usage_notes": (
            "«التَّشْفِيرُ» is the standard modern MSA term in software engineering and cybersecurity, "
            "while classical Arabic scholarship coined «التَّعْمِيَةُ»."
        ),
        "review_status": ReviewStatus.NEEDS_REVIEW.value,
        "is_term_of_day": False,
    },
]


def ensure_sample_data(db: Session) -> int:
    """Populate the database with Phase 1 sample terms if it is currently empty."""
    existing = db.scalar(select(Term.id).limit(1))
    if existing is not None:
        return 0

    created = 0
    for item in PHASE_1_SAMPLE_TERMS:
        slug = slugify(f"{item['category']}-{item['english_term']}")
        term = Term(
            slug=slug,
            english_term=item["english_term"],
            arabic_term=item["arabic_term"],
            arabic_normalized=normalize_arabic(item["arabic_term"]),
            transliteration=item["transliteration"],
            part_of_speech=item["part_of_speech"],
            category=item["category"],
            definition_en=item["definition_en"],
            definition_ar=item["definition_ar"],
            example_en=item["example_en"],
            example_ar=item["example_ar"],
            synonyms_en=json.dumps(item["synonyms_en"], ensure_ascii=False),
            synonyms_ar=json.dumps(item["synonyms_ar"], ensure_ascii=False),
            idioms_json=json.dumps(item["idioms"], ensure_ascii=False),
            usage_notes=item["usage_notes"],
            review_status=item["review_status"],
            is_ai_generated=False,
            is_term_of_day=item["is_term_of_day"],
        )
        db.add(term)
        created += 1

    db.commit()
    return created
