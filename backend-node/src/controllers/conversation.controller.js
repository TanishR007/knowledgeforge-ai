import { createConversationService, getConversationsService, getConversationService, createMessageService, getMessageService } from "../services/conversation.service.js";

export const createConversation = async (req, res, next) => {
    try {
        const { knowledgeBaseId, title } = req.body;

        const conversation = await createConversationService({
            userId: req.user.id,
            knowledgeBaseId,
            title
        })

        return res.status(201).json({
            success: true,
            data: conversation
        });
    } catch (error) {
        next(error);
    }
}

export const getConversations = async (req, res, next) => {
    try {
        const conversations = await getConversationsService(req.user.id);

        return res.status(200).json({
            success: true,
            data: conversations,
        });
    } catch (error) {
        next(error);
    }
}

export const getConversation = async (req, res, next) => {
    try {
        const conversation = await getConversationService({
            conversationId: req.params.id,
            userId: req.user.id,
        });

        return res.status(200).json({
            success: true,
            data: conversation,
        });
    } catch (error) {
        next(error);
    }
};

export const createMessage = async (req, res, next) => {
    try {
        const { content } = req.body;

        if (!content || !content.trim()) {
            const error = new Error("Content Required.");
            error.statusCode = 400;
            throw error;
        }

        const result = await createMessageService({
            conversationId: req.params.id,
            userId: req.user.id,
            content: content.trim(),
        });

        return res.status(201).json({
            success: true,
            data: result,
        });
    } catch (error) {
        next(error);
    }
};

export const getMessages = async (req, res, next) => {
    try {
        const messages = await getMessageService({
            conversationId: req.params.id,
            userId: req.user.id,
        });
        return res.status(200).json({
            success: true,
            data: messages,
        });
    } catch (error) {
        next(error);
    }
}