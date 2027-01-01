import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import { useAuth } from "../context/AuthContext";
import {
    getKnowledgeBases,
    createKnowledgeBase,
    deleteKnowledgeBase,
} from "../api/knowledgeBase.api";

const Dashboard = () => {
    const navigate = useNavigate();
    const { user, logout } = useAuth();

    const [knowledgeBases, setKnowledgeBases] = useState([]);
    const [loading, setLoading] = useState(true);
    const [creating, setCreating] = useState(false);
    const [error, setError] = useState("");

    const [showCreateModal, setShowCreateModal] = useState(false);

    const [form, setForm] = useState({
        name: "",
        description: "",
    });

    const loadKnowledgeBases = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await getKnowledgeBases();

            setKnowledgeBases(
                response.data?.knowledgeBases || []
            );
        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Failed to load knowledge bases."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadKnowledgeBases();
    }, []);

    const handleCreate = async (event) => {
        event.preventDefault();

        if (!form.name.trim()) {
            return;
        }

        try {
            setCreating(true);
            setError("");

            const response = await createKnowledgeBase({
                name: form.name.trim(),
                description:
                    form.description.trim() || undefined,
            });

            /*
             * Your create endpoint may return the created
             * knowledge base directly or inside an object.
             */
            const createdKnowledgeBase =
                response.data?.knowledgeBase ||
                response.data;

            if (createdKnowledgeBase?.id) {
                setKnowledgeBases((current) => [
                    createdKnowledgeBase,
                    ...current,
                ]);
            } else {
                await loadKnowledgeBases();
            }

            setForm({
                name: "",
                description: "",
            });

            setShowCreateModal(false);
        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Failed to create knowledge base."
            );
        } finally {
            setCreating(false);
        }
    };

    const handleDelete = async (event, id) => {
        event.stopPropagation();

        const confirmed = window.confirm(
            "Are you sure you want to delete this knowledge base?"
        );

        if (!confirmed) {
            return;
        }

        try {
            setError("");

            await deleteKnowledgeBase(id);

            setKnowledgeBases((current) =>
                current.filter(
                    (knowledgeBase) =>
                        knowledgeBase.id !== id
                )
            );
        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Failed to delete knowledge base."
            );
        }
    };

    const handleLogout = () => {
        logout();
        navigate("/login");
    };

    return (
        <div className="min-h-screen bg-slate-950 text-white">
            {/* Header */}
            <header className="border-b border-slate-800">
                <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
                    <div>
                        <h1 className="text-xl font-bold">
                            KnowledgeForge
                        </h1>

                        <p className="text-xs text-slate-500">
                            AI Knowledge Management
                        </p>
                    </div>

                    <div className="flex items-center gap-4">
                        <div className="hidden text-right sm:block">
                            <p className="text-sm font-medium">
                                {user?.name || "User"}
                            </p>

                            <p className="text-xs text-slate-500">
                                {user?.email || ""}
                            </p>
                        </div>

                        <button
                            onClick={handleLogout}
                            className="rounded-lg border border-slate-700 px-4 py-2 text-sm text-slate-300 transition hover:bg-slate-800 hover:text-white"
                        >
                            Logout
                        </button>
                    </div>
                </div>
            </header>

            {/* Main */}
            <main className="mx-auto max-w-7xl px-6 py-10">
                <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
                    <div>
                        <p className="text-sm font-medium text-indigo-400">
                            Workspace
                        </p>

                        <h2 className="mt-2 text-3xl font-bold">
                            Your Knowledge Bases
                        </h2>

                        <p className="mt-2 max-w-2xl text-slate-400">
                            Create separate knowledge bases for your
                            documents and interact with them using
                            KnowledgeForge AI.
                        </p>
                    </div>

                    <button
                        onClick={() =>
                            setShowCreateModal(true)
                        }
                        className="rounded-lg bg-indigo-600 px-5 py-3 text-sm font-semibold transition hover:bg-indigo-500"
                    >
                        + Create Knowledge Base
                    </button>
                </div>

                {/* Error */}
                {error && (
                    <div className="mt-6 rounded-xl border border-red-900 bg-red-950/30 px-5 py-4 text-sm text-red-400">
                        {error}
                    </div>
                )}

                {/* Loading */}
                {loading ? (
                    <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                        {[1, 2, 3].map((item) => (
                            <div
                                key={item}
                                className="h-48 animate-pulse rounded-2xl border border-slate-800 bg-slate-900"
                            />
                        ))}
                    </div>
                ) : knowledgeBases.length === 0 ? (
                    <div className="mt-10 flex min-h-[360px] flex-col items-center justify-center rounded-2xl border border-dashed border-slate-700 bg-slate-900/50 px-6 text-center">
                        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-500/10 text-3xl">
                            📚
                        </div>

                        <h3 className="mt-5 text-xl font-semibold">
                            No knowledge bases yet
                        </h3>

                        <p className="mt-2 max-w-md text-sm text-slate-400">
                            Create your first knowledge base and start
                            uploading documents.
                        </p>

                        <button
                            onClick={() =>
                                setShowCreateModal(true)
                            }
                            className="mt-6 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold hover:bg-indigo-500"
                        >
                            Create your first knowledge base
                        </button>
                    </div>
                ) : (
                    <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                        {knowledgeBases.map(
                            (knowledgeBase) => (
                                <div
                                    key={knowledgeBase.id}
                                    onClick={() =>
                                        navigate(
                                            `/knowledge-bases/${knowledgeBase.id}`
                                        )
                                    }
                                    className="group cursor-pointer rounded-2xl border border-slate-800 bg-slate-900 p-6 transition hover:-translate-y-1 hover:border-slate-700 hover:bg-slate-900/80"
                                >
                                    <div className="flex items-start justify-between">
                                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-500/10 text-xl">
                                            📚
                                        </div>

                                        <button
                                            onClick={(event) =>
                                                handleDelete(
                                                    event,
                                                    knowledgeBase.id
                                                )
                                            }
                                            className="rounded-lg px-2 py-1 text-xs text-slate-500 transition hover:bg-red-950/40 hover:text-red-400"
                                        >
                                            Delete
                                        </button>
                                    </div>

                                    <h3 className="mt-6 truncate text-lg font-semibold">
                                        {knowledgeBase.name}
                                    </h3>

                                    <p className="mt-2 line-clamp-3 min-h-[60px] text-sm leading-5 text-slate-400">
                                        {knowledgeBase.description ||
                                            "No description provided."}
                                    </p>

                                    <div className="mt-6 flex items-center justify-between border-t border-slate-800 pt-4">
                                        <span className="text-xs text-slate-500">
                                            Knowledge Base
                                        </span>

                                        <span className="text-sm font-medium text-indigo-400 transition group-hover:text-indigo-300">
                                            Open →
                                        </span>
                                    </div>
                                </div>
                            )
                        )}
                    </div>
                )}
            </main>

            {/* Create modal */}
            {showCreateModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4 backdrop-blur-sm">
                    <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-7 shadow-2xl">
                        <div className="flex items-start justify-between">
                            <div>
                                <h3 className="text-xl font-semibold">
                                    Create Knowledge Base
                                </h3>

                                <p className="mt-1 text-sm text-slate-400">
                                    Give your knowledge base a name and
                                    optional description.
                                </p>
                            </div>

                            <button
                                onClick={() =>
                                    setShowCreateModal(false)
                                }
                                className="text-xl text-slate-500 hover:text-white"
                            >
                                ×
                            </button>
                        </div>

                        <form
                            onSubmit={handleCreate}
                            className="mt-6 space-y-5"
                        >
                            <div>
                                <label className="mb-2 block text-sm font-medium text-slate-300">
                                    Name
                                </label>

                                <input
                                    type="text"
                                    value={form.name}
                                    onChange={(event) =>
                                        setForm({
                                            ...form,
                                            name: event.target.value,
                                        })
                                    }
                                    placeholder="e.g. My Resume"
                                    required
                                    className="w-full rounded-lg border border-slate-700 bg-slate-800 px-4 py-3 text-sm text-white outline-none focus:border-indigo-500"
                                />
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-medium text-slate-300">
                                    Description
                                </label>

                                <textarea
                                    value={form.description}
                                    onChange={(event) =>
                                        setForm({
                                            ...form,
                                            description:
                                                event.target.value,
                                        })
                                    }
                                    placeholder="What will this knowledge base contain?"
                                    rows={4}
                                    className="w-full resize-none rounded-lg border border-slate-700 bg-slate-800 px-4 py-3 text-sm text-white outline-none focus:border-indigo-500"
                                />
                            </div>

                            <div className="flex gap-3 pt-2">
                                <button
                                    type="button"
                                    onClick={() =>
                                        setShowCreateModal(false)
                                    }
                                    className="flex-1 rounded-lg border border-slate-700 px-4 py-3 text-sm font-medium text-slate-300 hover:bg-slate-800"
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    disabled={creating}
                                    className="flex-1 rounded-lg bg-indigo-600 px-4 py-3 text-sm font-semibold hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    {creating
                                        ? "Creating..."
                                        : "Create"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Dashboard;