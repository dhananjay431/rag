import {Bot, User} from "lucide-react";
import {SourceList} from "./SourceList.jsx";

export function ChatMessage({message}) {
  const isUser = message.role === "user";
  return (
    <div className={`flex gap-3 ${isUser ? "justify-end" : "justify-start"}`}>
      {!isUser && (
        <Avatar>
          <Bot size={18} />
        </Avatar>
      )}
      <div
        className={`max-w-[85%] rounded-3xl px-4 py-3 shadow-sm ${isUser ? "bg-primary-600 text-white" : "bg-white text-slate-800 dark:bg-slate-800 dark:text-slate-100"}`}>
        <p className="whitespace-pre-wrap leading-relaxed">{message.content}</p>
        {!isUser && <SourceList sources={message.sources} />}
      </div>
      {isUser && (
        <Avatar>
          <User size={18} />
        </Avatar>
      )}
    </div>
  );
}

function Avatar({children}) {
  return (
    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-100">
      {children}
    </div>
  );
}
