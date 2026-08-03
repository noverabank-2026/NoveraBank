import { AlertTriangle, RotateCcw } from "lucide-react";

type DestinationErrorProps = {
  message: string;
  onRetry?: () => void;
};

export default function DestinationError({
  message,
  onRetry,
}: DestinationErrorProps) {
  return (
    <div className="rounded-2xl border border-red-200 bg-red-50 p-4">
      <div className="flex items-start gap-3">
        <AlertTriangle
          className="mt-0.5 size-5 shrink-0 text-red-600"
          aria-hidden="true"
        />

        <div className="min-w-0 flex-1">
          <p
            role="alert"
            className="text-sm font-semibold text-red-800"
          >
            {message}
          </p>

          {onRetry ? (
            <button
              type="button"
              onClick={onRetry}
              className="mt-3 inline-flex min-h-10 items-center gap-2 rounded-xl bg-red-600 px-4 text-sm font-bold text-white transition hover:bg-red-700"
            >
              <RotateCcw className="size-4" aria-hidden="true" />
              Try again
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
}
