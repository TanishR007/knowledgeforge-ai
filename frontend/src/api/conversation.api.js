import api from "./axios";

export const getConversations = async () => {
    const response = await api.get("/conversations");

    return response.data;
};

export const getConversation = async (conversationId) => {
    const response = await api.get(
        `/conversations/${conversationId}`
    );

    return response.data;
};

export const getMessages = async (conversationId) => {
    const response = await api.get(
        `/conversations/${conversationId}/messages`
    );

    return response.data;
};

export const createConversation = async ({
    knowledgeBaseId,
    title,
}) => {
    const response = await api.post(
        "/conversations",
        {
            knowledgeBaseId,
            title,
        }
    );

    return response.data;
};

export const sendMessage = async ({
    conversationId,
    content,
}) => {
    const response = await api.post(
        `/conversations/${conversationId}/messages`,
        {
            content,
        }
    );

    return response.data;
};