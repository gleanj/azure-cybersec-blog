from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import List, Optional
from datetime import datetime
from ..core.database import get_db
from ..models.post import Post, PostStatus
from ..models.tag import Tag
from ..schemas.post import Post as PostSchema, PostCreate, PostUpdate, PostList
from ..api.deps import get_current_admin
import re

router = APIRouter()


def calculate_reading_time(content: str) -> int:
    """Calculate reading time in minutes (avg 200 words/min)."""
    words = len(content.split())
    return max(1, round(words / 200))


def create_slug(title: str) -> str:
    """Create URL-friendly slug from title."""
    slug = title.lower()
    slug = re.sub(r'[^\w\s-]', '', slug)
    slug = re.sub(r'[-\s]+', '-', slug)
    return slug.strip('-')


@router.get("/", response_model=List[PostList])
def get_posts(
    skip: int = 0,
    limit: int = 20,
    status: Optional[PostStatus] = None,
    category_id: Optional[int] = None,
    tag_id: Optional[int] = None,
    search: Optional[str] = None,
    is_featured: Optional[bool] = None,
    db: Session = Depends(get_db)
):
    """Get all posts with optional filtering."""
    query = db.query(Post)

    # Apply filters
    if status:
        query = query.filter(Post.status == status)
    if category_id:
        query = query.filter(Post.category_id == category_id)
    if tag_id:
        query = query.join(Post.tags).filter(Tag.id == tag_id)
    if is_featured is not None:
        query = query.filter(Post.is_featured == is_featured)
    if search:
        search_term = f"%{search}%"
        query = query.filter(
            (Post.title.ilike(search_term)) |
            (Post.excerpt.ilike(search_term)) |
            (Post.content.ilike(search_term))
        )

    # Order by published date or created date
    query = query.order_by(Post.published_at.desc().nullslast(), Post.created_at.desc())

    posts = query.offset(skip).limit(limit).all()
    return posts


@router.get("/{post_id}", response_model=PostSchema)
def get_post(post_id: int, db: Session = Depends(get_db)):
    """Get a single post by ID."""
    post = db.query(Post).filter(Post.id == post_id).first()
    if not post:
        raise HTTPException(status_code=404, detail="Post not found")

    # Increment view count
    post.view_count += 1
    db.commit()

    return post


@router.get("/slug/{slug}", response_model=PostSchema)
def get_post_by_slug(slug: str, db: Session = Depends(get_db)):
    """Get a post by slug."""
    post = db.query(Post).filter(Post.slug == slug).first()
    if not post:
        raise HTTPException(status_code=404, detail="Post not found")

    # Increment view count
    post.view_count += 1
    db.commit()

    return post


@router.post("/", response_model=PostSchema)
def create_post(
    post_data: PostCreate,
    db: Session = Depends(get_db),
    current_admin: dict = Depends(get_current_admin)
):
    """Create a new post."""
    # Check if slug already exists
    existing = db.query(Post).filter(Post.slug == post_data.slug).first()
    if existing:
        raise HTTPException(status_code=400, detail="Slug already exists")

    # Calculate reading time
    reading_time = calculate_reading_time(post_data.content)

    # Extract tag IDs and remove from post_data
    tag_ids = post_data.tag_ids
    post_dict = post_data.model_dump(exclude={"tag_ids"})

    # Create post
    post = Post(**post_dict, reading_time_minutes=reading_time)

    # Add tags
    if tag_ids:
        tags = db.query(Tag).filter(Tag.id.in_(tag_ids)).all()
        post.tags = tags

    db.add(post)
    db.commit()
    db.refresh(post)

    return post


@router.put("/{post_id}", response_model=PostSchema)
def update_post(
    post_id: int,
    post_data: PostUpdate,
    db: Session = Depends(get_db),
    current_admin: dict = Depends(get_current_admin)
):
    """Update a post."""
    post = db.query(Post).filter(Post.id == post_id).first()
    if not post:
        raise HTTPException(status_code=404, detail="Post not found")

    # Check if new slug conflicts
    if post_data.slug and post_data.slug != post.slug:
        existing = db.query(Post).filter(Post.slug == post_data.slug).first()
        if existing:
            raise HTTPException(status_code=400, detail="Slug already exists")

    # Extract tag IDs
    tag_ids = post_data.tag_ids
    update_dict = post_data.model_dump(exclude_unset=True, exclude={"tag_ids"})

    # Update tags if provided
    if tag_ids is not None:
        tags = db.query(Tag).filter(Tag.id.in_(tag_ids)).all()
        post.tags = tags

    # Update reading time if content changed
    if post_data.content:
        update_dict["reading_time_minutes"] = calculate_reading_time(post_data.content)

    # Update published_at if status changed to published
    if post_data.status == PostStatus.PUBLISHED and post.status != PostStatus.PUBLISHED:
        update_dict["published_at"] = datetime.utcnow()

    # Apply updates
    for key, value in update_dict.items():
        setattr(post, key, value)

    db.commit()
    db.refresh(post)

    return post


@router.delete("/{post_id}")
def delete_post(
    post_id: int,
    db: Session = Depends(get_db),
    current_admin: dict = Depends(get_current_admin)
):
    """Delete a post."""
    post = db.query(Post).filter(Post.id == post_id).first()
    if not post:
        raise HTTPException(status_code=404, detail="Post not found")

    db.delete(post)
    db.commit()

    return {"message": "Post deleted successfully"}


@router.get("/related/{post_id}", response_model=List[PostList])
def get_related_posts(
    post_id: int,
    limit: int = 5,
    db: Session = Depends(get_db)
):
    """Get related posts based on category and tags."""
    post = db.query(Post).filter(Post.id == post_id).first()
    if not post:
        raise HTTPException(status_code=404, detail="Post not found")

    # Get posts from same category or with overlapping tags
    query = db.query(Post).filter(
        Post.id != post_id,
        Post.status == PostStatus.PUBLISHED
    )

    if post.category_id:
        query = query.filter(Post.category_id == post.category_id)

    # TODO: Could enhance with tag matching score
    related = query.order_by(Post.published_at.desc()).limit(limit).all()

    return related
