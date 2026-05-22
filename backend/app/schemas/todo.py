from pydantic import BaseModel, Field
from typing import Optional
from uuid import UUID
from datetime import datetime
from enum import Enum

class Priority(str, Enum):
    HIGH = "high"
    MEDIUM = "medium"
    LOW = "low"

class TodoBase(BaseModel):
    name: str = Field(..., min_length=1, max_length=500)
    priority: Priority = Priority.MEDIUM

class TodoCreate(TodoBase):
    pass

class TodoUpdate(BaseModel):
    name: Optional[str] = Field(None, min_length=1, max_length=500)
    priority: Optional[Priority] = None
    is_completed: Optional[bool] = None

class TodoResponse(TodoBase):
    id: UUID
    is_completed: bool
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True