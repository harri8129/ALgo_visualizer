"""
Algorithm management API routes.
"""
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from app.database import get_db
from app.models.algorithm import Algorithm
from app.schemas.algorithm import AlgorithmCreate, AlgorithmResponse, AlgorithmUpdate

router = APIRouter()


@router.get("/", response_model=List[AlgorithmResponse])
async def get_algorithms(
    skip: int = 0,
    limit: int = 100,
    category: str = None,
    db: Session = Depends(get_db)
):
    """Get list of public and example algorithms."""
    query = db.query(Algorithm).filter(
        (Algorithm.is_public == True) | (Algorithm.is_example == True)
    )
    
    if category:
        query = query.filter(Algorithm.category == category)
    
    algorithms = query.offset(skip).limit(limit).all()
    return algorithms


@router.get("/{algorithm_id}", response_model=AlgorithmResponse)
async def get_algorithm(algorithm_id: int, db: Session = Depends(get_db)):
    """Get a specific algorithm by ID."""
    algorithm = db.query(Algorithm).filter(Algorithm.id == algorithm_id).first()
    
    if not algorithm:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Algorithm not found"
        )
    
    return algorithm


@router.post("/", response_model=AlgorithmResponse, status_code=status.HTTP_201_CREATED)
async def create_algorithm(
    algorithm: AlgorithmCreate,
    db: Session = Depends(get_db)
):
    """Create a new algorithm (requires authentication in production)."""
    db_algorithm = Algorithm(**algorithm.dict())
    db.add(db_algorithm)
    db.commit()
    db.refresh(db_algorithm)
    return db_algorithm


@router.put("/{algorithm_id}", response_model=AlgorithmResponse)
async def update_algorithm(
    algorithm_id: int,
    algorithm_update: AlgorithmUpdate,
    db: Session = Depends(get_db)
):
    """Update an existing algorithm."""
    db_algorithm = db.query(Algorithm).filter(Algorithm.id == algorithm_id).first()
    
    if not db_algorithm:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Algorithm not found"
        )
    
    # Update fields
    update_data = algorithm_update.dict(exclude_unset=True)
    for field, value in update_data.items():
        setattr(db_algorithm, field, value)
    
    db.commit()
    db.refresh(db_algorithm)
    return db_algorithm


@router.delete("/{algorithm_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_algorithm(algorithm_id: int, db: Session = Depends(get_db)):
    """Delete an algorithm."""
    db_algorithm = db.query(Algorithm).filter(Algorithm.id == algorithm_id).first()
    
    if not db_algorithm:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Algorithm not found"
        )
    
    db.delete(db_algorithm)
    db.commit()
    return None
