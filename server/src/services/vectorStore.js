import fs from "node:fs/promises";
import path from "node:path";
import {env} from "../config/env.js";
import {ensureDir, fileExists, resolveFromRoot} from "../utils/fs.js";

function cosineSimilarity(a, b) {
  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < Math.min(a.length, b.length); i += 1) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  return dot / (Math.sqrt(normA) * Math.sqrt(normB) || 1);
}

export class JsonVectorStore {
  constructor(storePath = env.vectorStorePath) {
    this.storePath = resolveFromRoot(storePath);
    this.items = [];
    this.metadata = null;
  }

  async load() {
    if (!(await fileExists(this.storePath))) return false;
    const raw = await fs.readFile(this.storePath, "utf8");
    const parsed = JSON.parse(raw);
    this.items = parsed.items || [];
    this.metadata = parsed.metadata || null;
    return this.items.length > 0;
  }

  async save(metadata = {}) {
    await ensureDir(path.dirname(this.storePath));
    this.metadata = {
      ...metadata,
      updatedAt: new Date().toISOString(),
      count: this.items.length,
    };
    await fs.writeFile(
      this.storePath,
      JSON.stringify({metadata: this.metadata, items: this.items}, null, 2),
    );
  }

  setItems(items) {
    this.items = items;
  }

  isReady() {
    return this.items.length > 0;
  }

  search(queryVector, topK = env.topK) {
    return this.items
      .map((item) => ({
        ...item,
        score: cosineSimilarity(queryVector, item.embedding),
      }))
      .sort((a, b) => b.score - a.score)
      .slice(0, topK);
  }
}

export const vectorStore = new JsonVectorStore();
