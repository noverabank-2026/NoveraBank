"use client";

import type {
  LucideIcon,
} from "lucide-react";

type CardChannelToggleProps = Readonly<{
  label: string;
  description: string;
  checked: boolean;
  disabled?: boolean;
  icon: LucideIcon;
  onChange: (checked: boolean) => void;
}>;

export default function CardChannelToggle({
  label,
  description,
  checked,
  disabled = false,
  icon: Icon,
  onChange,
}: CardChannelToggleProps) {
  return (
    <label
      className={[
        "flex min-h-20 items-center gap-4 rounded-2xl border p-4 transition",
        checked
          ? "border-violet-200 bg-violet-50/70"
          : "border-slate-200 bg-white",
        disabled
          ? "cursor-not-allowed opacity-60"
          : "cursor-pointer hover:border-violet-200",
      ].join(" ")}
    >
      <span
        className={[
          "flex size-11 shrink-0 items-center justify-center rounded-2xl",
          checked
            ? "bg-violet-600 text-white"
            : "bg-slate-100 text-slate-500",
        ].join(" ")}
      >
        <Icon
          className="size-5"
          aria-hidden="true"
        />
      </span>

      <span className="min-w-0 flex-1">
        <span className="block text-sm font-bold text-slate-950">
          {label}
        </span>

        <span className="mt-1 block text-xs leading-5 text-slate-500">
          {description}
        </span>
      </span>

      <input
        type="checkbox"
        checked={checked}
        disabled={disabled}
        onChange={(event) =>
          onChange(event.target.checked)
        }
        className="peer sr-only"
      />

      <span
        aria-hidden="true"
        className={[
          "relative h-7 w-12 shrink-0 rounded-full transition",
          checked
            ? "bg-violet-600"
            : "bg-slate-300",
        ].join(" ")}
      >
        <span
          className={[
            "absolute top-1 size-5 rounded-full bg-white shadow-sm transition",
            checked
              ? "left-6"
              : "left-1",
          ].join(" ")}
        />
      </span>
    </label>
  );
}
