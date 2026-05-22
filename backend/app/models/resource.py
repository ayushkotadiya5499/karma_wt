import uuid
from sqlalchemy import Column, String, ForeignKey
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship
from app.database import Base


class Resource(Base):
    __tablename__ = "resources"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    topic_id = Column(UUID(as_uuid=True), ForeignKey("topics.id"), nullable=False)
    type = Column(String(50))  # video/audio/pdf/link/youtube/code/image
    description = Column(String(500))
    path_or_url = Column(String(500))
    original_filename = Column(String(255), nullable=True)
    youtube_video_id = Column(String(100), nullable=True)
    thumbnail_path = Column(String(255), nullable=True)

    topic = relationship("Topic", back_populates="resources")
