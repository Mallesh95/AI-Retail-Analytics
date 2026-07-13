"""
Custom exception classes and global FastAPI exception handlers.
Provides structured JSON error responses for all error types.
"""
import logging
from fastapi import FastAPI, Request, status
from fastapi.responses import JSONResponse
from fastapi.exceptions import RequestValidationError
from pydantic import BaseModel

logger = logging.getLogger("app.exceptions")


# ── Custom Exception Classes ────────────────────────────────────────────────

class AppBaseException(Exception):
    """Base class for all application-specific exceptions."""
    def __init__(self, message: str, status_code: int = 500):
        self.message = message
        self.status_code = status_code
        super().__init__(message)


class DatasetNotFoundError(AppBaseException):
    """Raised when the CSV dataset file cannot be located."""
    def __init__(self, path: str = ""):
        super().__init__(
            message=f"Dataset not found at path: {path}. Run Phase 4 to generate the dataset.",
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
        )


class ModelNotLoadedError(AppBaseException):
    """Raised when a ML model joblib file is missing."""
    def __init__(self, model_name: str = ""):
        super().__init__(
            message=f"ML model '{model_name}' not loaded. Run Phase 6 to train the model.",
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
        )


class InvalidParameterError(AppBaseException):
    """Raised when a query or body parameter has an invalid value."""
    def __init__(self, param: str, reason: str = ""):
        super().__init__(
            message=f"Invalid parameter '{param}': {reason}",
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
        )


# ── Error Response Schema ───────────────────────────────────────────────────

class ErrorResponse(BaseModel):
    success: bool = False
    error: str
    detail: str = ""
    status_code: int


# ── Exception Handlers ──────────────────────────────────────────────────────

def _error_json(status_code: int, error: str, detail: str = "") -> JSONResponse:
    return JSONResponse(
        status_code=status_code,
        content=ErrorResponse(
            error=error,
            detail=detail,
            status_code=status_code,
        ).model_dump(),
    )


def register_exception_handlers(app: FastAPI) -> None:
    """Register all global exception handlers onto the FastAPI app instance."""

    @app.exception_handler(AppBaseException)
    async def app_exception_handler(request: Request, exc: AppBaseException) -> JSONResponse:
        logger.warning("AppException [%s]: %s — %s %s",
                       exc.status_code, exc.message, request.method, request.url)
        return _error_json(exc.status_code, type(exc).__name__, exc.message)

    @app.exception_handler(RequestValidationError)
    async def validation_exception_handler(request: Request, exc: RequestValidationError) -> JSONResponse:
        errors = "; ".join(
            f"{'.'.join(str(l) for l in e['loc'])}: {e['msg']}"
            for e in exc.errors()
        )
        logger.warning("ValidationError — %s %s | %s", request.method, request.url, errors)
        return _error_json(
            status.HTTP_422_UNPROCESSABLE_ENTITY,
            "ValidationError",
            errors,
        )

    @app.exception_handler(404)
    async def not_found_handler(request: Request, exc: Exception) -> JSONResponse:
        return _error_json(
            status.HTTP_404_NOT_FOUND,
            "NotFound",
            f"Route {request.method} {request.url.path} not found.",
        )

    @app.exception_handler(Exception)
    async def generic_exception_handler(request: Request, exc: Exception) -> JSONResponse:
        logger.error("Unhandled exception — %s %s | %s: %s",
                     request.method, request.url, type(exc).__name__, exc, exc_info=True)
        return _error_json(
            status.HTTP_500_INTERNAL_SERVER_ERROR,
            "InternalServerError",
            "An unexpected error occurred. Please try again.",
        )
