import os
from dotenv import load_dotenv
from pydantic_settings import BaseSettings

# Load environment variables from .env file if present
load_dotenv()



class Settings(BaseSettings):
    app_name: str = "Topic Manager API"
    database_url: str = os.getenv(
        "DATABASE_URL",
        "postgresql://topic_manager:topic_manager@postgres:5432/topic_manager"
    )
    upload_folder: str = "uploads"
    host: str = "0.0.0.0"
    port: int = 1000
    jwt_secret_key: str = os.getenv("JWT_SECRET_KEY", "karma-super-secret-key-365")
    jwt_algorithm: str = "HS256"
    jwt_expire_minutes: int = 1440

    class Config:
        extra = "allow"


settings = Settings()
