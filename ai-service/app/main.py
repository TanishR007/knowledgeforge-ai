from fastapi import FastAPI
from app.routes.documents import router as document_router
from app.routes.chat import router as chat_router

app = FastAPI(
    title="KnowledgeForge AI Service",
    description="AI Orchasteration and RAG Service for KnowledgeForge",
    version="1.0.0"
)

app.include_router(document_router)
app.include_router(chat_router)

@app.get("/health")
async def health():
    return {
        "Success":True,
        "Service":"knowledgeforge-ai",
        "status":"healthy"
    }