import SettingsAuditCard from "@/components/admin/payment-settings/settings-audit-card";
import type {
  PaymentSettingsAuditItem,
} from "@/components/admin/payment-settings/settings-audit-card";

type SettingsAuditListProps = {
  items: PaymentSettingsAuditItem[];
  loading?: boolean;
};

export default function SettingsAuditList({
  items,
  loading = false,
}: SettingsAuditListProps) {
  if (loading) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 3 }).map(
          (_, index) => (
            <div
              key={index}
              className="h-32 animate-pulse rounded-[22px] bg-slate-100"
            />
          ),
        )}
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="rounded-[22px] border border-dashed border-slate-300 bg-slate-50 p-6 text-center">
        <p className="text-sm font-black text-slate-800">
          No configuration changes yet
        </p>

        <p className="mt-2 text-xs leading-5 text-slate-500">
          Payment setting updates will appear here after they are saved.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {items.map((item) => (
        <SettingsAuditCard
          key={item.id}
          item={item}
        />
      ))}
    </div>
  );
}
