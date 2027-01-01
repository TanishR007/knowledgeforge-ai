from fastapi import APIRouter, HTTPException, UploadFile, File, Form
from app.services.pdf_service import extract_pdf_file
from app.services.ingestion_service import ingest_document
import os
import tempfile

router = APIRouter(prefix="/documents", tags=["documents"])

@router.post("/extract")
async def extract_text(file: UploadFile = File(...)):
    if(file.content_type != "application/pdf"):
        raise HTTPException(
            status_code = 400,
            detail=f"Only PDF File are supported",
        )

    temp_path = None
    try:
        contents = await file.read()

        if not contents:
            raise HTTPException(
                status_code = 400,
                detail = "Empty file uploaded"
            )

        with tempfile.NamedTemporaryFile(
            delete=False,
            suffix=".pdf"
        ) as temp_file:
            temp_file.write(contents)
            temp_path = temp_file.name

        text = extract_pdf_file(temp_path)

        return {
            "success": True,
            "filename": file.filename,
            "text": text,
            "characterCount": len(text)
        }

    except Exception as e:
        raise HTTPException(
            status_code = 500,
            detail=f"Failed to extract text: {str(e)}"
        )
    finally:
        if(temp_path and os.path.exists(temp_path)):
            os.remove(temp_path)

@router.post("/ingest")
async def ingest(
    file: UploadFile = File(...),
    document_id: str = Form(...),
    knowledge_base_id: str = Form(...),
):
    if file.content_type != "application/pdf":
        raise HTTPException(
            status_code=400,
            detail="Only PDF files are supported",
        )

    temp_path = None

    try:
        contents = await file.read()

        if not contents:
            raise HTTPException(
                status_code=400,
                detail="Empty file uploaded",
            )

        with tempfile.NamedTemporaryFile(
            delete=False,
            suffix=".pdf",
        ) as temp_file:
            temp_file.write(contents)
            temp_path = temp_file.name

        result = ingest_document(
            file_path=temp_path,
            document_id=document_id,
            knowledge_base_id=knowledge_base_id,
            original_name=file.filename,
        )

        return {
            "success": True,
            "ingestion": result,
        }

    except HTTPException:
        raise

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Failed to ingest document: {str(e)}",
        )

    finally:
        if temp_path and os.path.exists(temp_path):
            os.remove(temp_path)