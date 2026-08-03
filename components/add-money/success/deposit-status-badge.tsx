import type {
  DepositLifecycleStatus,
} from "@/lib/deposits/enums";
import {
  formatDepositStatus,
} from "@/lib/deposits/formatters";

type DepositStatusBadgeProps = {
  status: DepositLifecycleStatus;
};

export default function DepositStatusBadge({
  status,
}: DepositStatusBadgeProps) {
  return (
    <span className="inline-flex rounded-full bg-amber-50 px-3 py-1.5 text-xs font-black text-amber-700 ring-1 ring-inset ring-amber-200">
      {formatDepositStatus(status)}
    </span>
  );
}
