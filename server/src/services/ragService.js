import path from "node:path";
import {RecursiveCharacterTextSplitter} from "@langchain/textsplitters";
import {ChatOllama} from "@langchain/ollama";
import {AIMessage, HumanMessage, SystemMessage} from "@langchain/core/messages";
import {env} from "../config/env.js";
import {extractPdfPages} from "./pdfService.js";
import {embedDocuments, embedText} from "./embeddingService.js";
import {vectorStore} from "./vectorStore.js";
import {logger} from "../utils/logger.js";

function sourceSnippet(text, max = 220) {
  return text.replace(/\s+/g, " ").slice(0, max).trim();
}

export async function indexPdf(pdfPath) {
  logger.info(`Indexing PDF: ${pdfPath}`);
  const pages = await extractPdfPages(pdfPath);
  if (!pages.length)
    throw new Error("No extractable text was found in the PDF.");

  const splitter = new RecursiveCharacterTextSplitter({
    chunkSize: env.chunkSize,
    chunkOverlap: env.chunkOverlap,
  });

  const chunks = [];
  for (const page of pages) {
    const splitTexts = await splitter.splitText(page.text);
    splitTexts.forEach((text, chunkIndex) => {
      chunks.push({
        id: `${path.basename(pdfPath)}-p${page.pageNumber}-c${chunkIndex + 1}`,
        text,
        metadata: {
          source: path.basename(pdfPath),
          pageNumber: page.pageNumber,
          chunkIndex: chunkIndex + 1,
          snippet: sourceSnippet(text),
        },
      });
    });
  }

  const embeddings = await embedDocuments(chunks.map((chunk) => chunk.text));
  vectorStore.setItems(
    chunks.map((chunk, index) => ({...chunk, embedding: embeddings[index]})),
  );
  await vectorStore.save({
    source: path.basename(pdfPath),
    pages: pages.length,
    embeddingModel: env.hfEmbeddingModel,
  });

  return {
    pages: pages.length,
    chunks: chunks.length,
    source: path.basename(pdfPath),
  };
}

export async function ensureIndexLoaded() {
  if (vectorStore.isReady()) return true;
  return vectorStore.load();
}

function toLangChainMessages(history = []) {
  return history.slice(-8).flatMap((item) => {
    if (!item?.content) return [];
    return item.role === "assistant"
      ? [new AIMessage(item.content)]
      : [new HumanMessage(item.content)];
  });
}

export async function retrieve(question) {
  await ensureIndexLoaded();
  if (!vectorStore.isReady())
    throw new Error(
      "No PDF has been indexed yet. Upload or index a PDF first.",
    );
  const queryVector = await embedText(question);
  return vectorStore.search(queryVector, env.topK);
}

export async function streamAnswer({question, history = [], onToken}) {
  const matches = await retrieve(question);
  const context = matches
    .map(
      (match, index) =>
        `[${index + 1}] Page ${match.metadata.pageNumber}: ${match.text}`,
    )
    .join("\n\n");

  const llm = new ChatOllama({
    baseUrl: env.ollamaBaseUrl,
    model: env.ollamaModel,
    temperature: 0.1,
  });

  const messages = [
    new SystemMessage(
      `You are a strict RAG assistant. Answer only from the supplied PDF context. If the answer is not in the context, say you could not find it in the PDF. Include page citations like (Page 3).`,
    ),
    ...toLangChainMessages(history),
    new HumanMessage(
      `PDF context:\n${context}\n\nQuestion: ${question}\n\nAnswer with concise explanation and citations.`,
    ),
  ];

  let answer = "";
  const stream = await llm.stream(messages);
  for await (const chunk of stream) {
    const token = chunk.content || "";
    answer += token;
    onToken?.(token);
  }

  return {
    answer,
    sources: matches.map((match) => ({
      pageNumber: match.metadata.pageNumber,
      snippet: match.metadata.snippet,
      score: Number(match.score.toFixed(4)),
      source: match.metadata.source,
    })),
  };
}
