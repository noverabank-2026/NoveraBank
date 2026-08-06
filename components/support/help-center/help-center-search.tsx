"use client";

import { Search, X } from "lucide-react";
import type {
  ChangeEvent,
  FormEvent,
} from "react";

type HelpCenterSearchProps = {
  value: string;
  loading?: boolean;
  placeholder?: string;
  onChange: (value: string) => void;
  onSubmit?: (value: string) => void;
  onClear?: () => void;
};

export default function HelpCenterSearch({
  value,
  loading = false,
  placeholder = "Search help articles",
  onChange,
  onSubmit,
  onClear,
}: HelpCenterSearchProps) {
  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    onChange(event.target.value);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onSubmit?.(value.trim());
  }

  function handleClear() {
    onChange("");
    onClear?.();
  }

  return (
    <form
      role="search"
      onSubmit={handleSubmit}
      className="relative"
    >
      <Search
        aria-hidden="true"
        className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-slate-400"
      />

      <input
        type="search"
        value={value}
        onChange={handleChange}
        placeholder={placeholder}
        aria-label={placeholder}
        autoComplete="off"
        className="min-h-12 w-full rounded-2xl border border-slate-200 bg-white pl-12 pr-12 text-sm text-slate-950 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-violet-500 focus:ring-4 focus:ring-violet-100"
      />

      {value ? (
        <button
          type="button"
          onClick={handleClear}
          aria-label="Clear search"
          className="absolute right-2 top-1/2 inline-flex size-9 -translate-y-1/2 items-center justify-center rounded-xl text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
        >
          <X className="size-4" aria-hidden="true" />
        </button>
      ) : null}

      {loading ? (
        <span
          aria-live="polite"
          className="sr-only"
        >
          Searching help articles
        </span>
      ) : null}
    </form>
  );
}
