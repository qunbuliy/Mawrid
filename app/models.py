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
    REJECTED = "rejected"


CATEGORIES: list[dict[str, str]] = [
    {
        "slug": "football",
        "name": "Football",
        "name_ar": "كُرَةُ الْقَدَمِ",
        "name_fr": "Football",
        "name_es": "Fútbol",
        "description": "Tactics, officiating, match commentary, and pitch terminology.",
        "icon": "trophy",
    },
    {
        "slug": "journalism",
        "name": "Journalism",
        "name_ar": "الصِّحَافَةُ",
        "name_fr": "Journalisme",
        "name_es": "Periodismo",
        "description": "Newsroom reporting, editorial standards, and broadcast media.",
        "icon": "newspaper",
    },
    {
        "slug": "education",
        "name": "Education",
        "name_ar": "التَّعْلِيمُ",
        "name_fr": "Éducation",
        "name_es": "Educación",
        "description": "Pedagogy, academic institutions, assessment, and curricula.",
        "icon": "graduation-cap",
    },
    {
        "slug": "law",
        "name": "Law",
        "name_ar": "الْقَانُونُ",
        "name_fr": "Droit",
        "name_es": "Derecho",
        "description": "Constitutional principles, courts, contracts, and legal procedure.",
        "icon": "scale",
    },
    {
        "slug": "health",
        "name": "Health",
        "name_ar": "الصِّحَّةُ",
        "name_fr": "Santé",
        "name_es": "Salud",
        "description": "Clinical care, diagnostics, public health, and pharmacology.",
        "icon": "heart-pulse",
    },
    {
        "slug": "technology",
        "name": "Technology",
        "name_ar": "التِّقْنِيَّةُ",
        "name_fr": "Technologie",
        "name_es": "Tecnología",
        "description": "Software engineering, cybersecurity, networks, and computing.",
        "icon": "cpu",
    },
]

CATEGORY_NAMES: set[str] = {cat["name"] for cat in CATEGORIES}


def _safe_json_list(raw: str | None) -> list[Any]:
    if not raw:
        return []
    try:
        parsed = json.loads(raw)
        return parsed if isinstance(parsed, list) else []
    except (json.JSONDecodeError, TypeError):
        return []


class Term(Base):
    """Bilingual English-to-Arabic terminology entry."""

    __tablename__ = "terms"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    slug: Mapped[str] = mapped_column(String(180), unique=True, index=True, nullable=False)
    english_term: Mapped[str] = mapped_column(String(200), index=True, nullable=False)
    arabic_term: Mapped[str] = mapped_column(String(250), nullable=False)
    arabic_normalized: Mapped[str] = mapped_column(String(250), index=True, nullable=False)
    transliteration: Mapped[str] = mapped_column(String(250), nullable=False)
    part_of_speech: Mapped[str] = mapped_column(String(60), nullable=False)
    category: Mapped[str] = mapped_column(String(50), index=True, nullable=False)

    definition_en: Mapped[str] = mapped_column(Text, nullable=False)
    definition_ar: Mapped[str] = mapped_column(Text, nullable=False)
    example_en: Mapped[str] = mapped_column(Text, nullable=False)
    example_ar: Mapped[str] = mapped_column(Text, nullable=False)

    synonyms_en: Mapped[str | None] = mapped_column(Text, nullable=True)
    synonyms_ar: Mapped[str | None] = mapped_column(Text, nullable=True)
    idioms_json: Mapped[str | None] = mapped_column(Text, nullable=True)
    usage_notes: Mapped[str | None] = mapped_column(Text, nullable=True)

    review_status: Mapped[str] = mapped_column(
        String(30), default=ReviewStatus.NEEDS_REVIEW.value, index=True, nullable=False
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
    def synonyms_en_list(self) -> list[str]:
        return [str(item) for item in _safe_json_list(self.synonyms_en)]

    @property
    def synonyms_ar_list(self) -> list[str]:
        return [str(item) for item in _safe_json_list(self.synonyms_ar)]

    @property
    def idioms_list(self) -> list[dict[str, str]]:
        return [item for item in _safe_json_list(self.idioms_json) if isinstance(item, dict)]

    @property
    def category_slug(self) -> str:
        return self.category.lower()

    @property
    def review_label(self) -> str:
        if self.review_status == ReviewStatus.APPROVED.value:
            return "Approved"
        if self.review_status == ReviewStatus.REJECTED.value:
            return "Rejected"
        return "Needs review"

    def to_dict(self) -> dict[str, Any]:
        return {
            "id": self.id,
            "slug": self.slug,
            "english_term": self.english_term,
            "arabic_term": self.arabic_term,
            "transliteration": self.transliteration,
            "part_of_speech": self.part_of_speech,
            "category": self.category,
            "category_slug": self.category_slug,
            "definition_en": self.definition_en,
            "definition_ar": self.definition_ar,
            "example_en": self.example_en,
            "example_ar": self.example_ar,
            "synonyms_en": self.synonyms_en_list,
            "synonyms_ar": self.synonyms_ar_list,
            "idioms": self.idioms_list,
            "usage_notes": self.usage_notes or "",
            "review_status": self.review_status,
            "review_label": self.review_label,
            "is_ai_generated": self.is_ai_generated,
        }
