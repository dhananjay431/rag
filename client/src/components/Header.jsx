import {Moon, Sun, Bot} from "lucide-react";

export function Header({dark, onToggleTheme}) {
  return (
    <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-center gap-3">
        <div className="rounded-2xl bg-primary-600 p-3 text-white shadow-lg shadow-primary-600/30">
          <Bot size={26} />
        </div>
        <div>
          <p className="text-sm font-medium uppercase tracking-[0.3em] text-primary-500">
            RAG Chatbot
          </p>
          <h1 className="text-2xl font-bold text-slate-950 dark:text-white sm:text-4xl">
            Ask your PDF
          </h1>
        </div>
      </div>
      <button
        onClick={onToggleTheme}
        className="btn-secondary w-fit"
        aria-label="Toggle theme">
        {dark ? <Sun size={18} /> : <Moon size={18} />}
        {dark ? "Light" : "Dark"} mode
      </button>
    </header>
  );
}
