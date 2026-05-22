from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel
from typing import Optional
import os
from app.controllers.auth_controller import get_current_user

router = APIRouter(prefix="/api/chat", tags=["chat"], dependencies=[Depends(get_current_user)])


class ChatRequest(BaseModel):
    message: str
    api_key: Optional[str] = None
    model: Optional[str] = "llama-3.3-70b-versatile"


class ChatResponse(BaseModel):
    response: str
    error: Optional[str] = None


class ModelInfo(BaseModel):
    id: str
    name: str
    description: str


class SettingsResponse(BaseModel):
    groq_api_key_configured: bool
    available_models: list[ModelInfo]


class ValidateKeyRequest(BaseModel):
    api_key: str


@router.post("/message", response_model=ChatResponse)
async def send_message(request: ChatRequest):
    """Send a chat message and get a response"""
    from app.ai.chat_service import ChatService

    api_key = request.api_key or os.getenv("GROQ_API_KEY")
    if not api_key:
        return ChatResponse(response="", error="Groq API key required. Please enter your API key in settings.")

    try:
        service = ChatService(api_key=api_key, model_name=request.model)
        result = await service.chat(request.message)
        return ChatResponse(**result)
    except Exception as e:
        return ChatResponse(response="", error=str(e))


@router.post("/message/stream")
async def send_message_stream(request: ChatRequest):
    """Send a chat message and get a streaming response"""
    from fastapi.responses import StreamingResponse
    from app.ai.chat_service import ChatService

    api_key = request.api_key or os.getenv("GROQ_API_KEY")
    if not api_key:
        raise HTTPException(status_code=400, detail="Groq API key required")

    async def generate():
        try:
            service = ChatService(api_key=api_key, model_name=request.model)
            async for chunk in service.chat_stream(request.message):
                if chunk.get("error"):
                    yield f"data: {chunk.get('error')}\n\n"
                    break
                else:
                    yield f"data: {chunk.get('chunk', '')}\n\n"
        except Exception as e:
            yield f"data: Error: {str(e)}\n\n"

    return StreamingResponse(
        generate(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
        }
    )


@router.get("/settings", response_model=SettingsResponse)
async def get_settings():
    """Get chat settings including available models"""
    from app.ai.chat_service import get_available_models

    api_key = os.getenv("GROQ_API_KEY")
    groq_configured = bool(api_key and len(api_key) > 0)

    models = get_available_models()

    return SettingsResponse(
        groq_api_key_configured=groq_configured,
        available_models=[ModelInfo(**m) for m in models]
    )


@router.post("/validate-key")
async def validate_api_key(request: ValidateKeyRequest):
    """Validate a Groq API key by making a test request"""
    from app.ai.chat_service import ChatService

    try:
        service = ChatService(api_key=request.api_key, model_name="llama-3.1-8b-instant")
        result = await service.chat("Say 'API key is valid' in one short sentence.")
        if result.get("error"):
            return {"valid": False, "error": result["error"]}
        return {"valid": True, "message": "API key is working"}
    except Exception as e:
        return {"valid": False, "error": str(e)}