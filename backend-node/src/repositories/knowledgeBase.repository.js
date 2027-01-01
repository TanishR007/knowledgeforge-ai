import { prisma } from "../config/database.js"

export const createKnowledgeBase = async ({
    userId,
    name,
    description,
}) => {
    return prisma.knowledgeBase.create({
        data: {
            userId,
            name,
            description,
        },
    });
};

export const findKnowledgeBaseByUserId = async (userId) => {
    return prisma.knowledgeBase.findMany({
        where: {
            userId,
        },
        orderBy: {
            createdAt: 'desc'
        },
    });
};

export const findKnowledgeBaseById = async (id) => {
    return prisma.knowledgeBase.findUnique({
        where: {
            id,
        },
        include: {
            documents: {
                orderBy: {
                    createdAt: "desc",
                },
            },
        },
    });
};

export const updateKnowledgeBase = async ({
    id,
    name,
    description,
}) => {
    return prisma.knowledgeBase.update({
        where: {
            id,
        },
        data: {
            ...(name !== undefined && { name }),
            ...(description !== undefined && { description }),
        },
    });
};

export const deleteKnowledgeBase = async (id) => {
    return prisma.knowledgeBase.delete({
        where: {
            id,
        },
    });
};