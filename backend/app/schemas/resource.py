from pydantic import BaseModel
from uuid import UUID
from typing import Optional


class ResourceBase(BaseModel):
    topic_id: UUID
    type: str
    description: str
    path_or_url: str
    original_filename: Optional[str] = None
    youtube_video_id: Optional[str] = None
    thumbnail_path: Optional[str] = None


class ResourceCreate(ResourceBase):
    pass


class ResourceResponse(ResourceBase):
    id: UUID

    class Config:
        from_attributes = True
