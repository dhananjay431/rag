import {Router} from "express";
import {z} from "zod";
import {streamAnswer} from "../services/ragService.js";

const ChatSchema = z.object({
  question: z.string().min(1),
  history: z
    .array(z.object({role: z.enum(["user", "assistant"]), content: z.string()}))
    .optional(),
});

function sendEvent(res, event, data) {
  res.write(`event: ${event}\n`);
  res.write(`data: ${JSON.stringify(data)}\n\n`);
}

export const chatRouter = Router();

chatRouter.post("/", async (req, res) => {
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");

  try {
    const {question, history} = ChatSchema.parse(req.body);
    let finalSources = [];

    const result = await streamAnswer({
      question,
      history,
      onToken: (token) => sendEvent(res, "token", {token}),
    });
    finalSources = result.sources;
    sendEvent(res, "sources", {sources: finalSources});
    sendEvent(res, "done", {ok: true});
  } catch (error) {
    sendEvent(res, "error", {error: error.message || "Chat request failed."});
  } finally {
    res.end();
  }
});
