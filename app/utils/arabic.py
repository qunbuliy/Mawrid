import re

# Arabic diacritics (harakat, shadda, sukun, tanwin, Quranic marks) and tatweel
_ARABIC_DIACRITICS_RE = re.compile(r"[\u064B-\u065F\u0670\u06D6-\u06ED\u0640]")
_WHITESPACE_RE = re.compile(r"\s+")
_NON_SLUG_RE = re.compile(r"[^a-z0-9]+")

_CHAR_MAP = str.maketrans(
    {
        "أ": "ا",
        "إ": "ا",
        "آ": "ا",
        "ٱ": "ا",
        "ى": "ي",
        "ة": "ه",
        "ؤ": "و",
        "ئ": "ي",
    }
)


def normalize_arabic(text: str) -> str:
    """Strip tashkeel/tatweel and normalize common Arabic letter variants for search."""
    if not text:
        return ""
    cleaned = _ARABIC_DIACRITICS_RE.sub("", text)
    cleaned = cleaned.translate(_CHAR_MAP)
    return _WHITESPACE_RE.sub(" ", cleaned).strip()


def slugify(text: str) -> str:
    """Create a clean URL slug from an English phrase."""
    lowered = text.lower().strip()
    slug = _NON_SLUG_RE.sub("-", lowered).strip("-")
    return slug or "term"
