"use client";

import { Loader2, Search, UserPlus } from "lucide-react";
import { useEffect, useState } from "react";

import RecipientSearchResult from "@/components/transfers/recipient-search-result";
import type { NoveraRecipient } from "@/lib/transfers/types";

type NoveraRecipientSearchProps = Readonly<{
  onSelect: (recipient: NoveraRecipient) => void;
}>;

export default function NoveraRecipientSearch({
  onSelect,
}: NoveraRecipientSearchProps) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<NoveraRecipient[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const normalized = query.trim();

    if (normalized.length < 3) {
      setResults([]);
      setError(null);
      return;
    }

    const controller = new AbortController();

    const timeout = window.setTimeout(async () => {
      setLoading(true);
      setError(null);

      try {
        const response = await fetch(
          `/api/banking/transfers/recipient-search?q=${encodeURIComponent(
            normalized,
          )}`,
          {
            signal: controller.signal,
            cache: "no-store",
            credentials: "same-origin",
          },
        );

        const payload = (await response.json()) as {
          success?: boolean;
          recipients?: NoveraRecipient[];
          message?: string;
        };

        if (!response.ok) {
          throw new Error(payload.message || "Recipient search failed.");
        }

        setResults(payload.recipients ?? []);
      } catch (searchError) {
        if (controller.signal.aborted) {
          return;
        }

        setError(
          searchError instanceof Error
            ? searchError.message
            : "Recipient search failed.",
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }, 350);

    return () => {
      window.clearTimeout(timeout);
      controller.abort();
    };
  }, [query]);

  return (
    <div className="space-y-3">
      <label className="relative block">
        <span className="sr-only">Search Novera user</span>
        <Search
          className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-slate-400"
          aria-hidden="true"
        />
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Email, phone number or Novera ID"
          className="min-h-14 w-full rounded-2xl border border-slate-200 bg-white pl-12 pr-12 text-sm text-slate-950 outline-none transition placeholder:text-slate-400 focus:border-violet-400 focus:ring-4 focus:ring-violet-100"
        />
        {loading ? (
          <Loader2
            className="absolute right-4 top-1/2 size-5 -translate-y-1/2 animate-spin text-violet-600"
            aria-hidden="true"
          />
        ) : null}
      </label>

      {query.trim().length < 3 ? (
        <div className="rounded-2xl border border-dashed border-violet-300 bg-violet-50/40 px-4 py-6 text-center">
          <UserPlus className="mx-auto size-6 text-violet-600" aria-hidden="true" />
          <p className="mt-2 text-sm font-bold text-violet-700">
            Search Novera user
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Enter email, phone number or Novera ID
          </p>
        </div>
      ) : null}

      {error ? (
        <p className="rounded-2xl bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
          {error}
        </p>
      ) : null}

      {results.map((recipient) => (
        <RecipientSearchResult
          key={recipient.id}
          recipient={recipient}
          onSelect={onSelect}
        />
      ))}

      {!loading && query.trim().length >= 3 && results.length === 0 && !error ? (
        <p className="rounded-2xl bg-slate-50 px-4 py-4 text-center text-sm text-slate-500">
          No eligible Novera user was found.
        </p>
      ) : null}
    </div>
  );
}
