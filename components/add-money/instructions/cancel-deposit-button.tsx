type CancelDepositButtonProps = {
  disabled?: boolean;
  onClick: () => void;
};

export default function CancelDepositButton({
  disabled = false,
  onClick,
}: CancelDepositButtonProps) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className="inline-flex min-h-11 w-full items-center justify-center rounded-2xl px-5 text-sm font-black text-violet-700 transition hover:bg-violet-50 disabled:opacity-50"
    >
      Cancel
    </button>
  );
}
