import express from "express";
import cors from "cors";
import helmet from "helmet";
import compression from "compression";
import pinoHttp from "pino-http";
import authRoutes from "../src/routes/auth.routes.js"
import userRoutes from "./routes/user.routes.js";
import { errorHandler } from "./middleware/error.middleware.js";
import knowledgeBaseRoutes from "./routes/knowledgeBase.routes.js";
import documentRoutes from "./routes/document.routes.js";
import conversationRoutes from "./routes/conversation.routes.js";

const app = express();

app.use(helmet());

app.use(cors());

app.use(compression());

app.use(express.json({ limit: "2mb" }));
app.use(express.urlencoded({ extended: true }));

app.use(pinoHttp());


app.use("/api/auth", authRoutes)
app.use("/api/users", userRoutes);
app.use("/api/knowledge-bases", knowledgeBaseRoutes);
app.use("/api/knowledge-bases", documentRoutes);
app.use("/api/conversations", conversationRoutes);
app.use(errorHandler);

app.get("/health", (req, res) => {
  res.status(200).json({
    success: true,
    service: "knowledgeforge-backend",
    status: "healthy",
  });
});

export default app;