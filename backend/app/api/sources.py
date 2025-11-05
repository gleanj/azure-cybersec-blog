from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from ..core.database import get_db
from ..models.source import Source
from ..schemas.source import Source as SourceSchema, SourceCreate, SourceUpdate
from ..api.deps import get_current_admin

router = APIRouter()


@router.get("/", response_model=List[SourceSchema])
def get_sources(
    skip: int = 0,
    limit: int = 50,
    active_only: bool = False,
    db: Session = Depends(get_db)
):
    """Get all content sources."""
    query = db.query(Source)
    if active_only:
        query = query.filter(Source.is_active == True)

    sources = query.offset(skip).limit(limit).all()
    return sources


@router.get("/{source_id}", response_model=SourceSchema)
def get_source(source_id: int, db: Session = Depends(get_db)):
    """Get a single source by ID."""
    source = db.query(Source).filter(Source.id == source_id).first()
    if not source:
        raise HTTPException(status_code=404, detail="Source not found")
    return source


@router.post("/", response_model=SourceSchema)
def create_source(
    source_data: SourceCreate,
    db: Session = Depends(get_db),
    current_admin: dict = Depends(get_current_admin)
):
    """Create a new content source."""
    source = Source(**source_data.model_dump())
    db.add(source)
    db.commit()
    db.refresh(source)

    return source


@router.put("/{source_id}", response_model=SourceSchema)
def update_source(
    source_id: int,
    source_data: SourceUpdate,
    db: Session = Depends(get_db),
    current_admin: dict = Depends(get_current_admin)
):
    """Update a source."""
    source = db.query(Source).filter(Source.id == source_id).first()
    if not source:
        raise HTTPException(status_code=404, detail="Source not found")

    update_dict = source_data.model_dump(exclude_unset=True)
    for key, value in update_dict.items():
        setattr(source, key, value)

    db.commit()
    db.refresh(source)

    return source


@router.delete("/{source_id}")
def delete_source(
    source_id: int,
    db: Session = Depends(get_db),
    current_admin: dict = Depends(get_current_admin)
):
    """Delete a source."""
    source = db.query(Source).filter(Source.id == source_id).first()
    if not source:
        raise HTTPException(status_code=404, detail="Source not found")

    db.delete(source)
    db.commit()

    return {"message": "Source deleted successfully"}
