from uuid import UUID
from sqlalchemy.orm import Session
from app.models.resource import Resource
from app.schemas.resource import ResourceCreate


class ResourceService:
    def get_by_topic(self, db: Session, topic_id: UUID) -> list[Resource]:
        return db.query(Resource).filter(Resource.topic_id == topic_id).all()

    def get_by_id(self, db: Session, resource_id: UUID) -> Resource | None:
        return db.query(Resource).filter(Resource.id == resource_id).first()

    def create(self, db: Session, data: ResourceCreate) -> Resource:
        resource = Resource(
            topic_id=data.topic_id,
            type=data.type,
            description=data.description,
            path_or_url=data.path_or_url,
            original_filename=data.original_filename,
            youtube_video_id=data.youtube_video_id,
            thumbnail_path=data.thumbnail_path,
        )
        db.add(resource)
        db.commit()
        db.refresh(resource)
        return resource

    def delete(self, db: Session, resource_id: UUID) -> bool:
        resource = self.get_by_id(db, resource_id)
        if not resource:
            return False
        db.delete(resource)
        db.commit()
        return True
