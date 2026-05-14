import {useEffect, useState} from "react";
import {Header} from "./components/Header.jsx";
import {UploadCard} from "./components/UploadCard.jsx";
import {ChatPanel} from "./components/ChatPanel.jsx";
import {getHealth, uploadPdf} from "./lib/api.js";

export default function App() {
  const [dark, setDark] = useState(() => localStorage.theme === "dark");
  const [indexed, setIndexed] = useState(false);
  const [status, setStatus] = useState("Checking backend status...");
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
    localStorage.theme = dark ? "dark" : "light";
  }, [dark]);

  useEffect(() => {
    getHealth()
      .then((data) => {
        setIndexed(data.indexed);
        setStatus(
          data.indexed
            ? `Indexed ${data.vectorStore?.source || "PDF"} with ${data.vectorStore?.count || 0} chunks.`
            : "No vector index yet. Upload the PDF or wait for auto-indexing.",
        );
      })
      .catch((err) => setStatus(err.message));
  }, []);

  async function handleUpload(file) {
    setUploading(true);
    setStatus("Uploading and indexing PDF. This can take a moment...");
    try {
      const result = await uploadPdf(file);
      setIndexed(true);
      setStatus(
        `Indexed ${result.source}: ${result.pages} pages, ${result.chunks} chunks.`,
      );
    } catch (err) {
      setStatus(err.message);
    } finally {
      setUploading(false);
    }
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-100 via-white to-primary-50 px-4 py-6 transition dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-6">
        <Header dark={dark} onToggleTheme={() => setDark((value) => !value)} />
        <div className="grid gap-6 lg:grid-cols-[380px_1fr]">
          <UploadCard
            status={status}
            indexed={indexed}
            onUpload={handleUpload}
            uploading={uploading}
          />
          <ChatPanel indexed={indexed} />
        </div>
      </div>
    </main>
  );
}
