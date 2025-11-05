from sqlalchemy import Column, Integer, String, Text, DateTime, Boolean, Enum
from datetime import datetime
import enum
from ..core.database import Base


class SourceType(str, enum.Enum):
    RSS = "rss"
    CVE_API = "cve_api"
    ARXIV = "arxiv"
    CUSTOM = "custom"


class Source(Base):
    """Content sources for the aggregator."""
    __tablename__ = "sources"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(255), nullable=False)
    source_type = Column(Enum(SourceType), nullable=False)
    url = Column(String(1000), nullable=False)
    is_active = Column(Boolean, default=True)

    # Configuration (JSON string for flexibility)
    config = Column(Text)  # Can store JSON for API keys, filters, etc.

    # Tracking
    last_fetched_at = Column(DateTime)
    fetch_count = Column(Integer, default=0)
    error_count = Column(Integer, default=0)
    last_error = Column(Text)

    # Timestamps
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
