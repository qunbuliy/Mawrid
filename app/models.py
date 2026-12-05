import json
from datetime import datetime
from enum import Enum
from typing import Any

from sqlalchemy import Boolean, DateTime, Integer, String, Text, func
from sqlalchemy.orm import Mapped, mapped_column

from app.database import Base


class ReviewStatus(str, Enum):
    APPROVED = "approved"
    NEEDS_REVIEW = "needs_review"
    FLAGGED = "flagged"


CATEGORIES: list[dict[str, Any]] = [
    {
        "slug": "city-and-transportation",
        "name": "City and Transportation",
        "name_ar": "الْمَدِينَةُ وَالْمُوَاصَلَاتُ",
        "name_fr": "Ville et Transports",
        "name_es": "Ciudad y Transporte",
        "description": "Urban transit, road networks, municipal infrastructure, and daily city navigation.",
        "icon": "car",
        "subcategories": [
            "Public Transit",
            "Roads & Vehicles",
            "Urban Infrastructure",
            "Travel & Navigation",
        ],
    },
    {
        "slug": "basic-verbs",
        "name": "Basic Verbs",
        "name_ar": "الْأَفْعَالُ الْأَسَاسِيَّةُ",
        "name_fr": "Verbes de base",
        "name_es": "Verbos básicos",
        "description": "High-frequency core verbs, conjugations (past/present/masdar), and derived verbal forms.",
        "icon": "zap",
        "subcategories": [
            "Daily Actions",
            "Movement & Travel",
            "Communication & Thought",
            "Social & Physical",
        ],
    },
    {
        "slug": "clothing",
        "name": "Clothing",
        "name_ar": "الْمَلَابِسُ وَالْأَزْيَاءُ",
        "name_fr": "Vêtements et Mode",
        "name_es": "Ropa y Moda",
        "description": "Everyday attire, traditional garments, footwear, accessories, and textile terminology.",
        "icon": "shirt",
        "subcategories": [
            "Everyday Wear",
            "Traditional & Formal",
            "Footwear & Accessories",
            "Fabrics & Tailoring",
        ],
    },
    {
        "slug": "crime-and-punishment",
        "name": "Crime and Punishment",
        "name_ar": "الْجَرِيمَةُ وَالْعِقَابُ",
        "name_fr": "Crime et Châtiment",
        "name_es": "Crimen y Castigo",
        "description": "Offenses, criminal justice, court procedures, penalties, and legal enforcement.",
        "icon": "scale",
        "subcategories": [
            "Offenses & Violations",
            "Courts & Trials",
            "Law Enforcement",
            "Sentencing & Corrections",
        ],
    },
    {
        "slug": "religion",
        "name": "Religion",
        "name_ar": "الدِّينُ وَالْعَقِيدَةُ",
        "name_fr": "Religion et Croyance",
        "name_es": "Religión y Creencia",
        "description": "Theology, acts of worship, classical religious terminology, rituals, and ethics.",
        "icon": "book-open",
        "subcategories": [
            "Creed & Belief",
            "Worship & Rituals",
            "Scripture & Jurisprudence",
            "Ethics & Spirituality",
        ],
    },
    {
        "slug": "sports-and-hobbies",
        "name": "Sports and Hobbies",
        "name_ar": "الرِّيَاضَةُ وَالْهِوَايَاتُ",
        "name_fr": "Sports et Loisirs",
        "name_es": "Deportes y Pasatiempos",
        "description": "Football tactics, competitive athletics, team sports, fitness, and recreational pastimes.",
        "icon": "trophy",
        "subcategories": [
            "Football & Team Sports",
            "Athletics & Fitness",
            "Rules & Officiating",
            "Recreation & Pastimes",
        ],
    },
    {
        "slug": "technology",
        "name": "Technology",
        "name_ar": "التِّقْنِيَّةُ وَالتَّكْنُولُوجْيَا",
        "name_fr": "Technologie",
        "name_es": "Tecnología",
        "description": "Software engineering, cybersecurity, cloud architecture, artificial intelligence, and hardware.",
        "icon": "cpu",
        "subcategories": [
            "Software & Computing",
            "Cybersecurity & Data",
            "Networks & Systems",
            "Artificial Intelligence",
        ],
    },
    {
        "slug": "war",
        "name": "War",
        "name_ar": "الْحَرْبُ وَالسِّلَاحُ",
        "name_fr": "Guerre et Défense",
        "name_es": "Guerra y Defensa",
        "description": "Military forces, arms, operational strategy, defense terminology, and peace treaties.",
        "icon": "shield",
        "subcategories": [
            "Military Branches",
            "Weapons & Defense",
            "Strategy & Operations",
            "Treaties & International Law",
        ],
    },
    {
        "slug": "work-and-money",
        "name": "Work and Money",
        "name_ar": "الْعَمَلُ وَالْمَالُ",
        "name_fr": "Travail et Finance",
        "name_es": "Trabajo y Dinero",
        "description": "Banking, corporate commerce, professional employment, media reporting, and economics.",
        "icon": "briefcase",
        "subcategories": [
            "Banking & Finance",
            "Employment & Careers",
            "Commerce & Trade",
            "Journalism & Media",
        ],
    },
]

CATEGORY_NAMES: set[str] = {cat["name"] for cat in CATEGORIES}


def _safe_json(raw: str | None, default: Any = None) -> Any:
    if not raw:
        return default
    try:
        return json.loads(raw)
    except (json.JSONDecodeError, TypeError):
        return default


class Term(Base):
    """Comprehensive English-to-Arabic terminology entry with dialect, plurals, and verb forms."""

    __tablename__ = "terms"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    slug: Mapped[str] = mapped_column(String(200), unique=True, index=True, nullable=False)
    english_term: Mapped[str] = mapped_column(String(200), index=True, nullable=False)
    english_meanings_json: Mapped[str | None] = mapped_column(Text, nullable=True)

    arabic_term: Mapped[str] = mapped_column(String(250), nullable=False)
    arabic_normalized: Mapped[str] = mapped_column(String(250), index=True, nullable=False)
    transliteration: Mapped[str] = mapped_column(String(250), nullable=False)

    egyptian_arabic: Mapped[str | None] = mapped_column(String(250), nullable=True)
    egyptian_transliteration: Mapped[str | None] = mapped_column(String(250), nullable=True)

    plural: Mapped[str | None] = mapped_column(String(250), nullable=True)
    plural_transliteration: Mapped[str | None] = mapped_column(String(250), nullable=True)

    verb_form_json: Mapped[str | None] = mapped_column(Text, nullable=True)

    part_of_speech: Mapped[str] = mapped_column(String(60), index=True, nullable=False)
    category: Mapped[str] = mapped_column(String(60), index=True, nullable=False)
    subcategory: Mapped[str] = mapped_column(String(100), default="General", index=True, nullable=False)

    definition_en: Mapped[str] = mapped_column(Text, nullable=False)
    definition_ar: Mapped[str] = mapped_column(Text, nullable=False)
    example_en: Mapped[str] = mapped_column(Text, nullable=False)
    example_ar: Mapped[str] = mapped_column(Text, nullable=False)

    synonyms_en: Mapped[str | None] = mapped_column(Text, nullable=True)
    synonyms_ar: Mapped[str | None] = mapped_column(Text, nullable=True)
    idioms_json: Mapped[str | None] = mapped_column(Text, nullable=True)
    usage_notes: Mapped[str | None] = mapped_column(Text, nullable=True)
    source_notes: Mapped[str | None] = mapped_column(Text, nullable=True)

    review_status: Mapped[str] = mapped_column(
        String(30), default=ReviewStatus.APPROVED.value, index=True, nullable=False
    )
    is_ai_generated: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    is_term_of_day: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), nullable=False
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now(), nullable=False
    )

    @property
    def english_meanings_list(self) -> list[str]:
        val = _safe_json(self.english_meanings_json, [])
        return [str(item) for item in val] if isinstance(val, list) else []

    @property
    def verb_form_data(self) -> dict[str, str] | None:
        val = _safe_json(self.verb_form_json, None)
        return val if isinstance(val, dict) else None

    @property
    def synonyms_en_list(self) -> list[str]:
        val = _safe_json(self.synonyms_en, [])
        return [str(item) for item in val] if isinstance(val, list) else []

    @property
    def synonyms_ar_list(self) -> list[str]:
        val = _safe_json(self.synonyms_ar, [])
        return [str(item) for item in val] if isinstance(val, list) else []

    @property
    def idioms_list(self) -> list[dict[str, str]]:
        val = _safe_json(self.idioms_json, [])
        return [item for item in val if isinstance(item, dict)] if isinstance(val, list) else []

    @property
    def category_slug(self) -> str:
        return self.category.lower().replace(" ", "-")

    @property
    def review_label(self) -> str:
        if self.review_status == ReviewStatus.APPROVED.value:
            return "Approved"
        if self.review_status == ReviewStatus.FLAGGED.value:
            return "Flagged for review"
        return "Needs review"

    def to_dict(self) -> dict[str, Any]:
        return {
            "id": str(self.id),
            "slug": self.slug,
            "category": self.category,
            "subcategory": self.subcategory,
            "english_term": self.english_term,
            "english_meanings": self.english_meanings_list,
            "arabic_term": self.arabic_term,
            "transliteration": self.transliteration,
            "egyptian_arabic": self.egyptian_arabic or "",
            "egyptian_transliteration": self.egyptian_transliteration or "",
            "plural": self.plural or "",
            "plural_transliteration": self.plural_transliteration or "",
            "verb_form": self.verb_form_data,
            "part_of_speech": self.part_of_speech,
            "definition_en": self.definition_en,
            "definition_ar": self.definition_ar,
            "example_en": self.example_en,
            "example_ar": self.example_ar,
            "synonyms_en": self.synonyms_en_list,
            "synonyms_ar": self.synonyms_ar_list,
            "idioms": self.idioms_list,
            "usage_notes": self.usage_notes or "",
            "source_notes": self.source_notes or "",
            "review_status": self.review_status,
            "review_label": self.review_label,
            "is_ai_generated": self.is_ai_generated,
            "is_term_of_day": self.is_term_of_day,
        }
