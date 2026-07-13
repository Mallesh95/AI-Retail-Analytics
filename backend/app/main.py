import logging
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import settings
from app.core.logging import setup_logging
from app.core.exceptions import register_exception_handlers
from app.api.v1.router import api_router
from app.schemas.common import HealthResponse
from app.repositories.csv_repository import csv_repo

# Setup application logging
setup_logging(log_level=settings.LOG_LEVEL, log_file=settings.LOG_FILE)
logger = logging.getLogger("app.main")


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Lifecycle events for the FastAPI application."""
    logger.info("Initializing AI-Powered Retail Analytics API Backend...")
    logger.info(f"Configuration settings loaded for project: {settings.PROJECT_NAME}")
    
    # Load dataset repository on startup
    csv_repo.load_data()
    
    # Initialize ML Models (Train if missing)
    from app.ml.ml_manager import ml_manager
    ml_manager.initialize()
    
    yield
    
    logger.info("Shutting down AI-Powered Retail Analytics API Backend...")


# Initialize FastAPI App
app = FastAPI(
    title=settings.PROJECT_NAME,
    description="Backend API for AI-Powered Retail Analytics Platform",
    version=settings.APP_VERSION,
    debug=settings.DEBUG,
    lifespan=lifespan
)

# CORS configurations
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

from fastapi.middleware.gzip import GZipMiddleware
from app.core.middleware import RequestTimingMiddleware
from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.util import get_remote_address
from slowapi.errors import RateLimitExceeded
from slowapi.middleware import SlowAPIMiddleware

# Rate limiting setup
limiter = Limiter(key_func=get_remote_address, default_limits=["100/minute"])
app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)
app.add_middleware(SlowAPIMiddleware)

# Performance & Compression Middlewares
app.add_middleware(GZipMiddleware, minimum_size=1000)
app.add_middleware(RequestTimingMiddleware)

# Register custom exception handlers
register_exception_handlers(app)

# Include API Router
app.include_router(api_router, prefix=settings.API_V1_PREFIX)


from fastapi.staticfiles import StaticFiles

# Serve visualizations
import os
vis_path = os.path.join(os.path.dirname(os.path.dirname(__file__)), "dataset", "visualizations")
if os.path.exists(vis_path):
    app.mount("/visualizations", StaticFiles(directory=vis_path), name="visualizations")

@app.get("/", include_in_schema=False)
async def root():
    """Redirect to docs or return simple welcome message."""
    return {
        "status": "healthy",
        "message": f"Welcome to {settings.PROJECT_NAME} Backend API Server",
        "version": settings.APP_VERSION,
        "docs": "/docs"
    }

@app.get(f"{settings.API_V1_PREFIX}/health", response_model=HealthResponse, tags=["System"])
async def health_check():
    """Detailed health check endpoint."""
    from app.ml.ml_manager import ml_manager
    return HealthResponse(
        status="ok",
        version=settings.APP_VERSION,
        message="Service is fully operational",
        dataset_loaded=csv_repo.is_loaded(),
        model_loaded=ml_manager.is_initialized
    )

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app.main:app", host="0.0.0.0", port=8000, reload=False)
