"use client";

import {
  LogOut,
} from "lucide-react";
import {
  useState,
} from "react";

type LogoutCardProps = {
  logoutEndpoint?: string;
  redirectTo?: string;
};

export default function LogoutCard({
  logoutEndpoint = "/api/logout",
  redirectTo = "/login",
}: LogoutCardProps) {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleLogout() {
    setSubmitting(true);
    setError(null);

    try {
      const response = await fetch(logoutEndpoint, {
        method: "POST",
        headers: {
          Accept: "application/json",
        },
        credentials: "include",
        cache: "no-store",
      });

      if (!response.ok) {
        const payload = (await response.json().catch(() => null)) as
          | { message?: string }
          | null;

        throw new Error(
          payload?.message ?? "The session could not be closed.",
        );
      }

      window.location.assign(redirectTo);
    } catch (caughtError) {
      setError(
        caughtError instanceof Error
          ? caughtError.message
          : "The session could not be closed.",
      );
      setSubmitting(false);
    }
  }

  return (
    <section className="rounded-[24px] border border-rose-200 bg-rose-50/50 p-5 shadow-sm sm:p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-bold text-slate-950">
            Sign out
          </h2>
          <p className="mt-1 text-sm leading-6 text-slate-600">
            Close your current Novera Bank session securely.
          </p>
        </div>

        <button
          type="button"
          disabled={submitting}
          onClick={() => void handleLogout()}
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-rose-600 px-5 text-sm font-bold text-white transition hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <LogOut className="size-4" aria-hidden="true" />
          {submitting ? "Signing out..." : "Sign out"}
        </button>
      </div>

      {error ? (
        <p
          role="alert"
          className="mt-4 rounded-xl border border-rose-200 bg-white px-4 py-3 text-sm font-medium text-rose-700"
        >
          {error}
        </p>
      ) : null}
    </section>
  );
}
