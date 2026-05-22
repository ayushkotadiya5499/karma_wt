from pydantic import BaseModel
from uuid import UUID
from datetime import datetime


class MajorTopicBase(BaseModel):
    name: str


class MajorTopicCreate(MajorTopicBase):
    pass


class MajorTopicResponse(MajorTopicBase):
    id: UUID
    created_at: datetime

    class Config:
        from_attributes = True
