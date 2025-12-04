"""
Algorithm database model.
"""
from sqlalchemy import Column, Integer, String, Text, DateTime, ForeignKey, Boolean
from sqlalchemy.orm import relationship
from datetime import datetime
from app.database import Base


class Algorithm(Base):
    """Algorithm model for storing user-created and example algorithms."""
    
    __tablename__ = "algorithms"
    
    id = Column(Integer, primary_key=True, index=True)
    title = Column(String, nullable=False)
    description = Column(Text)
    code = Column(Text, nullable=False)
    language = Column(String, default="python")
    category = Column(String)  # sorting, searching, graph, dp, etc.
    difficulty = Column(String)  # easy, medium, hard
    is_public = Column(Boolean, default=False)
    is_example = Column(Boolean, default=False)
    owner_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relationships
    owner = relationship("User", back_populates="algorithms")
