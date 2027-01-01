import os
from qdrant_client import QdrantClient

QDRANT_URL = os.getenv("QDRANT_URL") or "http://localhost:6333"

qdrant_client = QdrantClient(url=QDRANT_URL)