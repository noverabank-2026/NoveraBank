"use client";

type EnableMethodSwitchProps = Readonly<{
  enabled: boolean;
  onChange: (enabled: boolean) => void;
  label?: string;
  disabled?: boolean;
}>;

export default function EnableMethodSwitch({
  enabled,
  onChange,
  label = "Enable payment method",
  disabled = false,
}: EnableMethodSwitchProps) {
  const isDisabled =
    Boolean(disabled);

  function handleToggle(): void {
    if (isDisabled) {
      return;
    }

    onChange(!enabled);
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      <span
        id="payment-method-switch-label"
        className="text-sm font-black text-slate-800"
      >
        {label}
      </span>

      <button
        type="button"
        role="switch"
        aria-labelledby="payment-method-switch-label"
        aria-checked={Boolean(enabled)}
        disabled={isDisabled}
        onClick={handleToggle}
        className={[
          "relative inline-flex h-7 w-12 shrink-0 rounded-full transition-colors duration-200",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:ring-offset-2",
          "disabled:cursor-not-allowed disabled:opacity-50",
          enabled
            ? "bg-violet-600"
            : "bg-slate-300",
        ].join(" ")}
      >
        <span
          aria-hidden="true"
          className={[
            "pointer-events-none absolute top-1 size-5 rounded-full bg-white shadow-sm",
            "transition-transform duration-200",
            enabled
              ? "translate-x-6"
              : "translate-x-1",
          ].join(" ")}
        />
      </button>

      <span
        className={[
          "rounded-full px-2.5 py-1 text-[11px] font-black",
          enabled
            ? "bg-emerald-50 text-emerald-700"
            : "bg-slate-100 text-slate-500",
        ].join(" ")}
      >
        {enabled
          ? "Enabled"
          : "Disabled"}
      </span>
    </div>
  );
}