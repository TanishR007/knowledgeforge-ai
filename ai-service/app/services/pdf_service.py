from pathlib import Path
from pypdf import PdfReader

def extract_pdf_file(filePath: str) -> str:
    path = Path(filePath)

    if not path.exists():
        raise FileNotFoundError(f"File Not Found: {filePath}")

    reader = PdfReader(str(path))
    pages = []

    for page in reader.pages:
        text = page.extract_text()

        if text:
            pages.append(text)
    
    return "\n\n".join(pages)