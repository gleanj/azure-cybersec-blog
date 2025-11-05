from sqlalchemy import Column, Integer, String, Text, DateTime, ForeignKey, Enum, Boolean
from sqlalchemy.orm import relationship
from datetime import datetime
import enum
from ..core.database import Base
from .tag import post_tags


class PostStatus(str, enum.Enum):
    DRAFT = "draft"
    NEEDS_REVIEW = "needs_review"
    PUBLISHED = "published"
    ARCHIVED = "archived"


class ContentSource(str, enum.Enum):
    AI_GENERATED = "ai_generated"
    HUMAN_WRITTEN = "human_written"
    AI_ASSISTED = "ai_assisted"


class Post(Base):
    __tablename__ = "posts"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(500), nullable=False)
    slug = Column(String(500), unique=True, nullable=False, index=True)
    excerpt = Column(Text)
    content = Column(Text, nullable=False)
    featured_image = Column(String(500))

    # Status and source tracking
    status = Column(Enum(PostStatus), default=PostStatus.DRAFT, nullable=False, index=True)
    content_source = Column(Enum(ContentSource), default=ContentSource.HUMAN_WRITTEN, nullable=False)

    # SEO
    meta_description = Column(Text)
    meta_keywords = Column(Text)

    # Reading metrics
    reading_time_minutes = Column(Integer)
    view_count = Column(Integer, default=0)

    # Featured flag
    is_featured = Column(Boolean, default=False, index=True)

    # External source info (for aggregated content)
    source_url = Column(String(1000))
    source_name = Column(String(255))
    source_published_at = Column(DateTime)

    # Timestamps
    created_at = Column(DateTime, default=datetime.utcnow, index=True)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    published_at = Column(DateTime, index=True)

    # Foreign keys
    author_id = Column(Integer, ForeignKey("authors.id", ondelete="SET NULL"))
    category_id = Column(Integer, ForeignKey("categories.id", ondelete="SET NULL"))

    # Relationships
    author = relationship("Author", back_populates="posts")
    category = relationship("Category", back_populates="posts")
    tags = relationship("Tag", secondary=post_tags, back_populates="posts")
