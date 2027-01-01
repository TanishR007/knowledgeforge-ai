import express from "express";
import { createConversation, getConversation, getConversations, createMessage, getMessages } from "../controllers/conversation.controller.js";
import { authenticate } from "../middleware/auth.middleware.js";

const router = express.Router();
router.use(authenticate);

router.post("/", createConversation);
router.get("/", getConversations);
router.get("/:id", getConversation);
router.post("/:id/messages", createMessage);
router.get("/:id/messages", getMessages);

export default router;