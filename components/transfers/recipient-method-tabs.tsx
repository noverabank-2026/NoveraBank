"use client";

export type RecipientMethod = "NOVERA_USER" | "IBAN";

type RecipientMethodTabsProps = Readonly<{
  value: RecipientMethod;
  onChange: (value: RecipientMethod) => void;
}>;

export default function RecipientMethodTabs({
  value,
  onChange,
}: RecipientMethodTabsProps) {
  return (
    <div
      className="grid grid-cols-2 border-b border-slate-200"
      role="tablist"
      aria-label="Recipient method"
    >
      <button
        type="button"
        role="tab"
        aria-selected={value === "NOVERA_USER"}
        onClick={() => onChange("NOVERA_USER")}
        className={[
          "min-h-12 border-b-2 px-4 text-sm font-bold transition",
          value === "NOVERA_USER"
            ? "border-violet-600 text-violet-700"
            : "border-transparent text-slate-500 hover:text-slate-800",
        ].join(" ")}
      >
        Novera User
      </button>

      <button
        type="button"
        role="tab"
        aria-selected={value === "IBAN"}
        onClick={() => onChange("IBAN")}
        className={[
          "min-h-12 border-b-2 px-4 text-sm font-bold transition",
          value === "IBAN"
            ? "border-violet-600 text-violet-700"
            : "border-transparent text-slate-500 hover:text-slate-800",
        ].join(" ")}
      >
        By IBAN
      </button>
    </div>
  );
}
