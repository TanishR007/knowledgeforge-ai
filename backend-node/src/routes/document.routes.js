import express from "express";

import {
    upload,
} from "../controllers/document.controller.js";

import {
    authenticate,
} from "../middleware/auth.middleware.js";

import {
    uploadDocument,
} from "../middleware/upload.middleware.js";

const router = express.Router();

router.use(authenticate);

router.post(
    "/:knowledgeBaseId/documents",
    uploadDocument.single("file"),
    upload
);

export default router;