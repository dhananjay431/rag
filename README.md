# PDF RAG Chatbot

A full-stack Retrieval-Augmented Generation chatbot that answers questions from `background_slides.pdf` with page citations.

## Features

- PDF upload and default `background_slides.pdf` indexing
- Text extraction from all PDF pages
- LangChain recursive text chunking
- HuggingFace embedding generation
- JSON-persisted vector database with cosine similarity search
- Ollama-powered answer generation
- Streaming chatbot responses over Server-Sent Events
- Conversation memory/context
- Page/source references with matching snippets
- Modern responsive React + Tailwind UI
- Dark/light mode
- Express API architecture
- Docker support

## Prerequisites

1. Node.js 20+
2. Ollama installed and running
3. Pull an Ollama model:

```bash
ollama pull llama3.1
ollama serve
```

4. Optional HuggingFace token if your embedding endpoint requires authentication.

## Setup

```bash
cp .env.example .env
npm install --legacy-peer-deps
```

Edit `.env` if needed:

```env
OLLAMA_BASE_URL=http://localhost:11434
OLLAMA_MODEL=llama3.1
HF_EMBEDDING_MODEL=sentence-transformers/all-MiniLM-L6-v2
HUGGINGFACEHUB_API_KEY=your_optional_token
```

## Run locally

```bash
npm run dev
```

Open `http://localhost:5173`.

The backend automatically attempts to index `background_slides.pdf` on startup if no vector store exists.

Manual indexing:

```bash
npm run index:pdf
```

## API endpoints

### `GET /health`

Returns backend status and vector index metadata.

### `POST /upload-pdf`

Multipart form upload with field name `pdf`.

```bash
curl -F "pdf=@background_slides.pdf" http://localhost:3001/upload-pdf
```

### `POST /chat`

Streams Server-Sent Events.

```json
{
  "question": "What is the PDF about?",
  "history": [
    {"role": "user", "content": "Previous question"},
    {"role": "assistant", "content": "Previous answer"}
  ]
}
```

Events: `token`, `sources`, `done`, `error`.

## Docker

Make sure Ollama is running on the host machine, then:

```bash
docker compose up --build
```

The compose file maps Ollama via `host.docker.internal`.

## Notes

- The assistant prompt is strict: answers should only use retrieved PDF context.
- Vector data is stored in `server/data/vector-store.json` for fast reloads.
- If HuggingFace rate limits anonymous requests, set `HUGGINGFACEHUB_API_KEY` in `.env`.
- Tune `TOP_K`, `CHUNK_SIZE`, and `CHUNK_OVERLAP` in `.env` for accuracy/performance.
"# rag" 
