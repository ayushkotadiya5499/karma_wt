import os
from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    app_name: str = "Topic Manager API"
    database_url: str = os.getenv(
        "DATABASE_URL",
        "postgresql://topic_manager:topic_manager@postgres:5432/topic_manager"
    )
    upload_folder: str = "uploads"
    host: str = "0.0.0.0"
    port: int = 1000

    class Config:
        extra = "allow"


settings = Settings()
