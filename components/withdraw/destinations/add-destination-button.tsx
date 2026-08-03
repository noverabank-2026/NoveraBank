import { Plus } from "lucide-react";

type AddDestinationButtonProps = {
  label?: string;
  onClick: () => void;
  disabled?: boolean;
};

export default function AddDestinationButton({
  label = "Add withdrawal destination",
  onClick,
  disabled = false,
}: AddDestinationButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl border border-dashed border-violet-300 bg-violet-50 px-4 text-sm font-bold text-violet-700 transition hover:bg-violet-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
    >
      <Plus className="size-5" aria-hidden="true" />
      {label}
    </button>
  );
}
