import axios from "axios";
import fs from "fs";
import FormData from "form-data";

const AI_SERVICE_URL = process.env.AI_SERVICE_URL || "http://localhost:8000";

export const extractDocumentText = async (filePath) => {
    const form = new FormData();

    form.append(
        "file",
        fs.createReadStream(filePath)
    );

    const response = await axios.post(
        `${AI_SERVICE_URL}/documents/extract`,
        form,
        {
            headers: {
                ...form.getHeaders(),
            },
            maxContentLength: Infinity,
            maxBodyLength: Infinity,
        }
    );
    return response.data;
}

export const ingestDocument = async ({
    filePath,
    documentId,
    knowledgeBaseId,
}) => {
    const form = new FormData();

    form.append(
        "file",
        fs.createReadStream(filePath)
    );

    form.append(
        "document_id",
        documentId
    );

    form.append(
        "knowledge_base_id",
        knowledgeBaseId
    );

    const response = await axios.post(
        `${AI_SERVICE_URL}/documents/ingest`,
        form,
        {
            headers: {
                ...form.getHeaders(),
            },
            maxContentLength: Infinity,
            maxBodyLength: Infinity,
        }
    );

    return response.data;
};

export const generateChatResponse = async ({
    conversationId,
    knowledgeBaseId,
    messages,
}) => {
    const response = await axios.post(
        `${AI_SERVICE_URL}/chat`,
        {
            conversation_id: conversationId,
            knowledge_base_id: knowledgeBaseId,
            messages: messages.map((message) => ({
                role: message.role,
                content: message.content,
            })),
        }
    );

    return response.data;
};