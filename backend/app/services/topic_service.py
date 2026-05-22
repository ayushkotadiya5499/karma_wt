from uuid import UUID
from sqlalchemy.orm import Session
from app.models.topic import Topic
from app.models.major_topic import MajorTopic
from app.schemas.topic import TopicCreate


class TopicService:
    def get_all(
        self,
        db: Session,
        major_id: UUID | None = None,
        difficulty: str | None = None
    ) -> list[Topic]:
        query = db.query(Topic)
        if major_id:
            query = query.filter(Topic.major_topic_id == major_id)
        if difficulty:
            query = query.filter(Topic.difficulty == difficulty)
        return query.all()

    def get_by_id(self, db: Session, topic_id: UUID) -> Topic | None:
        return db.query(Topic).filter(Topic.id == topic_id).first()

    def create(self, db: Session, data: TopicCreate) -> Topic:
        major_name = None
        if data.major_id:
            major = db.query(MajorTopic).filter(MajorTopic.id == data.major_id).first()
            if major:
                major_name = major.name

        topic = Topic(
            name=data.name,
            difficulty=data.difficulty,
            major_topic_id=data.major_id,
        )
        db.add(topic)
        db.commit()
        db.refresh(topic)
        return topic

    def delete(self, db: Session, topic_id: UUID) -> bool:
        topic = self.get_by_id(db, topic_id)
        if not topic:
            return False
        db.delete(topic)
        db.commit()
        return True
