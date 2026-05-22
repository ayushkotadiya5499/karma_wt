from typing import Optional
from pydantic import BaseModel
import os

class GroqSettings(BaseModel):
    api_key: Optional[str] = None
    model: str = "llama3-70b-8192"

class SettingsService:
    def __init__(self):
        self._api_key = os.getenv("GROQ_API_KEY")
        self._model = os.getenv("GROQ_MODEL", "llama3-70b-8192")
        self._custom_api_key: Optional[str] = None

    @property
    def api_key(self) -> Optional[str]:
        return self._custom_api_key or self._api_key

    @property
    def model(self) -> str:
        return self._model

    def set_custom_api_key(self, api_key: str) -> None:
        """Set a custom API key for the current session"""
        self._custom_api_key = api_key

    def clear_custom_api_key(self) -> None:
        """Clear the custom API key"""
        self._custom_api_key = None

    def is_configured(self) -> bool:
        """Check if Groq is configured (either env var or custom key)"""
        return bool(self.api_key)

    def get_available_models(self) -> list:
        return [
            {"id": "llama3-70b-8192", "name": "Llama 3 70B", "description": "Most capable model"},
            {"id": "llama3-8b-8192", "name": "Llama 3 8B", "description": "Fast and efficient"},
            {"id": "mixtral-8x7b-32768", "name": "Mixtral 8x7B", "description": "Excellent for code"},
            {"id": "gemma-7b-it", "name": "Gemma 7B", "description": "Google's efficient model"},
        ]


settings_service = SettingsService()