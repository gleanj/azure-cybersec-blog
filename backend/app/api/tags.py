from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from ..core.database import get_db
from ..models.tag import Tag
from ..schemas.tag import Tag as TagSchema, TagCreate, TagUpdate
from ..api.deps import get_current_admin

router = APIRouter()


@router.get("/", response_model=List[TagSchema])
def get_tags(
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db)
):
    """Get all tags."""
    tags = db.query(Tag).offset(skip).limit(limit).all()
    return tags


@router.get("/{tag_id}", response_model=TagSchema)
def get_tag(tag_id: int, db: Session = Depends(get_db)):
    """Get a single tag by ID."""
    tag = db.query(Tag).filter(Tag.id == tag_id).first()
    if not tag:
        raise HTTPException(status_code=404, detail="Tag not found")
    return tag


@router.get("/slug/{slug}", response_model=TagSchema)
def get_tag_by_slug(slug: str, db: Session = Depends(get_db)):
    """Get a tag by slug."""
    tag = db.query(Tag).filter(Tag.slug == slug).first()
    if not tag:
        raise HTTPException(status_code=404, detail="Tag not found")
    return tag


@router.post("/", response_model=TagSchema)
def create_tag(
    tag_data: TagCreate,
    db: Session = Depends(get_db),
    current_admin: dict = Depends(get_current_admin)
):
    """Create a new tag."""
    # Check if slug already exists
    existing = db.query(Tag).filter(Tag.slug == tag_data.slug).first()
    if existing:
        raise HTTPException(status_code=400, detail="Slug already exists")

    tag = Tag(**tag_data.model_dump())
    db.add(tag)
    db.commit()
    db.refresh(tag)

    return tag


@router.put("/{tag_id}", response_model=TagSchema)
def update_tag(
    tag_id: int,
    tag_data: TagUpdate,
    db: Session = Depends(get_db),
    current_admin: dict = Depends(get_current_admin)
):
    """Update a tag."""
    tag = db.query(Tag).filter(Tag.id == tag_id).first()
    if not tag:
        raise HTTPException(status_code=404, detail="Tag not found")

    # Check if new slug conflicts
    if tag_data.slug and tag_data.slug != tag.slug:
        existing = db.query(Tag).filter(Tag.slug == tag_data.slug).first()
        if existing:
            raise HTTPException(status_code=400, detail="Slug already exists")

    update_dict = tag_data.model_dump(exclude_unset=True)
    for key, value in update_dict.items():
        setattr(tag, key, value)

    db.commit()
    db.refresh(tag)

    return tag


@router.delete("/{tag_id}")
def delete_tag(
    tag_id: int,
    db: Session = Depends(get_db),
    current_admin: dict = Depends(get_current_admin)
):
    """Delete a tag."""
    tag = db.query(Tag).filter(Tag.id == tag_id).first()
    if not tag:
        raise HTTPException(status_code=404, detail="Tag not found")

    db.delete(tag)
    db.commit()

    return {"message": "Tag deleted successfully"}
