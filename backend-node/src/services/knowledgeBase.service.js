import { createKnowledgeBase, findKnowledgeBaseById, findKnowledgeBaseByUserId, updateKnowledgeBase, deleteKnowledgeBase } from "../repositories/knowledgeBase.repository.js";

export const createKnowledgeBaseService = async ({
    userId,
    name,
    description,
}) => {
    return createKnowledgeBase({
        userId,
        name,
        description,
    });
};

export const getKnowledgeBases = async (userId) => {
    return findKnowledgeBaseByUserId(userId);
};

export const getKnowledgeBaseById = async ({
    id,
    userId
}) => {
    const knowledgeBase = await findKnowledgeBaseById(id);

    if (!knowledgeBase) {
        const error = new Error("KnowledgeBase not found");
        error.statusCode = 404;
        throw error;
    }

    if (knowledgeBase.userId != userId) {
        const error = new Error("KnowledgeBase not found");
        error.statusCode = 404;
        throw error;
    }

    return knowledgeBase;
};

export const updateKnowledgeBaseService = async ({
    id,
    userId,
    name,
    description,
}) => {
    const knowledgeBase = await findKnowledgeBaseById(id);

    if (!knowledgeBase) {
        const error = new Error("Knowledge base not found");
        error.statusCode = 404;
        throw error;
    }

    if (knowledgeBase.userId !== userId) {
        const error = new Error("Knowledge base not found");
        error.statusCode = 404;
        throw error;
    }

    return updateKnowledgeBase({
        id,
        name,
        description,
    });
};

export const deleteKnowledgeBaseService = async ({
    id,
    userId,
}) => {
    const knowledgeBase = await findKnowledgeBaseById(id);

    if (!knowledgeBase) {
        const error = new Error("Knowledge base not found");
        error.statusCode = 404;
        throw error;
    }

    if (knowledgeBase.userId !== userId) {
        const error = new Error("Knowledge base not found");
        error.statusCode = 404;
        throw error;
    }

    await deleteKnowledgeBase(id);
};
