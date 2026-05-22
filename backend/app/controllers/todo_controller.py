from uuid import UUID
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from app.database import get_db
from app.schemas.todo import TodoCreate, TodoUpdate, TodoResponse
from app.services.todo_service import TodoService
from app.controllers.auth_controller import get_current_user

router = APIRouter(prefix="/api/todos", tags=["Todos"], dependencies=[Depends(get_current_user)])
service = TodoService()

@router.get("", response_model=List[TodoResponse])
def get_todos(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    return service.get_all(db, skip, limit)

@router.post("", response_model=TodoResponse, status_code=201)
def create_todo(data: TodoCreate, db: Session = Depends(get_db)):
    return service.create(db, data)

@router.get("/{todo_id}", response_model=TodoResponse)
def get_todo(todo_id: UUID, db: Session = Depends(get_db)):
    todo = service.get_by_id(db, todo_id)
    if not todo:
        raise HTTPException(status_code=404, detail="Todo not found")
    return todo

@router.patch("/{todo_id}", response_model=TodoResponse)
def update_todo(todo_id: UUID, data: TodoUpdate, db: Session = Depends(get_db)):
    todo = service.update(db, todo_id, data)
    if not todo:
        raise HTTPException(status_code=404, detail="Todo not found")
    return todo

@router.delete("/{todo_id}", status_code=204)
def delete_todo(todo_id: UUID, db: Session = Depends(get_db)):
    success = service.delete(db, todo_id)
    if not success:
        raise HTTPException(status_code=404, detail="Todo not found")
    return None
