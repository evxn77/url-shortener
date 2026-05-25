from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from contextlib import asynccontextmanager
import logging

from app.config import settings
from app.database import engine, Base
from app.routers import urls, redirect

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(message)s")
logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    logger.info("Creating database tables...")
    Base.metadata.create_all(bind=engine)
    logger.info("URL Shortener API started ✓")
    yield
    # Shutdown
    logger.info("Shutting down...")


app = FastAPI(
    title="URL Shortener API",
    description="""
## 🔗 URL Shortener with Analytics

A production-ready URL shortening service with detailed click analytics.

### Features
- **Shorten URLs** with optional custom aliases
- **Track clicks** with browser, OS, device, and location data
- **View analytics** with charts and statistics
- **QR code generation** for any short URL
- **Link expiration** support
- **Redis caching** for fast redirects
    """,
    version="1.0.0",
    docs_url="/api/docs",
    redoc_url="/api/redoc",
    lifespan=lifespan,
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.get_cors_origins() + ["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.exception_handler(404)
async def not_found_handler(request, exc):
    return JSONResponse(status_code=404, content={"detail": str(exc.detail)})


@app.exception_handler(500)
async def server_error_handler(request, exc):
    logger.error(f"Internal error: {exc}")
    return JSONResponse(status_code=500, content={"detail": "Internal server error"})


# Routers
app.include_router(urls.router)
app.include_router(redirect.router)


@app.get("/api/health")
async def health():
    return {"status": "ok", "version": "1.0.0"}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app.main:app", host="0.0.0.0", port=8000, reload=True)
