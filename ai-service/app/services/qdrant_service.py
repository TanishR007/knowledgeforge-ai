import os
from qdrant_client import models
from app.config.qdrant import qdrant_client

COLLECTION_NAME: str = os.getenv("QDRANT_COLLECTION") or "knowledgeforge_chunks"

VECTOR_SIZE = 3072

def create_collection_if_not_exists():
    collections = qdrant_client.get_collections()

    existing_collections = [collection.name for collection in collections.collections if collection.name is not None]

    if COLLECTION_NAME in existing_collections:
        return

    qdrant_client.create_collection(
        collection_name=COLLECTION_NAME,
        vectors_config=models.VectorParams(
            size=VECTOR_SIZE,
            distance=models.Distance.COSINE,
        ),
    )

def upsert_chunk(
    chunk_id: str,
    embedding: list[float],
    text: str,
    document_id: str,
    knowledge_base_id: str,
    chunk_index: int,
    original_name: str,
):
    qdrant_client.upsert(
        collection_name=COLLECTION_NAME,
        wait=True,
        points=[
            models.PointStruct(
                id=chunk_id,
                vector=embedding,
                payload={
                    "text": text,
                    "documentId": document_id,
                    "knowledgeBaseId": knowledge_base_id,
                    "chunkIndex": chunk_index,
                    "originalName": original_name,
                },
            )
        ],
    )

def search_chunks(
    query_embedding: list[float],
    knowledge_base_id: str,
    limit: int = 5,
):
    results = qdrant_client.query_points(
        collection_name=COLLECTION_NAME,
        query=query_embedding,
        query_filter=models.Filter(
            must=[
                models.FieldCondition(
                    key="knowledgeBaseId",
                    match=models.MatchValue(
                        value=knowledge_base_id
                    ),
                ),
            ]
        ),
        limit=limit,
        with_payload=True
    )
    return results.points

def debug_chunks():
    results, next_page = qdrant_client.scroll(
        collection_name=COLLECTION_NAME,
        limit=20,
        with_payload=True,
        with_vectors=False,
    )

    print("\n================ QDRANT DEBUG ================")
    print("COLLECTION:", COLLECTION_NAME)
    print("POINT COUNT RETURNED:", len(results))

    for point in results:
        print("\nPOINT ID:", point.id)
        print("PAYLOAD:", point.payload)

    print("==============================================\n")