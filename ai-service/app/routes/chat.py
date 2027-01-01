from fastapi import APIRouter
from app.schemas.chat import ChatRequest
from app.agent.message_converter import covert_message
from app.agent.graph import graph

router = APIRouter(
    prefix="/chat",
    tags=["Chat"]
)

@router.post("")
async def chat(request: ChatRequest):
    messages = covert_message(request.messages)

    result = graph.invoke(
        {
            "messages": messages,
            "knowledge_base_id": request.knowledge_base_id,
            "conversation_id": request.conversation_id
        }
    )
    return {
        "success": True,
        "answer": result["messages"][-1].content
    }