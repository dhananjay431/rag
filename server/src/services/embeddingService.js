import {HfInference} from "@huggingface/inference";
import {env} from "../config/env.js";

const hf = new HfInference(env.hfToken || undefined);

function meanPool(featureOutput) {
  if (!Array.isArray(featureOutput)) return [];
  if (typeof featureOutput[0] === "number") return featureOutput;
  if (
    Array.isArray(featureOutput[0]) &&
    typeof featureOutput[0][0] === "number"
  ) {
    return featureOutput[0];
  }
  if (Array.isArray(featureOutput[0]) && Array.isArray(featureOutput[0][0])) {
    const tokens = featureOutput[0];
    const dims = tokens[0].length;
    const pooled = Array(dims).fill(0);
    for (const token of tokens) {
      for (let i = 0; i < dims; i += 1) pooled[i] += token[i];
    }
    return pooled.map((value) => value / tokens.length);
  }
  return [];
}

export async function embedText(text) {
  const output = await hf.featureExtraction({
    model: env.hfEmbeddingModel,
    inputs: text.replace(/\s+/g, " ").trim(),
  });

  const vector = meanPool(output).map(Number);
  if (!vector.length)
    throw new Error("HuggingFace embedding response did not contain a vector.");
  return vector;
}

export async function embedDocuments(texts) {
  const vectors = [];
  for (const text of texts) {
    vectors.push(await embedText(text));
  }
  return vectors;
}
