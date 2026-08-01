type ConfirmWithdrawButtonProps = {
  loading?: boolean;
  disabled?: boolean;
  onClick: () => void;
};

export default function ConfirmWithdrawButton({
  loading = false,
  disabled = false,
  onClick,
}: ConfirmWithdrawButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled || loading}
      className="min-h-14 w-full rounded-2xl bg-gradient-to-r from-violet-600 to-purple-700 px-5 text-base font-bold text-white shadow-lg shadow-violet-200 transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-50"
    >
      {loading ? "Confirming withdrawal..." : "Confirm Withdrawal"}
    </button>
  );
}
