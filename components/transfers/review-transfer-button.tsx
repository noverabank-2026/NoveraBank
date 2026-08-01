"use client";

import { Loader2 } from "lucide-react";

type ReviewTransferButtonProps = Readonly<{
  disabled: boolean;
  loading: boolean;
  onClick: () => void;
}>;

export default function ReviewTransferButton({
  disabled,
  loading,
  onClick,
}: ReviewTransferButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled || loading}
      className="inline-flex min-h-14 w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-blue-600 to-violet-600 px-5 text-base font-bold text-white shadow-lg transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-50"
    >
      {loading ? (
        <Loader2 className="size-5 animate-spin" aria-hidden="true" />
      ) : null}
      Review Transfer
    </button>
  );
}
