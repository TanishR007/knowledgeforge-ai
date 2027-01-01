import { prisma } from "../config/database.js";

export const createMessage = async ({
    conversationId,
    role,
    content,
}) => {
    return prisma.message.create({
        data: {
            conversationId,
            role,
            content,
        },
    });
};

export const getMessageByConversationId = async (conversationId) => {
    return prisma.message.findMany({
        where: {
            conversationId,
        },
        orderBy: {
            createdAt: "asc",
        }
    });
};