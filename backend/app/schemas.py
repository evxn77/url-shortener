from pydantic import BaseModel, HttpUrl, field_validator, model_validator
from typing import Optional, List
from datetime import datetime


class URLCreate(BaseModel):
    original_url: str
    custom_alias: Optional[str] = None
    title: Optional[str] = None
    expires_at: Optional[datetime] = None

    @field_validator("original_url")
    @classmethod
    def validate_url(cls, v):
        if not v.startswith(("http://", "https://")):
            raise ValueError("URL must start with http:// or https://")
        return v

    @field_validator("custom_alias")
    @classmethod
    def validate_alias(cls, v):
        if v is None:
            return v
        if len(v) < 3 or len(v) > 30:
            raise ValueError("Custom alias must be between 3 and 30 characters")
        import re
        if not re.match(r"^[a-zA-Z0-9_-]+$", v):
            raise ValueError("Custom alias can only contain letters, numbers, hyphens, and underscores")
        return v.lower()


class URLResponse(BaseModel):
    id: int
    original_url: str
    short_code: str
    custom_alias: Optional[str] = None
    short_url: str
    title: Optional[str] = None
    created_at: datetime
    expires_at: Optional[datetime] = None
    is_active: bool
    total_clicks: int
    is_expired: bool

    class Config:
        from_attributes = True


class ClickResponse(BaseModel):
    id: int
    clicked_at: datetime
    browser: Optional[str] = None
    os: Optional[str] = None
    device_type: Optional[str] = None
    country: Optional[str] = None
    city: Optional[str] = None
    is_unique: bool

    class Config:
        from_attributes = True


class AnalyticsSummary(BaseModel):
    total_clicks: int
    unique_clicks: int
    browsers: dict
    os_stats: dict
    devices: dict
    countries: dict
    clicks_over_time: List[dict]


class URLWithAnalytics(BaseModel):
    url: URLResponse
    analytics: AnalyticsSummary


class PaginatedURLs(BaseModel):
    items: List[URLResponse]
    total: int
    page: int
    page_size: int
    total_pages: int


class QRCodeResponse(BaseModel):
    short_code: str
    qr_code_base64: str
