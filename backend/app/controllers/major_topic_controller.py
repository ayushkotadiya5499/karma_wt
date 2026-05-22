from uuid import UUID
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
from app.schemas.major_topic import MajorTopicCreate, MajorTopicResponse
from app.services.major_topic_service import MajorTopicService
from app.controllers.auth_controller import get_current_user

router = APIRouter(prefix="/api/major-topics", tags=["Major Topics"], dependencies=[Depends(get_current_user)])
service = MajorTopicService()


@router.get("", response_model=list[MajorTopicResponse])
def get_major_topics(db: Session = Depends(get_db)):
    return service.get_all(db)


@router.post("", response_model=MajorTopicResponse)
def create_major_topic(data: MajorTopicCreate, db: Session = Depends(get_db)):
    return service.create(db, data)


@router.delete("/{major_id}")
def delete_major_topic(major_id: UUID, db: Session = Depends(get_db)):
    success = service.delete(db, major_id)
    if not success:
        raise HTTPException(status_code=404, detail="Major topic not found")
    return {"message": "Major topic deleted successfully"}
