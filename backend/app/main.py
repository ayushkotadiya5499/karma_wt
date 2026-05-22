from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
import os
from app.database import engine, Base
from app.controllers import major_topic_router, topic_router, resource_router, chat_router, todo_router, auth_router
from app.config import settings

Base.metadata.create_all(bind=engine)

app = FastAPI(title="Topic Manager API")

# Ensure upload directory exists
if not os.path.exists(settings.upload_folder):
    os.makedirs(settings.upload_folder)

# Mount uploads directory to serve files
app.mount("/api/uploads", StaticFiles(directory=settings.upload_folder), name="uploads")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router)
app.include_router(major_topic_router)
app.include_router(topic_router)
app.include_router(resource_router)
app.include_router(chat_router)
app.include_router(todo_router)


@app.get("/")
def root():
    return {"message": "Topic Manager API", "docs": "/docs"}


@app.get("/health")
def health():
    return {"status": "healthy"}