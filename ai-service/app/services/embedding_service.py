import os
from google import genai
from dotenv import load_dotenv
load_dotenv()

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
EMBEDDING_MODEL = "gemini-embedding-001"

if not GEMINI_API_KEY:
    raise RuntimeError("Gemini api key required")

client = genai.Client(
    api_key=GEMINI_API_KEY
)

def generate_embedding(text: str) -> list[float]:
    if not text or not text.strip():
        raise ValueError(
            "Text Cannot Be Empty"
        )

    response = client.models.embed_content(
        model=EMBEDDING_MODEL,
        contents=text,
    )
    if not response or not response.embeddings:
        raise RuntimeError("Gemini API returned no embeddings.")

    return response.embeddings[0].values

