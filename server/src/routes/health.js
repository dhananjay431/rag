import {Router} from "express";
import {ensureIndexLoaded} from "../services/ragService.js";
import {vectorStore} from "../services/vectorStore.js";

export const healthRouter = Router();

healthRouter.get("/", async (_req, res) => {
  await ensureIndexLoaded();
  res.json({
    ok: true,
    indexed: vectorStore.isReady(),
    vectorStore: vectorStore.metadata,
  });
});
