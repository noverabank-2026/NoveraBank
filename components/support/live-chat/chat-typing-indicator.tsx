"use client";

export default function ChatTypingIndicator() {
  return (
    <div
      className="flex items-center gap-2"
      aria-live="polite"
      aria-label="Support is typing"
    >
      <div className="flex items-center gap-1 rounded-2xl rounded-bl-md border border-slate-200 bg-slate-50 px-4 py-3">
        <span className="size-1.5 animate-bounce rounded-full bg-slate-400 [animation-delay:-0.3s]" />
        <span className="size-1.5 animate-bounce rounded-full bg-slate-400 [animation-delay:-0.15s]" />
        <span className="size-1.5 animate-bounce rounded-full bg-slate-400" />
      </div>
      <span className="text-xs text-slate-400">
        Support is typing...
      </span>
    </div>
  );
}
