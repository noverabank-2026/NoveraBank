import {
  Check,
  Copy,
  Hash,
} from "lucide-react";

type ApplicationReferenceProps = {
  reference: string;
  copied?: boolean;
  onCopy?: () => void;
};

export default function ApplicationReference({
  reference,
  copied = false,
  onCopy,
}: ApplicationReferenceProps) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
      <div className="flex items-center gap-2 text-slate-500">
        <Hash
          className="size-4"
          aria-hidden="true"
        />

        <p className="text-xs font-semibold">
          Application reference
        </p>
      </div>

      <div className="mt-2 flex items-center gap-3">
        <p className="min-w-0 flex-1 break-all text-base font-black tracking-wide text-slate-950">
          {reference}
        </p>

        {onCopy ? (
          <button
            type="button"
            onClick={onCopy}
            aria-label="Copy application reference"
            className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500"
          >
            {copied ? (
              <Check
                className="size-4 text-emerald-600"
                aria-hidden="true"
              />
            ) : (
              <Copy
                className="size-4"
                aria-hidden="true"
              />
            )}
          </button>
        ) : null}
      </div>
    </div>
  );
}
