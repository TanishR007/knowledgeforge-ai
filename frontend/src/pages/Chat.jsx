import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import {
    createConversation,
    getConversation,
    getConversations,
    sendMessage,
} from "../api/conversation.api";

import { getKnowledgeBase } from "../api/knowledgeBase.api";

const Chat = () => {
    const { id: knowledgeBaseId } = useParams();
    const navigate = useNavigate();

    const messagesEndRef = useRef(null);

    const [knowledgeBase, setKnowledgeBase] = useState(null);
    const [conversations, setConversations] = useState([]);
    const [activeConversation, setActiveConversation] =
        useState(null);

    const [messages, setMessages] = useState([]);
    const [input, setInput] = useState("");

    const [loading, setLoading] = useState(true);
    const [loadingMessages, setLoadingMessages] =
        useState(false);
    const [sending, setSending] = useState(false);
    const [error, setError] = useState("");

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({
            behavior: "smooth",
        });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages, sending]);

    /*
     * Load the knowledge base and conversations.
     */
    useEffect(() => {
        const initialize = async () => {
            try {
                setLoading(true);
                setError("");

                const [kbResponse, conversationsResponse] =
                    await Promise.all([
                        getKnowledgeBase(knowledgeBaseId),
                        getConversations(),
                    ]);

                setKnowledgeBase(kbResponse.data);

                const allConversations =
                    conversationsResponse.data || [];

                /*
                 * Only show conversations belonging to
                 * this knowledge base.
                 */
                const kbConversations =
                    allConversations.filter(
                        (conversation) =>
                            conversation.knowledgeBaseId ===
                            knowledgeBaseId
                    );

                setConversations(kbConversations);

                /*
                 * Automatically open the most recent
                 * conversation if one exists.
                 */
                if (kbConversations.length > 0) {
                    await loadConversation(
                        kbConversations[0].id
                    );
                }
            } catch (error) {
                setError(
                    error.response?.data?.message ||
                    "Failed to load chat."
                );
            } finally {
                setLoading(false);
            }
        };

        initialize();
    }, [knowledgeBaseId]);

    const loadConversation = async (conversationId) => {
        try {
            setLoadingMessages(true);
            setError("");

            const response =
                await getConversation(conversationId);

            const conversation = response.data;

            setActiveConversation(conversation);

            setMessages(
                conversation.messages || []
            );
        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Failed to load conversation."
            );
        } finally {
            setLoadingMessages(false);
        }
    };

    const handleNewConversation = async () => {
        try {
            setError("");

            const response = await createConversation({
                knowledgeBaseId,
                title: "New Conversation",
            });

            const conversation = response.data;

            setConversations((current) => [
                conversation,
                ...current,
            ]);

            setActiveConversation(conversation);
            setMessages([]);
        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Failed to create conversation."
            );
        }
    };

    const handleSendMessage = async (event) => {
        event.preventDefault();

        const content = input.trim();

        if (!content || sending) {
            return;
        }

        try {
            setError("");

            let conversation = activeConversation;

            /*
             * Create a conversation automatically if
             * this knowledge base doesn't have one yet.
             */
            if (!conversation) {
                const response =
                    await createConversation({
                        knowledgeBaseId,
                        title:
                            content.length > 40
                                ? `${content.substring(
                                    0,
                                    40
                                )}...`
                                : content,
                    });

                conversation = response.data;

                setActiveConversation(
                    conversation
                );

                setConversations((current) => [
                    conversation,
                    ...current,
                ]);
            }

            setInput("");
            setSending(true);

            /*
             * Optimistically display the user's message.
             */
            const temporaryMessage = {
                id: `temporary-${Date.now()}`,
                role: "USER",
                content,
                createdAt: new Date().toISOString(),
            };

            setMessages((current) => [
                ...current,
                temporaryMessage,
            ]);

            const response = await sendMessage({
                conversationId: conversation.id,
                content,
            });

            /*
             * The backend returns the newly created
             * assistant message.
             *
             * If your backend returns a different shape,
             * we'll adjust this one section.
             */
            const assistantMessage =
                response.data.assistantMessage;

            if (assistantMessage) {
                setMessages((current) => [
                    ...current,
                    assistantMessage,
                ]);
            }
        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Failed to send message."
            );

            /*
             * Remove temporary user message if
             * sending failed.
             */
            setMessages((current) =>
                current.filter(
                    (message) =>
                        !message.id?.startsWith(
                            "temporary-"
                        )
                )
            );
        } finally {
            setSending(false);
        }
    };

    const handleKeyDown = (event) => {
        if (
            event.key === "Enter" &&
            !event.shiftKey
        ) {
            event.preventDefault();

            handleSendMessage(event);
        }
    };

    if (loading) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-slate-950 text-white">
                <div className="text-center">
                    <div className="mx-auto h-10 w-10 animate-spin rounded-full border-2 border-slate-700 border-t-indigo-500" />

                    <p className="mt-4 text-sm text-slate-400">
                        Loading knowledge base...
                    </p>
                </div>
            </div>
        );
    }

    if (!knowledgeBase) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-slate-950 px-6 text-white">
                <div className="text-center">
                    <h2 className="text-2xl font-bold">
                        Knowledge base not found
                    </h2>

                    <button
                        onClick={() =>
                            navigate("/dashboard")
                        }
                        className="mt-6 rounded-lg bg-indigo-600 px-5 py-3 text-sm font-semibold hover:bg-indigo-500"
                    >
                        Back to Dashboard
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="flex h-screen overflow-hidden bg-slate-950 text-white">
            {/* Conversation sidebar */}
            <aside className="hidden w-72 shrink-0 flex-col border-r border-slate-800 bg-slate-950 md:flex">
                <div className="border-b border-slate-800 p-5">
                    <button
                        onClick={() =>
                            navigate(
                                `/knowledge-bases/${knowledgeBaseId}`
                            )
                        }
                        className="mb-5 text-sm text-slate-400 hover:text-white"
                    >
                        ← Back to Knowledge Base
                    </button>

                    <h2 className="truncate font-semibold">
                        {knowledgeBase.name}
                    </h2>

                    <p className="mt-1 text-xs text-slate-500">
                        Conversations
                    </p>

                    <button
                        onClick={
                            handleNewConversation
                        }
                        className="mt-5 w-full rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold transition hover:bg-indigo-500"
                    >
                        + New Conversation
                    </button>
                </div>

                <div className="flex-1 overflow-y-auto p-3">
                    {conversations.length === 0 ? (
                        <div className="px-3 py-8 text-center">
                            <p className="text-sm text-slate-500">
                                No conversations yet.
                            </p>
                        </div>
                    ) : (
                        <div className="space-y-1">
                            {conversations.map(
                                (conversation) => (
                                    <button
                                        key={
                                            conversation.id
                                        }
                                        onClick={() =>
                                            loadConversation(
                                                conversation.id
                                            )
                                        }
                                        className={`w-full rounded-lg px-3 py-3 text-left transition ${activeConversation?.id ===
                                            conversation.id
                                            ? "bg-slate-800 text-white"
                                            : "text-slate-400 hover:bg-slate-900 hover:text-white"
                                            }`}
                                    >
                                        <p className="truncate text-sm font-medium">
                                            {conversation.title ||
                                                "New Conversation"}
                                        </p>

                                        <p className="mt-1 text-xs text-slate-600">
                                            {conversation.updatedAt
                                                ? new Date(
                                                    conversation.updatedAt
                                                ).toLocaleDateString()
                                                : ""}
                                        </p>
                                    </button>
                                )
                            )}
                        </div>
                    )}
                </div>
            </aside>

            {/* Main chat */}
            <main className="flex min-w-0 flex-1 flex-col">
                {/* Chat header */}
                <header className="flex h-16 shrink-0 items-center justify-between border-b border-slate-800 px-5">
                    <div className="min-w-0">
                        <h1 className="truncate font-semibold">
                            {activeConversation?.title ||
                                "New Conversation"}
                        </h1>

                        <p className="text-xs text-slate-500">
                            {knowledgeBase.name}
                        </p>
                    </div>

                    <button
                        onClick={() =>
                            navigate(
                                `/knowledge-bases/${knowledgeBaseId}`
                            )
                        }
                        className="rounded-lg border border-slate-700 px-3 py-2 text-xs text-slate-400 hover:bg-slate-800 hover:text-white"
                    >
                        Documents
                    </button>
                </header>

                {/* Error */}
                {error && (
                    <div className="border-b border-red-900 bg-red-950/30 px-5 py-3 text-sm text-red-400">
                        {error}
                    </div>
                )}

                {/* Messages */}
                <div className="flex-1 overflow-y-auto">
                    <div className="mx-auto flex min-h-full max-w-4xl flex-col px-5 py-8">
                        {loadingMessages ? (
                            <div className="flex flex-1 items-center justify-center">
                                <div className="text-sm text-slate-500">
                                    Loading conversation...
                                </div>
                            </div>
                        ) : messages.length === 0 ? (
                            <div className="flex flex-1 flex-col items-center justify-center text-center">
                                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-500/10 text-3xl">
                                    ✨
                                </div>

                                <h2 className="mt-5 text-2xl font-bold">
                                    Ask your knowledge base
                                </h2>

                                <p className="mt-2 max-w-lg text-sm leading-6 text-slate-400">
                                    Ask questions about the documents
                                    stored in{" "}
                                    <span className="font-medium text-slate-300">
                                        {knowledgeBase.name}
                                    </span>
                                    . KnowledgeForge will retrieve
                                    relevant information before generating
                                    an answer.
                                </p>

                                <div className="mt-8 grid w-full max-w-2xl gap-3 sm:grid-cols-2">
                                    {[
                                        "What documents are available?",
                                        "Summarize the uploaded information.",
                                        "What are the key points?",
                                        "What projects are mentioned?",
                                    ].map(
                                        (question) => (
                                            <button
                                                key={
                                                    question
                                                }
                                                onClick={() =>
                                                    setInput(
                                                        question
                                                    )
                                                }
                                                className="rounded-xl border border-slate-800 bg-slate-900 px-4 py-3 text-left text-sm text-slate-400 transition hover:border-slate-700 hover:text-white"
                                            >
                                                {question}
                                            </button>
                                        )
                                    )}
                                </div>
                            </div>
                        ) : (
                            <div className="space-y-6">
                                {messages.map(
                                    (message) => {
                                        const isUser =
                                            message.role ===
                                            "USER" ||
                                            message.role ===
                                            "user";

                                        return (
                                            <div
                                                key={
                                                    message.id
                                                }
                                                className={`flex ${isUser
                                                    ? "justify-end"
                                                    : "justify-start"
                                                    }`}
                                            >
                                                <div
                                                    className={`max-w-[85%] ${isUser
                                                        ? "rounded-2xl rounded-br-md bg-indigo-600 px-5 py-3"
                                                        : "rounded-2xl rounded-bl-md border border-slate-800 bg-slate-900 px-5 py-4"
                                                        }`}
                                                >
                                                    <p className="whitespace-pre-wrap text-sm leading-7">
                                                        {
                                                            message.content
                                                        }
                                                    </p>

                                                    {!isUser &&
                                                        message.createdAt && (
                                                            <p className="mt-2 text-xs text-slate-600">
                                                                {new Date(
                                                                    message.createdAt
                                                                ).toLocaleTimeString(
                                                                    [],
                                                                    {
                                                                        hour: "2-digit",
                                                                        minute: "2-digit",
                                                                    }
                                                                )}
                                                            </p>
                                                        )}
                                                </div>
                                            </div>
                                        );
                                    }
                                )}

                                {sending && (
                                    <div className="flex justify-start">
                                        <div className="rounded-2xl rounded-bl-md border border-slate-800 bg-slate-900 px-5 py-4">
                                            <div className="flex items-center gap-1.5">
                                                <span className="h-2 w-2 animate-bounce rounded-full bg-slate-500" />

                                                <span
                                                    className="h-2 w-2 animate-bounce rounded-full bg-slate-500"
                                                    style={{
                                                        animationDelay:
                                                            "150ms",
                                                    }}
                                                />

                                                <span
                                                    className="h-2 w-2 animate-bounce rounded-full bg-slate-500"
                                                    style={{
                                                        animationDelay:
                                                            "300ms",
                                                    }}
                                                />
                                            </div>
                                        </div>
                                    </div>
                                )}

                                <div
                                    ref={messagesEndRef}
                                />
                            </div>
                        )}
                    </div>
                </div>

                {/* Input */}
                <div className="border-t border-slate-800 bg-slate-950 p-4">
                    <form
                        onSubmit={handleSendMessage}
                        className="mx-auto flex max-w-4xl items-end gap-3"
                    >
                        <textarea
                            value={input}
                            onChange={(event) =>
                                setInput(
                                    event.target.value
                                )
                            }
                            onKeyDown={
                                handleKeyDown
                            }
                            placeholder="Ask your knowledge base..."
                            rows={1}
                            disabled={sending}
                            className="max-h-40 min-h-[48px] flex-1 resize-none rounded-xl border border-slate-700 bg-slate-900 px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-indigo-500 disabled:opacity-50"
                        />

                        <button
                            type="submit"
                            disabled={
                                !input.trim() ||
                                sending
                            }
                            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-lg font-semibold transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                            ↑
                        </button>
                    </form>

                    <p className="mx-auto mt-2 max-w-4xl text-xs text-slate-600">
                        Press Enter to send · Shift + Enter
                        for a new line
                    </p>
                </div>
            </main>
        </div>
    );
};

export default Chat;