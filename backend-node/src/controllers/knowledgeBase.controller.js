import { createKnowledgeBaseService, deleteKnowledgeBaseService, getKnowledgeBaseById, getKnowledgeBases, updateKnowledgeBaseService } from "../services/knowledgeBase.service.js";

export const create = async (req, res, next) => {
    try {
        const { name, description } = req.body;

        const knowledgeBase = await createKnowledgeBaseService({
            userId: req.user.id,
            name,
            description,
        });

        return res.status(201).json({
            success: true,
            message: "KnowledgeBase created successfully",
            data: {
                knowledgeBase,
            },
        });
    } catch (error) {
        next(error);
    }
};

export const getAll = async (req, res, next) => {
    try {
        const knowledgeBases = await getKnowledgeBases(req.user.id);

        return res.status(200).json({
            success: true,
            data: {
                knowledgeBases,
            },
        });
    } catch (error) {
        next(error);
    }
};

export const getOne = async (req, res, next) => {
    try {
        const knowledgeBase = await getKnowledgeBaseById({
            id: req.params.id,
            userId: req.user.id,
        });

        const serializedKnowledgeBase =
            JSON.parse(
                JSON.stringify(
                    knowledgeBase,
                    (_, value) =>
                        typeof value === "bigint"
                            ? value.toString()
                            : value
                )
            );

        return res.status(200).json({
            success: true,
            data: {
                knowledgeBase: serializedKnowledgeBase,
            },
        });
    } catch (error) {
        next(error);
    }
};

export const update = async (req, res, next) => {
    try {
        const { name, description } = req.body;
        const knowledgeBase = await updateKnowledgeBaseService({
            id: req.params.id,
            userId: req.user.id,
            name,
            description,
        });

        return res.status(200).json({
            success: true,
            data: {
                knowledgeBase,
            },
        });
    } catch (error) {
        next(error);
    }
};

export const remove = async (req, res, next) => {
    try {
        await deleteKnowledgeBaseService({
            id: req.params.id,
            userId: req.user.id,
        });
        return res.status(200).json({
            success: true,
            message: "KnowledgeBase deleted successfully"
        });
    } catch (error) {
        next(error);
    }
}