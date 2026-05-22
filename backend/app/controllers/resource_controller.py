import uuid as uuid_lib
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session
import os
import tempfile
from app.database import get_db
from app.schemas.resource import ResourceCreate, ResourceResponse
from app.services.resource_service import ResourceService
from app.config import settings
from app.controllers.auth_controller import get_current_user

router = APIRouter(prefix="/api", tags=["Resources"], dependencies=[Depends(get_current_user)])
service = ResourceService()


@router.get("/topics/{topic_id}/resources", response_model=list[ResourceResponse])
def get_topic_resources(topic_id: uuid_lib.UUID, db: Session = Depends(get_db)):
    return service.get_by_topic(db, topic_id)


@router.post("/topics/{topic_id}/resources", response_model=ResourceResponse)
def create_resource(
    topic_id: uuid_lib.UUID,
    type: str = Form(...),
    description: str = Form(...),
    path_or_url: str = Form(""),
    original_filename: str = Form(None),
    youtube_video_id: str = Form(None),
    file: UploadFile = File(None),
    db: Session = Depends(get_db)
):
    final_path_or_url = path_or_url
    final_filename = original_filename

    if file and file.filename:
        upload_dir = settings.upload_folder
        os.makedirs(upload_dir, exist_ok=True)
        ext = os.path.splitext(file.filename)[1]
        filename = f"{uuid_lib.uuid4()}{ext}"
        filepath = os.path.join(upload_dir, filename)

        with open(filepath, "wb") as f:
            content = file.file.read()
            f.write(content)

        final_path_or_url = filename
        final_filename = file.filename

    data = ResourceCreate(
        topic_id=topic_id,
        type=type,
        description=description,
        path_or_url=final_path_or_url,
        original_filename=final_filename,
        youtube_video_id=youtube_video_id if youtube_video_id else None,
        thumbnail_path=None,
    )
    return service.create(db, data)


@router.delete("/resources/{resource_id}")
def delete_resource(resource_id: uuid_lib.UUID, db: Session = Depends(get_db)):
    success = service.delete(db, resource_id)
    if not success:
        raise HTTPException(status_code=404, detail="Resource not found")
    return {"message": "Resource deleted successfully"}


@router.get("/uploads/{filename}")
def serve_upload(filename: str):
    filepath = os.path.join(settings.upload_folder, filename)
    if not os.path.exists(filepath):
        raise HTTPException(status_code=404, detail="File not found")
    return FileResponse(filepath)
