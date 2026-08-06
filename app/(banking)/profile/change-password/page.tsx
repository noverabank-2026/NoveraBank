"use client";

import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  LoaderCircle,
  LockKeyhole,
} from "lucide-react";
import {
  useState,
} from "react";

import useChangePassword from "@/hooks/profile/use-change-password";

type PasswordFieldProps = {
  id: string;
  label: string;
  value: string;
  visible: boolean;
  autoComplete: string;
  onChange: (value: string) => void;
  onToggle: () => void;
};

function PasswordField({
  id,
  label,
  value,
  visible,
  autoComplete,
  onChange,
  onToggle,
}: PasswordFieldProps) {
  return (
    <div>
      <label
        htmlFor={id}
        className="text-sm font-semibold text-slate-800"
      >
        {label}
      </label>

      <div className="relative mt-2">
        <LockKeyhole className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
        <input
          id={id}
          type={visible ? "text" : "password"}
          value={value}
          onChange={(event) =>
            onChange(event.target.value)
          }
          autoComplete={autoComplete}
          required
          className="h-12 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-12 text-sm outline-none transition focus:border-violet-500 focus:ring-4 focus:ring-violet-100"
        />
        <button
          type="button"
          onClick={onToggle}
          aria-label={visible ? "Hide password" : "Show password"}
          className="absolute right-2 top-1/2 inline-flex size-9 -translate-y-1/2 items-center justify-center rounded-lg text-slate-500 transition hover:bg-slate-100"
        >
          {visible ? (
            <EyeOff className="size-4" />
          ) : (
            <Eye className="size-4" />
          )}
        </button>
      </div>
    </div>
  );
}

export default function ChangePasswordPage() {
  const [currentPassword, setCurrentPassword] =
    useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] =
    useState("");

  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const {
    changePassword,
    submitting,
    success,
    error,
    result,
    reset,
  } = useChangePassword({
    onSuccess: () => {
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    },
  });

  async function handleSubmit(
    event: React.FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();
    reset();

    await changePassword({
      currentPassword,
      newPassword,
      confirmPassword,
    });
  }

  return (
    <main className="min-h-screen bg-slate-50 px-4 pb-28 pt-5 sm:px-6">
      <div className="mx-auto w-full max-w-2xl">
        <header className="mb-6 flex items-center gap-3">
          <Link
            href="/profile"
            aria-label="Back to profile"
            className="inline-flex size-11 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 shadow-sm transition hover:bg-slate-50"
          >
            <ArrowLeft className="size-5" />
          </Link>

          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-violet-600">
              Security
            </p>
            <h1 className="text-2xl font-bold tracking-tight text-slate-950">
              Change password
            </h1>
          </div>
        </header>

        <section className="rounded-[24px] border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
          <div className="mb-6 rounded-2xl border border-violet-100 bg-violet-50 p-4">
            <p className="text-sm font-semibold text-violet-950">
              Password requirements
            </p>
            <p className="mt-1 text-xs leading-5 text-violet-800">
              Use at least 12 characters with uppercase, lowercase,
              number and special character.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <PasswordField
              id="currentPassword"
              label="Current password"
              value={currentPassword}
              visible={showCurrent}
              autoComplete="current-password"
              onChange={setCurrentPassword}
              onToggle={() =>
                setShowCurrent((value) => !value)
              }
            />

            <PasswordField
              id="newPassword"
              label="New password"
              value={newPassword}
              visible={showNew}
              autoComplete="new-password"
              onChange={setNewPassword}
              onToggle={() =>
                setShowNew((value) => !value)
              }
            />

            <PasswordField
              id="confirmPassword"
              label="Confirm new password"
              value={confirmPassword}
              visible={showConfirm}
              autoComplete="new-password"
              onChange={setConfirmPassword}
              onToggle={() =>
                setShowConfirm((value) => !value)
              }
            />

            {error ? (
              <div className="flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
                <AlertCircle className="mt-0.5 size-4 shrink-0" />
                {error}
              </div>
            ) : null}

            {success && result ? (
              <div className="flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">
                <CheckCircle2 className="mt-0.5 size-4 shrink-0" />
                <div>
                  <p className="font-semibold">
                    {result.message}
                  </p>
                  <p className="mt-1">
                    {result.sessionsRevoked} other active session
                    {result.sessionsRevoked === 1 ? "" : "s"} revoked.
                  </p>
                </div>
              </div>
            ) : null}

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-violet-600 px-5 text-sm font-bold text-white transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {submitting ? (
                <>
                  <LoaderCircle className="size-4 animate-spin" />
                  Changing password...
                </>
              ) : (
                "Change password"
              )}
            </button>
          </form>
        </section>
      </div>
    </main>
  );
}
