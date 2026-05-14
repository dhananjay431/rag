import dotenv from "dotenv";

dotenv.config();

export const env = {
  nodeEnv: process.env.NODE_ENV || "development",
  port: Number(process.env.PORT || 3001),
  clientOrigin: process.env.CLIENT_ORIGIN || "http://localhost:5173",
  ollamaBaseUrl: process.env.OLLAMA_BASE_URL || "http://localhost:11434",
  ollamaModel: process.env.OLLAMA_MODEL || "llama3.1",
  hfToken: process.env.HUGGINGFACEHUB_API_KEY || process.env.HF_TOKEN || "",
  hfEmbeddingModel:
    process.env.HF_EMBEDDING_MODEL || "sentence-transformers/all-MiniLM-L6-v2",
  defaultPdfPath: process.env.DEFAULT_PDF_PATH || "background_slides.pdf",
  vectorStorePath:
    process.env.VECTOR_STORE_PATH || "server/data/vector-store.json",
  uploadDir: process.env.UPLOAD_DIR || "server/uploads",
  maxUploadMb: Number(process.env.MAX_UPLOAD_MB || 25),
  topK: Number(process.env.TOP_K || 5),
  chunkSize: Number(process.env.CHUNK_SIZE || 1000),
  chunkOverlap: Number(process.env.CHUNK_OVERLAP || 180),
};
