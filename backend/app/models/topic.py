import uuid
from datetime import datetime
from sqlalchemy import Column, String, DateTime, ForeignKey
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship
from app.database import Base


class Topic(Base):
    __tablename__ = "topics"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    name = Column(String(255), nullable=False)
    difficulty = Column(String(50))
    color = Column(String(50), nullable=True)
    major_topic_id = Column(UUID(as_uuid=True), ForeignKey("major_topics.id"), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    major_topic = relationship("MajorTopic", back_populates="topics")
    resources = relationship("Resource", back_populates="topic", cascade="all, delete-orphan")
