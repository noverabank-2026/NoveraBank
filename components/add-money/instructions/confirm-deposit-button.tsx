import {
  LoaderCircle,
} from "lucide-react";

type ConfirmDepositButtonProps = {
  disabled?: boolean;
  loading?: boolean;
  onClick: () => void;
};

export default function ConfirmDepositButton({
  disabled = false,
  loading = false,
  onClick,
}: ConfirmDepositButtonProps) {
  return (
    <button
      type="button"
      disabled={disabled || loading}
      onClick={onClick}
      className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-violet-600 to-indigo-600 px-5 text-sm font-black text-white disabled:cursor-not-allowed disabled:opacity-50"
    >
      {loading ? (
        <LoaderCircle
          className="size-4 animate-spin"
          aria-hidden="true"
        />
      ) : null}

      {loading
        ? "Confirming..."
        : "Confirm Deposit"}
    </button>
  );
}
