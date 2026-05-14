import express from "express";
import cors from "cors";
import morgan from "morgan";
import {env} from "./config/env.js";
import {healthRouter} from "./routes/health.js";
import {uploadRouter} from "./routes/upload.js";
import {chatRouter} from "./routes/chat.js";
import {ensureIndexLoaded, indexPdf} from "./services/ragService.js";
import {fileExists, resolveFromRoot} from "./utils/fs.js";
import {logger} from "./utils/logger.js";

const app = express();

app.use(cors({origin: env.clientOrigin}));
app.use(express.json({limit: "2mb"}));
app.use(morgan("dev"));

app.use("/health", healthRouter);
app.use("/upload-pdf", uploadRouter);
app.use("/chat", chatRouter);

app.use((error, _req, res, _next) => {
  logger.error(error);
  res
    .status(error.status || 500)
    .json({error: error.message || "Internal server error"});
});

app.listen(env.port, async () => {
  logger.info(`RAG backend listening on http://localhost:${env.port}`);
  const loaded = await ensureIndexLoaded();
  if (!loaded && (await fileExists(resolveFromRoot(env.defaultPdfPath)))) {
    try {
      await indexPdf(resolveFromRoot(env.defaultPdfPath));
      logger.info("Default PDF indexed successfully.");
    } catch (error) {
      logger.warn("Default PDF auto-index failed:", error.message);
    }
  }
});
