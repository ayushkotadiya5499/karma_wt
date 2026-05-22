from uuid import UUID
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
from app.schemas.topic import TopicCreate, TopicResponse
from app.services.topic_service import TopicService
from app.models.major_topic import MajorTopic
from app.controllers.auth_controller import get_current_user

router = APIRouter(prefix="/api/topics", tags=["Topics"], dependencies=[Depends(get_current_user)])
service = TopicService()


def build_topic_response(db: Session, topic) -> dict:
    major_name = None
    if topic.major_topic_id:
        major = db.query(MajorTopic).filter(MajorTopic.id == topic.major_topic_id).first()
        if major:
            major_name = major.name
    return {
        "id": topic.id,
        "name": topic.name,
        "difficulty": topic.difficulty,
        "major_id": topic.major_topic_id,
        "major_name": major_name,
        "created_at": topic.created_at,
    }


@router.get("", response_model=list[dict])
def get_topics(
    major_id: UUID | None = None,
    difficulty: str | None = None,
    db: Session = Depends(get_db)
):
    topics = service.get_all(db, major_id, difficulty)
    return [build_topic_response(db, t) for t in topics]


@router.post("", response_model=dict)
def create_topic(data: TopicCreate, db: Session = Depends(get_db)):
    topic = service.create(db, data)
    return build_topic_response(db, topic)


@router.get("/{topic_id}", response_model=dict)
def get_topic(topic_id: UUID, db: Session = Depends(get_db)):
    topic = service.get_by_id(db, topic_id)
    if not topic:
        raise HTTPException(status_code=404, detail="Topic not found")
    return build_topic_response(db, topic)


@router.delete("/{topic_id}")
def delete_topic(topic_id: UUID, db: Session = Depends(get_db)):
    success = service.delete(db, topic_id)
    if not success:
        raise HTTPException(status_code=404, detail="Topic not found")
    return {"message": "Topic deleted successfully"}
