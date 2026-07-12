from pathlib import Path

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from .core.config import settings
from .database import Base, SessionLocal, engine
from .routers import auth, content, gallery, guestbook, music, rsvp, schedule, upload, video
from .services.auth_service import bootstrap_admin

Base.metadata.create_all(bind=engine)

app = FastAPI(title=settings.PROJECT_NAME)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

settings.UPLOAD_DIR.mkdir(parents=True, exist_ok=True)

# ---- API routerlar (bular /admin va "/" statik mountlardan OLDIN ro'yxatga olinishi shart) ----
app.include_router(auth.router)
app.include_router(content.router)
app.include_router(gallery.router)
app.include_router(music.router)
app.include_router(video.router)
app.include_router(schedule.router)
app.include_router(rsvp.router)
app.include_router(guestbook.router)
app.include_router(upload.router)


@app.on_event("startup")
def on_startup() -> None:
    db = SessionLocal()
    try:
        bootstrap_admin(db)
    finally:
        db.close()


@app.get("/api/health")
def health():
    return {"status": "ok"}


# ---- Yuklangan fayllar (rasm/musiqa/video) ----
app.mount("/uploads", StaticFiles(directory=str(settings.UPLOAD_DIR)), name="uploads")

# ---- Admin panel va jamoat sayti — bitta serverda, bitta buyruq bilan ----
PROJECT_ROOT = Path(__file__).resolve().parent.parent.parent
ADMIN_DIR = PROJECT_ROOT / "admin"
FRONTEND_DIR = PROJECT_ROOT / "frontend"

if ADMIN_DIR.exists():
    app.mount("/admin", StaticFiles(directory=str(ADMIN_DIR), html=True), name="admin")

if FRONTEND_DIR.exists():
    # DIQQAT: bu eng oxirida bo'lishi SHART — aks holda boshqa barcha yo'llarni "yutib yuboradi"
    app.mount("/", StaticFiles(directory=str(FRONTEND_DIR), html=True), name="frontend")
