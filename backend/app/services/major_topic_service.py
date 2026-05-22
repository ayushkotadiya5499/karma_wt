from uuid import UUID
from sqlalchemy.orm import Session
from app.models.major_topic import MajorTopic
from app.schemas.major_topic import MajorTopicCreate


class MajorTopicService:
    def get_all(self, db: Session) -> list[MajorTopic]:
        return db.query(MajorTopic).all()

    def get_by_id(self, db: Session, major_id: UUID) -> MajorTopic | None:
        return db.query(MajorTopic).filter(MajorTopic.id == major_id).first()

    def create(self, db: Session, data: MajorTopicCreate) -> MajorTopic:
        major_topic = MajorTopic(name=data.name)
        db.add(major_topic)
        db.commit()
        db.refresh(major_topic)
        return major_topic

    def delete(self, db: Session, major_id: UUID) -> bool:
        major_topic = self.get_by_id(db, major_id)
        if not major_topic:
            return False
        db.delete(major_topic)
        db.commit()
        return True
