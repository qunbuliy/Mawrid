from datetime import date
from pathlib import Path

from fastapi import APIRouter, Depends, Request
from fastapi.responses import HTMLResponse
from fastapi.templating import Jinja2Templates
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import CATEGORIES, Term

TEMPLATES_DIR = Path(__file__).resolve().parent.parent / "templates"
templates = Jinja2Templates(directory=str(TEMPLATES_DIR))

router = APIRouter()


@router.get("/", response_class=HTMLResponse, name="home")
def home_page(request: Request, db: Session = Depends(get_db)) -> HTMLResponse:
    """Render the home page with category counts, Term of the Day, and sample terms."""
    rows = db.execute(
        select(Term.category, func.count(Term.id)).group_by(Term.category)
    ).all()
    counts_by_category = {category: count for category, count in rows}

    categories_with_counts = [
        {**cat, "count": counts_by_category.get(cat["name"], 0)}
        for cat in CATEGORIES
    ]

    all_terms = db.scalars(select(Term).order_by(Term.id.asc())).all()

    term_of_day = next((t for t in all_terms if t.is_term_of_day), None)
    if term_of_day is None and all_terms:
        day_index = date.today().toordinal() % len(all_terms)
        term_of_day = all_terms[day_index]

    return templates.TemplateResponse(
        request=request,
        name="home.html",
        context={
            "page_title": "Mawrid — English-to-Arabic Terminology Studio",
            "categories": categories_with_counts,
            "term_of_day": term_of_day,
            "sample_terms": all_terms,
            "sample_terms_data": [t.to_dict() for t in all_terms],
            "total_terms": len(all_terms),
        },
    )
