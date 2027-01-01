from langchain_text_splitters import RecursiveCharacterTextSplitter

CHUNK_SIZE = 800
CHUNK_OVERLAP = 150

def clean_text(text: str) -> str:
    lines = [
        line.strip() for line in text.splitlines() if line.strip()
    ]
    return "\n".join(lines)

def chunk_text(text: str) -> list[str]:
    if not text:
        return []
    
    text = clean_text(text)
    
    splitter = RecursiveCharacterTextSplitter(
        chunk_size = CHUNK_SIZE,
        chunk_overlap=CHUNK_OVERLAP,
        separators=["\n\n", "\n", ".", "?", "!", " ", ""],
    )
    return splitter.split_text(text)
    