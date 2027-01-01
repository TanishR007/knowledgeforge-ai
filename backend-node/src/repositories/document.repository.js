import { prisma } from "../config/database.js";

export const createDocument = async ({
    knowledgeBaseId,
    originalName,
    storedName,
    mimeType,
    fileSize,
    storagePath,
}) => {
    return prisma.document.create({
        data: {
            knowledgeBaseId,
            originalName,
            storedName,
            mimeType,
            fileSize,
            storagePath,
            processingStatus: "UPLOADED",
        },
    });
};

export const findDocumentsByKnowledgeBaseId = async (
    knowledgeBaseId
) => {
    return prisma.document.findMany({
        where: {
            knowledgeBaseId,
        },
        orderBy: {
            createdAt: "desc",
        },
    });
};

export const findDocumentById = async (id) => {
    return prisma.document.findUnique({
        where: {
            id,
        },
    });
};

export const updateDocumentStatus = async ({
    id,
    processingStatus,
    chunkCount,
    errorMessage,
}) => {
    return prisma.document.update({
        where: {
            id,
        },
        data: {
            processingStatus,
            ...(chunkCount !== undefined && { chunkCount }),
            ...(errorMessage !== undefined && { errorMessage }),
        },
    });
};