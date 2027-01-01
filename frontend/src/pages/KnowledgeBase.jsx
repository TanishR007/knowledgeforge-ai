import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import { getKnowledgeBase } from "../api/knowledgeBase.api";
import api from "../api/axios";

const KnowledgeBase = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const fileInputRef = useRef(null);

    const [knowledgeBase, setKnowledgeBase] = useState(null);
    const [loading, setLoading] = useState(true);
    const [uploading, setUploading] = useState(false);
    const [error, setError] = useState("");
    const [uploadMessage, setUploadMessage] = useState("");

    const loadKnowledgeBase = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await getKnowledgeBase(id);

            setKnowledgeBase(response.data.knowledgeBase);
        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Failed to load knowledge base."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadKnowledgeBase();
    }, [id]);

    const handleUploadClick = () => {
        fileInputRef.current?.click();
    };

    const handleFileChange = async (event) => {
        const file = event.target.files?.[0];

        if (!file) {
            return;
        }

        if (file.type !== "application/pdf") {
            setError("Only PDF files are supported.");
            event.target.value = "";
            return;
        }

        try {
            setUploading(true);
            setError("");
            setUploadMessage("");

            const formData = new FormData();

            formData.append("file", file);

            await api.post(
                `/knowledge-bases/${id}/documents`,
                formData,
                {
                    headers: {
                        "Content-Type": "multipart/form-data",
                    },
                }
            );

            setUploadMessage(
                `${file.name} uploaded and processed successfully.`
            );

            await loadKnowledgeBase();
        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Failed to upload document."
            );
        } finally {
            setUploading(false);
            event.target.value = "";
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-slate-950 px-6 py-10 text-white">
                <div className="mx-auto max-w-7xl">
                    <div className="h-8 w-64 animate-pulse rounded bg-slate-800" />

                    <div className="mt-4 h-5 w-96 animate-pulse rounded bg-slate-800" />

                    <div className="mt-10 h-64 animate-pulse rounded-2xl border border-slate-800 bg-slate-900" />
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

                    <p className="mt-2 text-slate-400">
                        The knowledge base may have been deleted or
                        you may not have access to it.
                    </p>

                    <button
                        onClick={() => navigate("/dashboard")}
                        className="mt-6 rounded-lg bg-indigo-600 px-5 py-3 text-sm font-semibold hover:bg-indigo-500"
                    >
                        Back to Dashboard
                    </button>
                </div>
            </div>
        );
    }

    const documents = knowledgeBase.documents || [];

    return (
        <div className="min-h-screen bg-slate-950 text-white">
            {/* Header */}
            <header className="border-b border-slate-800">
                <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
                    <div className="flex items-center gap-4">
                        <button
                            onClick={() =>
                                navigate("/dashboard")
                            }
                            className="rounded-lg px-3 py-2 text-sm text-slate-400 transition hover:bg-slate-800 hover:text-white"
                        >
                            ← Back
                        </button>

                        <div className="h-6 w-px bg-slate-800" />

                        <div>
                            <h1 className="font-semibold">
                                KnowledgeForge
                            </h1>

                            <p className="text-xs text-slate-500">
                                Knowledge Base
                            </p>
                        </div>
                    </div>

                    <button
                        onClick={() =>
                            navigate(
                                `/knowledge-bases/${id}/chat`
                            )
                        }
                        className="rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold transition hover:bg-indigo-500"
                    >
                        Open Chat →
                    </button>
                </div>
            </header>

            {/* Main */}
            <main className="mx-auto max-w-7xl px-6 py-10">
                {/* Heading */}
                <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
                    <div>
                        <p className="text-sm font-medium text-indigo-400">
                            Knowledge Base
                        </p>

                        <h2 className="mt-2 text-3xl font-bold">
                            {knowledgeBase.name}
                        </h2>

                        <p className="mt-2 max-w-2xl text-slate-400">
                            {knowledgeBase.description ||
                                "Upload documents and ask questions about them using KnowledgeForge AI."}
                        </p>
                    </div>

                    <div>
                        <input
                            ref={fileInputRef}
                            type="file"
                            accept="application/pdf"
                            onChange={handleFileChange}
                            className="hidden"
                        />

                        <button
                            onClick={handleUploadClick}
                            disabled={uploading}
                            className="rounded-lg bg-white px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-slate-200 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {uploading
                                ? "Processing..."
                                : "+ Upload PDF"}
                        </button>
                    </div>
                </div>

                {/* Notifications */}
                {error && (
                    <div className="mt-6 rounded-xl border border-red-900 bg-red-950/30 px-5 py-4 text-sm text-red-400">
                        {error}
                    </div>
                )}

                {uploadMessage && (
                    <div className="mt-6 rounded-xl border border-emerald-900 bg-emerald-950/30 px-5 py-4 text-sm text-emerald-400">
                        {uploadMessage}
                    </div>
                )}

                {/* Stats */}
                <div className="mt-10 grid gap-4 sm:grid-cols-3">
                    <div className="rounded-xl border border-slate-800 bg-slate-900 p-5">
                        <p className="text-sm text-slate-500">
                            Documents
                        </p>

                        <p className="mt-2 text-2xl font-bold">
                            {documents.length}
                        </p>
                    </div>

                    <div className="rounded-xl border border-slate-800 bg-slate-900 p-5">
                        <p className="text-sm text-slate-500">
                            Knowledge Base
                        </p>

                        <p className="mt-2 truncate text-sm font-medium text-slate-300">
                            {knowledgeBase.id}
                        </p>
                    </div>

                    <div className="rounded-xl border border-slate-800 bg-slate-900 p-5">
                        <p className="text-sm text-slate-500">
                            AI Status
                        </p>

                        <div className="mt-2 flex items-center gap-2">
                            <span className="h-2 w-2 rounded-full bg-emerald-400" />

                            <span className="text-sm font-medium text-emerald-400">
                                Ready
                            </span>
                        </div>
                    </div>
                </div>

                {/* Documents */}
                <section className="mt-10">
                    <div className="mb-5 flex items-center justify-between">
                        <div>
                            <h3 className="text-xl font-semibold">
                                Documents
                            </h3>

                            <p className="mt-1 text-sm text-slate-500">
                                Documents available to the AI agent.
                            </p>
                        </div>
                    </div>

                    {documents.length === 0 ? (
                        <div className="flex min-h-[300px] flex-col items-center justify-center rounded-2xl border border-dashed border-slate-700 bg-slate-900/50 px-6 text-center">
                            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-500/10 text-3xl">
                                📄
                            </div>

                            <h4 className="mt-5 text-lg font-semibold">
                                No documents yet
                            </h4>

                            <p className="mt-2 max-w-md text-sm text-slate-400">
                                Upload a PDF to add information to this
                                knowledge base.
                            </p>

                            <button
                                onClick={handleUploadClick}
                                disabled={uploading}
                                className="mt-6 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold hover:bg-indigo-500 disabled:opacity-50"
                            >
                                Upload your first PDF
                            </button>
                        </div>
                    ) : (
                        <div className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900">
                            {documents.map(
                                (document, index) => (
                                    <div
                                        key={
                                            document.id ||
                                            index
                                        }
                                        className="flex items-center justify-between gap-4 border-b border-slate-800 px-6 py-5 last:border-b-0"
                                    >
                                        <div className="flex min-w-0 items-center gap-4">
                                            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-red-500/10 text-xl">
                                                📄
                                            </div>

                                            <div className="min-w-0">
                                                <p className="truncate font-medium">
                                                    {document.originalName ||
                                                        document.fileName ||
                                                        document.name ||
                                                        "Document"}
                                                </p>

                                                <p className="mt-1 text-xs text-slate-500">
                                                    PDF document
                                                </p>
                                            </div>
                                        </div>

                                        <span className="shrink-0 rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-400">
                                            Processed
                                        </span>
                                    </div>
                                )
                            )}
                        </div>
                    )}
                </section>

                {/* Chat CTA */}
                <section className="mt-10 overflow-hidden rounded-2xl border border-indigo-500/20 bg-indigo-500/5 p-8">
                    <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
                        <div>
                            <p className="text-sm font-medium text-indigo-400">
                                Ready to ask questions?
                            </p>

                            <h3 className="mt-2 text-2xl font-semibold">
                                Chat with your knowledge base
                            </h3>

                            <p className="mt-2 max-w-xl text-sm leading-6 text-slate-400">
                                KnowledgeForge will retrieve relevant
                                document information and use it to
                                generate grounded answers.
                            </p>
                        </div>

                        <button
                            onClick={() =>
                                navigate(
                                    `/knowledge-bases/${id}/chat`
                                )
                            }
                            className="shrink-0 rounded-lg bg-indigo-600 px-5 py-3 text-sm font-semibold hover:bg-indigo-500"
                        >
                            Start Chat →
                        </button>
                    </div>
                </section>
            </main>
        </div>
    );
};

export default KnowledgeBase;