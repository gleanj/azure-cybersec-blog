from pydantic import BaseModel
from typing import Optional
from datetime import datetime
from ..models.source import SourceType


class SourceBase(BaseModel):
    name: str
    source_type: SourceType
    url: str
    is_active: bool = True
    config: Optional[str] = None


class SourceCreate(SourceBase):
    pass


class SourceUpdate(BaseModel):
    name: Optional[str] = None
    source_type: Optional[SourceType] = None
    url: Optional[str] = None
    is_active: Optional[bool] = None
    config: Optional[str] = None


class Source(SourceBase):
    id: int
    last_fetched_at: Optional[datetime] = None
    fetch_count: int
    error_count: int
    last_error: Optional[str] = None
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True
