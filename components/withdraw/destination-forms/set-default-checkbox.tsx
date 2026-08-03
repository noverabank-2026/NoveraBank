"use client";

type SetDefaultCheckboxProps = {
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
};

export default function SetDefaultCheckbox({
  checked,
  onChange,
  disabled = false,
}: SetDefaultCheckboxProps) {
  return (
    <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-slate-200 bg-white p-4">
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        disabled={disabled}
        className="mt-0.5 size-5 rounded border-slate-300 text-violet-600 focus:ring-violet-500"
      />
      <span>
        <span className="block text-sm font-bold text-slate-900">
          Set as default
        </span>
        <span className="mt-1 block text-xs leading-5 text-slate-500">
          Use this destination automatically for future withdrawals.
        </span>
      </span>
    </label>
  );
}
