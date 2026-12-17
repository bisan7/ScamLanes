
from pydantic import BaseModel, Field


class IntelligenceMatchResponse(BaseModel):
    report_id: int
    report_type: str
    status: str
    content: str
    similarity_score: int = Field(ge=0, le=100)
    similarity_reasons: list[str]


class IntelligenceAnalysisResponse(BaseModel):
    report_id: int
    total_matches: int
    matches: list[IntelligenceMatchResponse]
