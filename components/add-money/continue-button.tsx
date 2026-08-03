import {
  ArrowRight,
  LoaderCircle,
} from "lucide-react";

type ContinueButtonProps = {
  disabled?: boolean;
  loading?: boolean;
  onClick: () => void;
};

export default function ContinueButton({
  disabled = false,
  loading = false,
  onClick,
}: ContinueButtonProps) {
  return (
    <button
      type="button"
      disabled={disabled || loading}
      onClick={onClick}
      className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-violet-600 to-indigo-600 px-5 text-sm font-black text-white shadow-lg shadow-violet-200 transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-50"
    >
      {loading ? (
        <LoaderCircle
          className="size-4 animate-spin"
          aria-hidden="true"
        />
      ) : (
        <ArrowRight
          className="size-4"
          aria-hidden="true"
        />
      )}

      {loading
        ? "Creating Deposit..."
        : "Continue"}
    </button>
  );
}
