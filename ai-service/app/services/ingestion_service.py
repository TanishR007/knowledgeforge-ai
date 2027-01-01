import uuid

from app.services.pdf_service import extract_pdf_file
from app.services.chunk_service import chunk_text
from app.services.embedding_service import generate_embedding
from app.services.qdrant_service import (
    create_collection_if_not_exists,
    upsert_chunk,
)


def ingest_document(
    file_path: str,
    document_id: str,
    knowledge_base_id: str,
    original_name: str,
):
    if not document_id:
        raise ValueError("document_id is required")

    if not knowledge_base_id:
        raise ValueError("knowledge_base_id is required")

    if not original_name:
        raise ValueError("original_name is required")

    create_collection_if_not_exists()

    text = extract_pdf_file(file_path)

    if not text or not text.strip():
        raise ValueError("No text could be extracted from document")

    chunks = chunk_text(text)

    if not chunks:
        raise ValueError("Document produced no chunks")

    for index, chunk in enumerate(chunks):
        embedding = generate_embedding(chunk)

        chunk_id = str(uuid.uuid4())

        upsert_chunk(
            chunk_id=chunk_id,
            embedding=embedding,
            text=chunk,
            document_id=document_id,
            knowledge_base_id=knowledge_base_id,
            chunk_index=index,
            original_name=original_name,
        )

    return {
        "documentId": document_id,
        "knowledgeBaseId": knowledge_base_id,
        "filename": original_name,
        "characterCount": len(text),
        "chunkCount": len(chunks),
    }