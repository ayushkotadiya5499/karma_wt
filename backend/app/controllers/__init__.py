from app.controllers.major_topic_controller import router as major_topic_router
from app.controllers.topic_controller import router as topic_router
from app.controllers.resource_controller import router as resource_router
from app.controllers.chat_controller import router as chat_router
from app.controllers.todo_controller import router as todo_router
from app.controllers.auth_controller import router as auth_router

__all__ = ["major_topic_router", "topic_router", "resource_router", "chat_router", "todo_router", "auth_router"]