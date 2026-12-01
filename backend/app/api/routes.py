from fastapi import APIRouter, File, UploadFile
from fastapi.concurrency import run_in_threadpool

from app.errors import AnalysisError
from app.schemas.analysis import (MessageAnalysis, MessageRequest, QrAnalysis, UrlAnalysis, UrlRequest)
from app.services import message_analyzer, qr_analyzer, url_analyzer

router = APIRouter(prefix="/api")


@router.get("/health")
def health():
    return {"status": "ok"}


@router.post("/analyze/message", response_model=MessageAnalysis)
def analyze_message(payload: MessageRequest):
    return message_analyzer.analyze_message(payload.text)


@router.post("/analyze/url", response_model=UrlAnalysis)
def analyze_url(payload: UrlRequest):
    try:
        return url_analyzer.analyze_url(payload.url)
    except url_analyzer.InvalidUrlError:
        raise AnalysisError(422, "Please enter a valid web address, for example https://example.com.")


@router.post("/analyze/qr", response_model=QrAnalysis)
async def analyze_qr(file: UploadFile = File(...)):
    # Read one byte more than the limit so oversized files are detected without loading them fully.
    data = await file.read(qr_analyzer.MAX_FILE_BYTES + 1)
    return await run_in_threadpool(qr_analyzer.analyze_qr, data, file.filename or "")
