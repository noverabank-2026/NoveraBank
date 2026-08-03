import {
  CircleAlert,
  RefreshCw,
} from "lucide-react";

type AddMoneyErrorStateProps = {
  title?: string;
  message: string;
  onRetry?: () => void;
};

export default function AddMoneyErrorState({
  title = "Unable to continue",
  message,
  onRetry,
}: AddMoneyErrorStateProps) {
  return (
    <section className="rounded-[22px] border border-red-200 bg-red-50 p-5">
      <CircleAlert
        className="size-6 text-red-600"
        aria-hidden="true"
      />

      <h2 className="mt-3 text-base font-black text-red-950">
        {title}
      </h2>

      <p className="mt-2 text-sm leading-6 text-red-700">
        {message}
      </p>

      {onRetry ? (
        <button
          type="button"
          onClick={onRetry}
          className="mt-4 inline-flex min-h-10 items-center gap-2 rounded-xl bg-white px-4 text-sm font-black text-red-700"
        >
          <RefreshCw
            className="size-4"
            aria-hidden="true"
          />
          Try Again
        </button>
      ) : null}
    </section>
  );
}
