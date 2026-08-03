"use client";

import {
  Download,
  LoaderCircle,
} from "lucide-react";

type DownloadContractButtonProps = {
  onDownload: () => void | Promise<void>;
  loading?: boolean;
  disabled?: boolean;
  label?: string;
};

export default function DownloadContractButton({
  onDownload,
  loading = false,
  disabled = false,
  label = "Download Contract",
}: DownloadContractButtonProps) {
  return (
    <button
      type="button"
      onClick={() => void onDownload()}
      disabled={disabled || loading}
      className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-5 text-sm font-black text-slate-700 transition hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
    >
      {loading ? (
        <LoaderCircle
          className="size-5 animate-spin"
          aria-hidden="true"
        />
      ) : (
        <Download className="size-5" aria-hidden="true" />
      )}

      {loading ? "Preparing Contract..." : label}
    </button>
  );
}
