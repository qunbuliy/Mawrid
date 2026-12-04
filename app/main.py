from contextlib import asynccontextmanager
from pathlib import Path

from fastapi import Depends, FastAPI, Request
from fastapi.responses import HTMLResponse, JSONResponse
from fastapi.staticfiles import StaticFiles
from fastapi.templating import Jinja2Templates
from sqlalchemy import func, select
from sqlalchemy.orm import Session
from starlette.exceptions import HTTPException as StarletteHTTPException

from app.config import get_settings
from app.database import SessionLocal, get_db, init_db
from app.models import Term
from app.routers import pages
from app.sample_data import ensure_sample_data

BASE_DIR = Path(__file__).resolve().parent
STATIC_DIR = BASE_DIR / "static"
TEMPLATES_DIR = BASE_DIR / "templates"

templates = Jinja2Templates(directory=str(TEMPLATES_DIR))


@asynccontextmanager
async def lifespan(_: FastAPI):
    """Initialize database schema and load Phase 1 starter sample data."""
    init_db()
    with SessionLocal() as db:
        ensure_sample_data(db)
    yield


settings = get_settings()

app = FastAPI(
    title=settings.app_name,
    version="0.1.0",
    lifespan=lifespan,
)

app.mount("/static", StaticFiles(directory=str(STATIC_DIR)), name="static")
app.include_router(pages.router)


@app.get("/health", tags=["system"])
def health_check(db: Session = Depends(get_db)) -> JSONResponse:
    """Verify application and database connectivity."""
    count = db.scalar(select(func.count(Term.id))) or 0
    return JSONResponse({"status": "ok", "terms_count": count})


@app.exception_handler(StarletteHTTPException)
async def http_exception_handler(
    request: Request, exc: StarletteHTTPException
) -> HTMLResponse:
    """Render styled 404 page for missing routes."""
    if exc.status_code == 404:
        return templates.TemplateResponse(
            request=request,
            name="404.html",
            context={"page_title": "Page Not Found — Mawrid"},
            status_code=404,
        )
    return HTMLResponse(content=str(exc.detail), status_code=exc.status_code)
