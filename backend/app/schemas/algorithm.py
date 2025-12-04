"""
Algorithm Pydantic schemas for request/response validation.
"""
from pydantic import BaseModel
from datetime import datetime
from typing import Optional


class AlgorithmBase(BaseModel):
    """Base algorithm schema."""
    title: str
    description: Optional[str] = None
    code: str
    language: str = "python"
    category: Optional[str] = None
    difficulty: Optional[str] = None
    is_public: bool = False


class AlgorithmCreate(AlgorithmBase):
    """Schema for creating an algorithm."""
    pass


class AlgorithmUpdate(BaseModel):
    """Schema for updating an algorithm."""
    title: Optional[str] = None
    description: Optional[str] = None
    code: Optional[str] = None
    category: Optional[str] = None
    difficulty: Optional[str] = None
    is_public: Optional[bool] = None


class AlgorithmResponse(AlgorithmBase):
    """Schema for algorithm response."""
    id: int
    owner_id: Optional[int]
    is_example: bool
    created_at: datetime
    updated_at: datetime
    
    class Config:
        from_attributes = True
