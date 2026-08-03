"use client";

import { LoaderCircle } from "lucide-react";

type DestinationSubmitButtonProps = {
  label: string;
  loading?: boolean;
  disabled?: boolean;
};

export default function DestinationSubmitButton({
  label,
  loading = false,
  disabled = false,
}: DestinationSubmitButtonProps) {
  return (
    <button
      type="submit"
      disabled={disabled || loading}
      className="inline-flex min-h-13 w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-violet-600 to-indigo-600 px-5 text-sm font-black text-white shadow-lg shadow-violet-200 transition hover:brightness-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
    >
      {loading ? (
        <LoaderCircle
          className="size-5 animate-spin"
          aria-hidden="true"
        />
      ) : null}
      {loading ? "Please wait..." : label}
    </button>
  );
}
