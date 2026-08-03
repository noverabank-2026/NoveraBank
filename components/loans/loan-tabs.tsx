"use client";

import LoanTabButton, {
  type LoanTabValue,
} from "@/components/loans/loan-tab-button";

type LoanTabsProps = {
  value: LoanTabValue;
  counts?: Partial<
    Record<LoanTabValue, number>
  >;
  onChange: (value: LoanTabValue) => void;
};

const TABS: readonly {
  value: LoanTabValue;
  label: string;
}[] = [
  {
    value: "ALL",
    label: "All Loans",
  },
  {
    value: "ACTIVE",
    label: "Active",
  },
  {
    value: "PENDING",
    label: "Pending",
  },
  {
    value: "COMPLETED",
    label: "Completed",
  },
];

export default function LoanTabs({
  value,
  counts,
  onChange,
}: LoanTabsProps) {
  return (
    <div
      role="tablist"
      aria-label="Filter loans"
      className="overflow-x-auto pb-1"
    >
      <div className="flex min-w-max gap-2">
        {TABS.map((tab) => (
          <LoanTabButton
            key={tab.value}
            value={tab.value}
            label={tab.label}
            selected={value === tab.value}
            count={counts?.[tab.value]}
            onSelect={onChange}
          />
        ))}
      </div>
    </div>
  );
}
