"use client";

import {
  LoaderCircle,
  Save,
} from "lucide-react";

type SettingsSaveButtonProps = Readonly<{
  loading?: boolean;
  disabled?: boolean;
  label?: string;
  loadingLabel?: string;
  onClick?: () => void;
  type?: "button" | "submit";
}>;

export default function SettingsSaveButton({
  loading = false,
  disabled = false,
  label = "Save Changes",
  loadingLabel = "Saving...",
  onClick,
  type = "submit",
}: SettingsSaveButtonProps) {
  const isLoading =
    Boolean(loading);

  const isDisabled =
    Boolean(disabled) ||
    isLoading;

  return (
    <button
      type={type}
      disabled={isDisabled}
      aria-busy={isLoading}
      onClick={onClick}
      className={[
        "inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl",
        "bg-gradient-to-r from-violet-600 to-indigo-600 px-5",
        "text-sm font-black text-white shadow-lg shadow-violet-200",
        "transition hover:brightness-105",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:ring-offset-2",
        "disabled:cursor-not-allowed disabled:opacity-50",
      ].join(" ")}
    >
      {isLoading ? (
        <LoaderCircle
          className="size-4 animate-spin"
          aria-hidden="true"
        />
      ) : (
        <Save
          className="size-4"
          aria-hidden="true"
        />
      )}

      <span>
        {isLoading
          ? loadingLabel
          : label}
      </span>
    </button>
  );
}