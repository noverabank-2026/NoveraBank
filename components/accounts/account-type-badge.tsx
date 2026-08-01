import type { AccountKind } from "@/lib/accounts/types";

type AccountTypeBadgeProps = Readonly<{ kind: AccountKind }>;

const STYLES: Record<AccountKind, { label: string; className: string }> = {
  PRIMARY: { label: "Primary", className: "bg-violet-50 text-violet-700" },
  SAVINGS: { label: "Savings", className: "bg-emerald-50 text-emerald-700" },
  BUSINESS: { label: "Business", className: "bg-blue-50 text-blue-700" },
  SALARY: { label: "Salary", className: "bg-amber-50 text-amber-700" },
  OTHER: { label: "Account", className: "bg-slate-100 text-slate-700" },
};

export default function AccountTypeBadge({ kind }: AccountTypeBadgeProps) {
  const style = STYLES[kind];
  return (
    <span className={`inline-flex items-center rounded-lg px-2 py-1 text-[10px] font-bold ${style.className}`}>
      {style.label}
    </span>
  );
}
