import {
    findKnowledgeBaseById,
} from "../repositories/knowledgeBase.repository.js";

import {
    createDocument,
} from "../repositories/document.repository.js";

import {
    extractDocumentText,
    ingestDocument,
} from "../clients/aiService.client.js";

export const createDocumentService = async ({
    knowledgeBaseId,
    userId,
    file,
}) => {
    const knowledgeBase = await findKnowledgeBaseById(
        knowledgeBaseId
    );

    if (!knowledgeBase) {
        const error = new Error(
            "Knowledge base not found"
        );

        error.statusCode = 404;
        throw error;
    }

    if (knowledgeBase.userId !== userId) {
        const error = new Error(
            "Knowledge base not found"
        );

        error.statusCode = 404;
        throw error;
    }

    const document = await createDocument({
        knowledgeBaseId,
        originalName: file.originalname,
        storedName: file.filename,
        mimeType: file.mimetype,
        fileSize: file.size,
        storagePath: file.path,
    });

    const extractionResult =
        await extractDocumentText(file.path);

    await ingestDocument({
        filePath: file.path,
        documentId: document.id,
        knowledgeBaseId,
    });

    return {
        document,
        extraction: extractionResult,
    };
};