import { createDocumentService } from "../services/document.service.js";

export const upload = async (req, res, next) => {
    try {
        if (!req.file) {
            const error = new Error(
                "PDF file is required"
            );

            error.statusCode = 400;
            throw error;
        }

        const result =
            await createDocumentService({
                knowledgeBaseId:
                    req.params.knowledgeBaseId,

                userId: req.user.id,

                file: req.file,
            });

        const serializedDocument = {
            ...result.document,
            fileSize:
                result.document.fileSize.toString(),
        };

        return res.status(201).json({
            success: true,
            message:
                "Document uploaded and text extracted successfully",

            data: {
                document: serializedDocument,

                extraction: {
                    filename:
                        result.extraction.filename,

                    characterCount:
                        result.extraction.characterCount,

                    text:
                        result.extraction.text,
                },
            },
        });

    } catch (error) {
        next(error);
    }
};