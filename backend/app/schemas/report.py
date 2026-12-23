
from pydantic import BaseModel, ConfigDict, Field

from app.schemas.common import UtcDatetime


class ReportCreate(BaseModel):
    report_type: str = Field(pattern="^(message|url)$")
    content: str = Field(min_length=3, max_length=10000)
    description: str | None = Field(default=None, max_length=2000)


class ReportReview(BaseModel):
    status: str = Field(pattern="^(Pending|Confirmed|Rejected)$")
    admin_note: str | None = Field(default=None, max_length=2000)


class ReportResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    user_id: int
    report_type: str
    content: str
    description: str | None
    status: str
    admin_note: str | None
    created_at: UtcDatetime
    reviewed_at: UtcDatetime | None


class ThreatResponse(BaseModel):
    """A confirmed threat as other users see it: no reporter identity."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    report_type: str
    content: str
    description: str | None
    status: str
    admin_note: str | None
    created_at: UtcDatetime
    reviewed_at: UtcDatetime | None
