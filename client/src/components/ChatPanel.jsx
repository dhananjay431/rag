import {useEffect, useRef, useState} from "react";
import {Loader2, SendHorizonal, Sparkles} from "lucide-react";
import {ChatMessage} from "./ChatMessage.jsx";
import {streamChat} from "../lib/api.js";

const starterPrompts = [
  "What is this PDF about?",
  "Summarize the key points.",
  "What are the main conclusions?",
];

export function ChatPanel({indexed}) {
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content:
        "Upload or index the PDF, then ask me anything about it. I will answer with page citations.",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const bottomRef = useRef(null);

  useEffect(
    () => bottomRef.current?.scrollIntoView({behavior: "smooth"}),
    [messages, loading],
  );

  async function ask(question = input) {
    const trimmed = question.trim();
    if (!trimmed || loading) return;
    setError("");
    setInput("");
    const userMessage = {role: "user", content: trimmed};
    const assistantMessage = {role: "assistant", content: "", sources: []};
    const nextMessages = [...messages, userMessage, assistantMessage];
    setMessages(nextMessages);
    setLoading(true);

    try {
      await streamChat({
        question: trimmed,
        history: messages.filter((m) => m.content),
        onToken: (token) => {
          setMessages((current) =>
            current.map((msg, idx) =>
              idx === current.length - 1
                ? {...msg, content: msg.content + token}
                : msg,
            ),
          );
        },
        onSources: (sources) => {
          setMessages((current) =>
            current.map((msg, idx) =>
              idx === current.length - 1 ? {...msg, sources} : msg,
            ),
          );
        },
      });
    } catch (err) {
      setError(err.message);
      setMessages((current) =>
        current.map((msg, idx) =>
          idx === current.length - 1
            ? {
                ...msg,
                content:
                  "Sorry, I could not generate an answer. " + err.message,
              }
            : msg,
        ),
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="panel flex min-h-[620px] flex-col overflow-hidden">
      <div className="border-b border-slate-200 p-4 dark:border-slate-800">
        <h2 className="flex items-center gap-2 text-lg font-semibold text-slate-950 dark:text-white">
          <Sparkles size={20} /> Chat with document
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Answers are constrained to retrieved PDF context.
        </p>
      </div>

      <div className="flex-1 space-y-5 overflow-y-auto bg-slate-50/70 p-4 dark:bg-slate-950/30">
        {messages.map((message, index) => (
          <ChatMessage key={index} message={message} />
        ))}
        {loading && (
          <div className="flex items-center gap-2 text-sm text-slate-500">
            <Loader2 className="animate-spin" size={16} /> Generating answer...
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      <div className="border-t border-slate-200 p-4 dark:border-slate-800">
        <div className="mb-3 flex flex-wrap gap-2">
          {starterPrompts.map((prompt) => (
            <button
              key={prompt}
              onClick={() => ask(prompt)}
              disabled={!indexed || loading}
              className="chip">
              {prompt}
            </button>
          ))}
        </div>
        {error && (
          <p className="mb-3 rounded-xl bg-red-50 p-3 text-sm text-red-600 dark:bg-red-950/40 dark:text-red-300">
            {error}
          </p>
        )}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            ask();
          }}
          className="flex gap-2">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={!indexed || loading}
            placeholder={
              indexed
                ? "Ask a question about the PDF..."
                : "Index a PDF first..."
            }
            className="input"
          />
          <button
            disabled={!indexed || loading || !input.trim()}
            className="btn-primary">
            <SendHorizonal size={18} />
          </button>
        </form>
      </div>
    </section>
  );
}
