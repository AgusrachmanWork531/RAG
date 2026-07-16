import logging
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.config import settings
from app.api.routes import router
from app.db.database import init_db
from app.api.history_routes import history_router

# Konfigurasi logging — tampilkan semua log level INFO ke atas
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
    datefmt="%Y-%m-%d %H:%M:%S",
)

logger = logging.getLogger(__name__)

app = FastAPI(
    title=settings.app_name,
    version=settings.app_version,
    description="API for Local RAG System",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(router)

@app.on_event("startup")
async def on_startup():
    await init_db()

app.include_router(history_router)


@app.get("/")
async def root():
    logger.info("Root endpoint diakses.")
    return {"message": f"Welcome to {settings.app_name}. Visit /docs for documentation."}
