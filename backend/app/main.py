import logging
import os

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from app.api.auth_routes import router as auth_router
from app.database.init_db import init_db
from app.api.routes import router
from app.errors import AnalysisError
from app.api.scan_routes import router as scan_router
from app.api.report_routes import router as report_router
from app.api.threat_routes import router as threat_router
from app.api.intelligence_routes import router as intelligence_router


logger = logging.getLogger("scamlens")

DEFAULT_ORIGINS = "http://localhost:5173,http://127.0.0.1:5173"


def create_app() -> FastAPI:
    app = FastAPI(
        title="ScamLens API",
        version="1.0.0",
        description="Explainable, rule-based analysis of messages, URLs and QR codes. "
                    "Scores reflect suspicious indicators only and never guarantee safety.",
    )

    origins = [o.strip() for o in os.getenv("SCAMLENS_CORS_ORIGINS", DEFAULT_ORIGINS).split(",") if o.strip()]
    app.add_middleware(CORSMiddleware, allow_origins=origins, allow_methods=["GET", "POST", "PATCH", "DELETE"], allow_headers=["*"])

    @app.exception_handler(AnalysisError)
    async def handle_analysis_error(request: Request, exc: AnalysisError):
        return JSONResponse(status_code=exc.status_code, content={"detail": exc.message})

    @app.exception_handler(RequestValidationError)
    async def handle_validation_error(request: Request, exc: RequestValidationError):
        error = exc.errors()[0] if exc.errors() else {}
        message = str(error.get("msg", ""))
        if "file" in error.get("loc", ()):
            detail = "Please upload an image file."
        elif message.startswith("Value error, "):
            detail = message[len("Value error, "):]  # our own validator messages are user-safe
        else:
            detail = "Invalid request. Please check your input and try again."
        return JSONResponse(status_code=422, content={"detail": detail})

    @app.exception_handler(Exception)
    async def handle_unexpected_error(request: Request, exc: Exception):
        # Log only the error type: messages and uploads must never end up in logs.
        logger.error("Unhandled %s on %s", type(exc).__name__, request.url.path)
        return JSONResponse(status_code=500,
                            content={"detail": "Something went wrong while analyzing. Please try again."})
    @app.on_event("startup")
    def startup():
        if os.getenv("SCAMLENS_SKIP_DB_INIT") != "1":
            init_db()

    app.include_router(auth_router)
    app.include_router(router)
    app.include_router(scan_router)
    app.include_router(report_router)
    app.include_router(threat_router)
    app.include_router(intelligence_router)
    return app


app = create_app()
