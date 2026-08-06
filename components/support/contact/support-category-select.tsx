"use client";

import {
  BadgeHelp,
  CreditCard,
  Landmark,
  LockKeyhole,
  RefreshCw,
  ShieldCheck,
  UserRound,
  WalletCards,
} from "lucide-react";
import type {
  LucideIcon,
} from "lucide-react";

import {
  SUPPORT_CATEGORIES,
} from "@/lib/support/constants";
import type {
  SupportCategoryCode,
} from "@/lib/support/types";

export type SupportCategoryOption = {
  value: SupportCategoryCode;
  label: string;
  description: string;
};

export const SUPPORT_CATEGORY_OPTIONS: SupportCategoryOption[] = [
  {
    value: "ACCOUNTS",
    label: "Accounts",
    description: "Account access, details and account management.",
  },
  {
    value: "CARDS",
    label: "Cards",
    description: "Virtual cards, physical cards and card security.",
  },
  {
    value: "TRANSFERS",
    label: "Transfers",
    description: "Novera transfers, bank transfers and beneficiaries.",
  },
  {
    value: "LOANS",
    label: "Loans",
    description: "Loan applications, repayments and loan documents.",
  },
  {
    value: "SECURITY",
    label: "Security",
    description: "Password, suspicious activity and account protection.",
  },
  {
    value: "DEPOSITS",
    label: "Deposits",
    description: "Adding money, bank deposits and deposit confirmations.",
  },
  {
    value: "WITHDRAWALS",
    label: "Withdrawals",
    description: "Withdrawal requests, limits and withdrawal status.",
  },
  {
    value: "PROFILE",
    label: "Profile",
    description: "Personal details, contact details and address changes.",
  },
  {
    value: "KYC",
    label: "Identity verification",
    description: "KYC documents, verification and compliance review.",
  },
  {
    value: "SETTINGS",
    label: "Settings",
    description: "Notifications, preferences and application settings.",
  },
  {
    value: "OTHER",
    label: "Other",
    description: "Any request that does not match another category.",
  },
];

const categoryIcons: Record<SupportCategoryCode, LucideIcon> = {
  ACCOUNTS: Landmark,
  CARDS: CreditCard,
  TRANSFERS: RefreshCw,
  LOANS: WalletCards,
  SECURITY: LockKeyhole,
  DEPOSITS: Landmark,
  WITHDRAWALS: WalletCards,
  PROFILE: UserRound,
  KYC: ShieldCheck,
  SETTINGS: BadgeHelp,
  OTHER: BadgeHelp,
};

type SupportCategorySelectProps = {
  value: SupportCategoryCode | "";
  disabled?: boolean;
  error?: string;
  onChange: (value: SupportCategoryCode) => void;
};

function isSupportCategory(
  value: string,
): value is SupportCategoryCode {
  return (SUPPORT_CATEGORIES as readonly string[]).includes(value);
}

export default function SupportCategorySelect({
  value,
  disabled = false,
  error,
  onChange,
}: SupportCategorySelectProps) {
  const selected = SUPPORT_CATEGORY_OPTIONS.find(
    (option) => option.value === value,
  );

  const SelectedIcon = selected
    ? categoryIcons[selected.value]
    : BadgeHelp;

  return (
    <div>
      <label
        htmlFor="support-category"
        className="text-sm font-semibold text-slate-800"
      >
        Category
      </label>

      <div className="relative mt-2">
        <SelectedIcon
          aria-hidden="true"
          className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-violet-600"
        />

        <select
          id="support-category"
          value={value}
          disabled={disabled}
          aria-invalid={Boolean(error)}
          aria-describedby={
            error ? "support-category-error" : undefined
          }
          onChange={(event) => {
            if (isSupportCategory(event.target.value)) {
              onChange(event.target.value);
            }
          }}
          className={[
            "min-h-12 w-full appearance-none rounded-2xl border bg-white pl-11 pr-10 text-sm font-medium text-slate-900 outline-none transition",
            "focus:ring-4 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-500",
            error
              ? "border-rose-300 focus:border-rose-500 focus:ring-rose-100"
              : "border-slate-200 focus:border-violet-500 focus:ring-violet-100",
          ].join(" ")}
        >
          <option value="" disabled>
            Select a support category
          </option>

          {SUPPORT_CATEGORY_OPTIONS.map((option) => (
            <option
              key={option.value}
              value={option.value}
            >
              {option.label}
            </option>
          ))}
        </select>

        <span
          aria-hidden="true"
          className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-xs text-slate-400"
        >
          ▼
        </span>
      </div>

      {selected ? (
        <p className="mt-2 text-xs leading-5 text-slate-500">
          {selected.description}
        </p>
      ) : null}

      {error ? (
        <p
          id="support-category-error"
          role="alert"
          className="mt-2 text-xs font-medium text-rose-600"
        >
          {error}
        </p>
      ) : null}
    </div>
  );
}
