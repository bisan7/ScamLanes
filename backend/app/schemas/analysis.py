from typing import Literal

from pydantic import BaseModel, field_validator

MAX_MESSAGE_LENGTH = 5000
MAX_URL_LENGTH = 2048

RiskLevel = Literal["Low", "Medium", "High"]


class MessageRequest(BaseModel):
    text: str

    @field_validator("text")
    @classmethod
    def validate_text(cls, value: str) -> str:
        if not value.strip():
            raise ValueError("Please enter a message to analyze.")
        if len(value) > MAX_MESSAGE_LENGTH:
            raise ValueError(f"The message is too long (maximum {MAX_MESSAGE_LENGTH} characters).")
        return value


class UrlRequest(BaseModel):
    url: str

    @field_validator("url")
    @classmethod
    def validate_url(cls, value: str) -> str:
        if not value.strip():
            raise ValueError("Please enter a URL to check.")
        if len(value) > MAX_URL_LENGTH:
            raise ValueError(f"The URL is too long (maximum {MAX_URL_LENGTH} characters).")
        return value


class DetailItem(BaseModel):
    label: str
    value: str


class MessageAnalysis(BaseModel):
    score: int
    level: RiskLevel
    indicators: list[str]
    phrases: list[str]
    urls: list[str]
    recommendations: list[str]


class UrlAnalysis(BaseModel):
    score: int
    level: RiskLevel
    indicators: list[str]
    details: list[DetailItem]
    recommendations: list[str]


class QrAnalysis(BaseModel):
    decoded: str
    type: Literal["url", "text"]
    score: int
    level: RiskLevel
    indicators: list[str]
    recommendations: list[str]
    details: list[DetailItem] = []
