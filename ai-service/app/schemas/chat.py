from typing import Literal
from pydantic import BaseModel

class ChatMessage(BaseModel):
    role: Literal["USER", "ASSISTANT"]
    content: str

class ChatRequest(BaseModel):
    conversation_id: str
    knowledge_base_id: str
    messages: list[ChatMessage]