"use client";

import Link from "next/link";
import { Check } from "lucide-react";

type TermsCheckboxProps = {
  checked: boolean;
  onChange: (checked: boolean) => void;
};

export default function TermsCheckbox({
  checked,
  onChange,
}: TermsCheckboxProps) {
  return (
    <div className="flex items-start gap-3">
      <button
        type="button"
        role="checkbox"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={[
          "mt-0.5 inline-flex size-7 shrink-0 items-center justify-center rounded-lg border transition",
          checked
            ? "border-violet-600 bg-violet-600 text-white"
            : "border-slate-300 bg-white",
        ].join(" ")}
      >
        {checked ? <Check className="size-5" /> : null}
      </button>

      <p className="text-sm leading-6 text-slate-600">
        I confirm that I want to withdraw money from my account
        and agree to the{" "}
        <Link
          href="/terms"
          className="font-semibold text-violet-600 hover:underline"
        >
          terms and conditions
        </Link>
        .
      </p>
    </div>
  );
}
