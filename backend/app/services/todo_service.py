from uuid import UUID
from typing import List, Optional
from sqlalchemy.orm import Session
from app.models.todo import Todo, Priority
from app.schemas.todo import TodoCreate, TodoUpdate, TodoResponse

class TodoService:
    def get_all(self, db: Session, skip: int = 0, limit: int = 100) -> List[Todo]:
        return db.query(Todo).order_by(Todo.created_at.desc()).offset(skip).limit(limit).all()

    def get_by_id(self, db: Session, todo_id: UUID) -> Optional[Todo]:
        return db.query(Todo).filter(Todo.id == todo_id).first()

    def create(self, db: Session, data: TodoCreate) -> Todo:
        todo = Todo(name=data.name, priority=data.priority)
        db.add(todo)
        db.commit()
        db.refresh(todo)
        return todo

    def update(self, db: Session, todo_id: UUID, data: TodoUpdate) -> Optional[Todo]:
        todo = self.get_by_id(db, todo_id)
        if not todo:
            return None

        update_data = data.model_dump(exclude_unset=True)
        for field, value in update_data.items():
            setattr(todo, field, value)

        db.commit()
        db.refresh(todo)
        return todo

    def delete(self, db: Session, todo_id: UUID) -> bool:
        todo = self.get_by_id(db, todo_id)
        if not todo:
            return False

        db.delete(todo)
        db.commit()
        return True

    def toggle_complete(self, db: Session, todo_id: UUID) -> Optional[Todo]:
        todo = self.get_by_id(db, todo_id)
        if not todo:
            return None

        todo.is_completed = not todo.is_completed
        db.commit()
        db.refresh(todo)
        return todo