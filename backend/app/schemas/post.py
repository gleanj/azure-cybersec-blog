from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime
from ..models.post import PostStatus, ContentSource


class TagInPost(BaseModel):
    id: int
    name: str
    slug: str

    class Config:
        from_attributes = True


class CategoryInPost(BaseModel):
    id: int
    name: str
    slug: str
    color: Optional[str] = None
    icon: Optional[str] = None

    class Config:
        from_attributes = True


class AuthorInPost(BaseModel):
    id: int
    name: str
    avatar_url: Optional[str] = None

    class Config:
        from_attributes = True


class PostBase(BaseModel):
    title: str
    slug: str
    excerpt: Optional[str] = None
    content: str
    featured_image: Optional[str] = None
    meta_description: Optional[str] = None
    meta_keywords: Optional[str] = None
    is_featured: bool = False
    source_url: Optional[str] = None
    source_name: Optional[str] = None
    source_published_at: Optional[datetime] = None


class PostCreate(PostBase):
    status: PostStatus = PostStatus.DRAFT
    content_source: ContentSource = ContentSource.HUMAN_WRITTEN
    author_id: Optional[int] = None
    category_id: Optional[int] = None
    tag_ids: List[int] = []


class PostUpdate(BaseModel):
    title: Optional[str] = None
    slug: Optional[str] = None
    excerpt: Optional[str] = None
    content: Optional[str] = None
    featured_image: Optional[str] = None
    status: Optional[PostStatus] = None
    content_source: Optional[ContentSource] = None
    meta_description: Optional[str] = None
    meta_keywords: Optional[str] = None
    is_featured: Optional[bool] = None
    author_id: Optional[int] = None
    category_id: Optional[int] = None
    tag_ids: Optional[List[int]] = None
    source_url: Optional[str] = None
    source_name: Optional[str] = None
    source_published_at: Optional[datetime] = None


class Post(PostBase):
    id: int
    status: PostStatus
    content_source: ContentSource
    reading_time_minutes: Optional[int] = None
    view_count: int
    created_at: datetime
    updated_at: datetime
    published_at: Optional[datetime] = None
    author: Optional[AuthorInPost] = None
    category: Optional[CategoryInPost] = None
    tags: List[TagInPost] = []

    class Config:
        from_attributes = True


class PostList(BaseModel):
    """Lighter version for list views."""
    id: int
    title: str
    slug: str
    excerpt: Optional[str] = None
    featured_image: Optional[str] = None
    status: PostStatus
    content_source: ContentSource
    reading_time_minutes: Optional[int] = None
    view_count: int
    is_featured: bool
    created_at: datetime
    published_at: Optional[datetime] = None
    author: Optional[AuthorInPost] = None
    category: Optional[CategoryInPost] = None
    tags: List[TagInPost] = []

    class Config:
        from_attributes = True
