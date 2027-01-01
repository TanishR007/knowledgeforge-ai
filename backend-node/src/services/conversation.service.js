import { createConversation, getConversationById, getConversationsByUser } from "../repositories/conversation.repository.js";
import { createMessage, getMessageByConversationId } from "../repositories/message.repository.js";
import { generateChatResponse } from "../clients/aiService.client.js";
import { prisma } from "../config/database.js";

export const createConversationService = async ({
    userId,
    knowledgeBaseId,
    title,
}) => {
    const knowledgeBase = await prisma.knowledgeBase.findUnique({
        where: { id: knowledgeBaseId, userId },
    });

    if (!knowledgeBase) {
        const error = new Error("Knowledge base not found");
        error.statusCode = 404;
        throw error;
    }

    return createConversation({
        userId,
        knowledgeBaseId,
        title,
    });

};

export const getConversationsService = async (userId) => {
    return getConversationsByUser(userId);
};

export const getConversationService = async ({
    conversationId,
    userId,
}) => {
    const conversation = await getConversationById(conversationId);

    if (!conversation || conversation.userId !== userId) {
        const error = new Error("Conversation Not Found.");
        error.statusCode = 404;
        throw error;
    }
    return conversation;
}

export const createMessageService = async ({
    conversationId,
    userId,
    content,
}) => {
    const conversation = await getConversationById(conversationId);

    if (!conversation || conversation.userId !== userId) {
        const error = new Error("Conversation Not found");
        error.statusCode = 404;
        throw error;
    }

    const userMessage = await createMessage({
        conversationId,
        role: "USER",
        content,
    });

    const updatedConversation = await getConversationById(
        conversationId
    );

    const aiResponse = await generateChatResponse({
        conversationId: updatedConversation.id,
        knowledgeBaseId: updatedConversation.knowledgeBaseId,
        messages: updatedConversation.messages,
    });

    const assistantMessage = await createMessage({
        conversationId,
        role: "ASSISTANT",
        content: aiResponse.answer,
    });

    return {
        userMessage,
        assistantMessage,
    };
};

export const getMessageService = async ({
    conversationId,
    userId,
}) => {
    const conversation = await getConversationById(conversationId);

    if (!conversation || conversation.userId !== userId) {
        const error = new Error("Conversation does not exist");
        error.statusCode = 404;
        throw error;
    }

    return await getMessageByConversationId(conversationId);
};