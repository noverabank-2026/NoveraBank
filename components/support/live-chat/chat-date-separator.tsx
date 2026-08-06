"use client";

type ChatDateSeparatorProps = {
  label: string;
};

export default function ChatDateSeparator({
  label,
}: ChatDateSeparatorProps) {
  return (
    <div className="flex items-center gap-3 py-2" role="separator">
      <div className="h-px flex-1 bg-slate-200" />
      <span className="text-xs font-semibold text-slate-400">
        {label}
      </span>
      <div className="h-px flex-1 bg-slate-200" />
    </div>
  );
}
