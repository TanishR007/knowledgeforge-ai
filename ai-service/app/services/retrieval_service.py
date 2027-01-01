from app.services.embedding_service import generate_embedding
from app.services.qdrant_service import search_chunks

SIMILARITY_THRESHOLD = 0.5

def retrieve_chunks(
    query: str,
    knowledge_base_id: str,
    limit: int = 5,
):
    if not query or not query.strip():
        raise ValueError(
            "Query cannot be empty"
        )

    query_embedding = generate_embedding(query)

    results = search_chunks(
        query_embedding=query_embedding,
        knowledge_base_id=knowledge_base_id,
        limit=limit,
    )

    filtered_results = [ result for result in results if result.score >= SIMILARITY_THRESHOLD ]

    return [
        {
            "score": result.score,
            "text": result.payload.get("text"),
            "documentId": result.payload.get(
                "documentId"
            ),
            "knowledgeBaseId": result.payload.get(
                "knowledgeBaseId"
            ),
            "chunkIndex": result.payload.get(
                "chunkIndex"
            ),
            "originalName": result.payload.get(
                "originalName"
            ),
        }
        for result in filtered_results
    ]