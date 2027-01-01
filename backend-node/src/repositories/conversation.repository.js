import { prisma } from "../config/database.js";

export const createConversation = async ({
    userId,
    knowledgeBaseId,
    title,
}) => {
    return prisma.conversation.create({
        data: {
            userId,
            knowledgeBaseId,
            title,
        },
    });
};

export const getConversationsByUser = async (userId) => {
    return prisma.conversation.findMany({
        where: {
            userId,
        },
        orderBy: {
            updatedAt: "desc",
        },
    });
};

export const getConversationById = async (id) => {
    return prisma.conversation.findUnique({
        where: {
            id,
        },
        include: {
            messages: {
                orderBy: {
                    createdAt: "asc",
                },
            },
        },
    });
};