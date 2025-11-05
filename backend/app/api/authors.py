from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from ..core.database import get_db
from ..models.author import Author
from ..schemas.author import Author as AuthorSchema, AuthorCreate, AuthorUpdate
from ..api.deps import get_current_admin

router = APIRouter()


@router.get("/", response_model=List[AuthorSchema])
def get_authors(
    skip: int = 0,
    limit: int = 50,
    db: Session = Depends(get_db)
):
    """Get all authors."""
    authors = db.query(Author).offset(skip).limit(limit).all()
    return authors


@router.get("/{author_id}", response_model=AuthorSchema)
def get_author(author_id: int, db: Session = Depends(get_db)):
    """Get a single author by ID."""
    author = db.query(Author).filter(Author.id == author_id).first()
    if not author:
        raise HTTPException(status_code=404, detail="Author not found")
    return author


@router.post("/", response_model=AuthorSchema)
def create_author(
    author_data: AuthorCreate,
    db: Session = Depends(get_db),
    current_admin: dict = Depends(get_current_admin)
):
    """Create a new author."""
    # Check if email already exists
    existing = db.query(Author).filter(Author.email == author_data.email).first()
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")

    author = Author(**author_data.model_dump())
    db.add(author)
    db.commit()
    db.refresh(author)

    return author


@router.put("/{author_id}", response_model=AuthorSchema)
def update_author(
    author_id: int,
    author_data: AuthorUpdate,
    db: Session = Depends(get_db),
    current_admin: dict = Depends(get_current_admin)
):
    """Update an author."""
    author = db.query(Author).filter(Author.id == author_id).first()
    if not author:
        raise HTTPException(status_code=404, detail="Author not found")

    # Check if new email conflicts
    if author_data.email and author_data.email != author.email:
        existing = db.query(Author).filter(Author.email == author_data.email).first()
        if existing:
            raise HTTPException(status_code=400, detail="Email already registered")

    update_dict = author_data.model_dump(exclude_unset=True)
    for key, value in update_dict.items():
        setattr(author, key, value)

    db.commit()
    db.refresh(author)

    return author


@router.delete("/{author_id}")
def delete_author(
    author_id: int,
    db: Session = Depends(get_db),
    current_admin: dict = Depends(get_current_admin)
):
    """Delete an author."""
    author = db.query(Author).filter(Author.id == author_id).first()
    if not author:
        raise HTTPException(status_code=404, detail="Author not found")

    db.delete(author)
    db.commit()

    return {"message": "Author deleted successfully"}
