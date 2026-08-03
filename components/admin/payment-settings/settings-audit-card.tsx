import {
  Clock3,
  UserRound,
} from "lucide-react";

export type PaymentSettingsAuditItem = {
  id: string;
  methodLabel: string;
  administratorName: string;
  reason: string | null;
  createdAt: string;
  ipAddress: string | null;
  changedFields: string[];
};

type SettingsAuditCardProps = {
  item: PaymentSettingsAuditItem;
};

function formatDate(
  value: string,
): string {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Date unavailable";
  }

  return new Intl.DateTimeFormat(
    "en-US",
    {
      dateStyle: "medium",
      timeStyle: "short",
    },
  ).format(date);
}

export default function SettingsAuditCard({
  item,
}: SettingsAuditCardProps) {
  return (
    <article className="rounded-[22px] border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-sm font-black text-slate-950">
            {item.methodLabel}
          </h3>

          <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-slate-500">
            <span className="inline-flex items-center gap-1.5">
              <UserRound
                className="size-3.5"
                aria-hidden="true"
              />
              {item.administratorName}
            </span>

            <span className="inline-flex items-center gap-1.5">
              <Clock3
                className="size-3.5"
                aria-hidden="true"
              />
              {formatDate(
                item.createdAt,
              )}
            </span>
          </div>
        </div>

        <span className="rounded-full bg-violet-50 px-2.5 py-1 text-[10px] font-black text-violet-700">
          {item.changedFields.length} change
          {item.changedFields.length === 1
            ? ""
            : "s"}
        </span>
      </div>

      {item.changedFields.length > 0 ? (
        <div className="mt-4 flex flex-wrap gap-2">
          {item.changedFields.map(
            (field) => (
              <span
                key={field}
                className="rounded-lg bg-slate-100 px-2 py-1 text-[10px] font-bold text-slate-600"
              >
                {field}
              </span>
            ),
          )}
        </div>
      ) : null}

      {item.reason ? (
        <p className="mt-4 text-sm leading-6 text-slate-600">
          {item.reason}
        </p>
      ) : null}

      {item.ipAddress ? (
        <p className="mt-3 text-xs text-slate-400">
          IP: {item.ipAddress}
        </p>
      ) : null}
    </article>
  );
}
