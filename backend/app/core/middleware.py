import time
import logging
from fastapi import Request
from starlette.middleware.base import BaseHTTPMiddleware
from app.core.config import settings

logger = logging.getLogger("app.middleware")

class RequestTimingMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next):
        start_time = time.time()
        
        try:
            response = await call_next(request)
        except Exception as e:
            # We catch exceptions here to log timing even on failure
            # The actual exception handler will format the response
            process_time = time.time() - start_time
            logger.error(f"Request failed: {request.method} {request.url.path} - Time: {process_time:.4f}s - Error: {str(e)}")
            raise e
            
        process_time = time.time() - start_time
        response.headers["X-Process-Time"] = str(process_time)
        
        if process_time > 1.0:
            logger.warning(f"Slow request detected: {request.method} {request.url.path} - Time: {process_time:.4f}s")
        else:
            logger.info(f"Request completed: {request.method} {request.url.path} - Status: {response.status_code} - Time: {process_time:.4f}s")
            
        return response
