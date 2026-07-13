import logging
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.core.config import settings
from app.core.logging import setup_logging

# Setup application logging
setup_logging()
logger = logging.getLogger("app.main")

# Initialize FastAPI App
app = FastAPI(
    title=settings.PROJECT_NAME,
    description="Backend API for AI-Powered Retail Analytics Platform",
    version="1.0.0",
    debug=settings.DEBUG
)

# CORS configurations
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Adjust for production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("startup")
async def startup_event():
    logger.info("Initializing AI-Powered Retail Analytics API Backend...")
    logger.info(f"Configuration settings loaded for project: {settings.PROJECT_NAME}")

@app.get("/")
async def root():
    return {
        "status": "healthy",
        "message": f"Welcome to {settings.PROJECT_NAME} Backend API Server",
        "version": "1.0.0"
    }

@app.get("/api/v1/health")
async def health_check():
    return {"status": "ok", "message": "Service is fully operational"}
