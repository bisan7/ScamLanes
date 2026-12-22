
from pydantic import BaseModel, ConfigDict, Field

from app.schemas.common import UtcDatetime


class ScanCreate(BaseModel):
    scan_type: str = Field(pattern="^(message|url|qr)$")
    input_data: str = Field(min_length=1, max_length=10000)
    risk_score: int = Field(ge=0, le=100)
    risk_level: str = Field(pattern="^(Low|Medium|High)$")
    result_json: str = Field(min_length=2)


class ScanResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    scan_type: str
    input_data: str
    risk_score: int
    risk_level: str
    result_json: str
    created_at: UtcDatetime
