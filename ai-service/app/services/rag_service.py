from langchain_core.messages import HumanMessage, SystemMessage

from app.services.context_service import build_context
from app.services.groq_service import llm
from app.services.retrieval_service import retrieve_chunks


SYSTEM_PROMPT = """
You are KnowledgeForge, an AI knowledge-base assistant.

Your job is to answer the user's question using ONLY
the context provided to you.

Rules:

1. Use the supplied context as your source of truth.
2. Do not invent facts that are not supported by the context.
3. If the context does not contain enough information,
   clearly say that you do not have enough information
   in the knowledge base.
4. Keep answers clear and concise.
5. When making a factual claim based on the context,
   include the relevant source identifier in the format
   [Source N].
"""


def answer_question(
    question: str,
    knowledge_base_id: str,
    limit: int = 5,
):
    results = retrieve_chunks(
        query=question,
        knowledge_base_id=knowledge_base_id,
        limit=limit,
    )

    if not results:
        return {
            "answer": (
                "I don't have enough information in the "
                "knowledge base to answer that question."
            ),
            "sources": [],
        }

    context = build_context(results)

    messages = [
        SystemMessage(
            content=SYSTEM_PROMPT
        ),
        HumanMessage(
            content=f"""
            Context:

            {context}

            Question:

            {question}
            """
        ),
    ]

    response = llm.invoke(messages)

    sources = [
        {
            "source": index,
            "documentId": result["documentId"],
            "originalName": result["originalName"],
            "chunkIndex": result["chunkIndex"],
            "score": result["score"],
        }
        for index, result in enumerate(
            results,
            start=1,
        )
    ]

    return {
        "answer": response.content,
        "sources": sources,
    }