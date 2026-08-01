"use client";

import { FileText, Send } from "lucide-react";

export type TransferTab = "SEND" | "HISTORY";

type TransferTabsProps = Readonly<{
  value: TransferTab;
  onChange: (value: TransferTab) => void;
}>;

export default function TransferTabs({
  value,
  onChange,
}: TransferTabsProps) {
  return (
    <div
      className="mx-5 mt-6 grid grid-cols-2 rounded-full border border-white/15 bg-white/[0.03] p-1"
      role="tablist"
      aria-label="Transfer sections"
    >
      <button
        type="button"
        role="tab"
        aria-selected={value === "SEND"}
        onClick={() => onChange("SEND")}
        className={[
          "inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-4 text-sm font-bold transition",
          value === "SEND"
            ? "bg-gradient-to-r from-blue-600 to-violet-600 text-white shadow-lg"
            : "text-white/70 hover:bg-white/[0.05] hover:text-white",
        ].join(" ")}
      >
        <Send className="size-4" aria-hidden="true" />
        Send Money
      </button>

      <button
        type="button"
        role="tab"
        aria-selected={value === "HISTORY"}
        onClick={() => onChange("HISTORY")}
        className={[
          "inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-4 text-sm font-bold transition",
          value === "HISTORY"
            ? "bg-gradient-to-r from-blue-600 to-violet-600 text-white shadow-lg"
            : "text-white/70 hover:bg-white/[0.05] hover:text-white",
        ].join(" ")}
      >
        <FileText className="size-4" aria-hidden="true" />
        My Transfers
      </button>
    </div>
  );
}
