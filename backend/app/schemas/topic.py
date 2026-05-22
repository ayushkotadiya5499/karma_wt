from pydantic import BaseModel
from uuid import UUID
from typing import Optional
from datetime import datetime


class TopicBase(BaseModel):
    name: str
    difficulty: Optional[str] = None
    major_id: Optional[UUID] = None
    color: Optional[str] = None


class TopicCreate(TopicBase):
    pass


class TopicResponse(TopicBase):
    id: UUID
    major_name: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True
