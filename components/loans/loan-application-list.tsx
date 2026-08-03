import LoanApplicationCard from "@/components/loans/loan-application-card";
import type { LoanTabValue } from "@/components/loans/loan-tab-button";
import type { LoanApplicationView } from "@/types/loan-application";

type LoanApplicationListProps = {
  applications: LoanApplicationView[];
  activeTab?: LoanTabValue;
};

function matchesTab(
  application: LoanApplicationView,
  activeTab: LoanTabValue,
): boolean {
  switch (activeTab) {
    case "ALL":
      return true;
    case "ACTIVE":
      return false;
    case "PENDING":
      return [
        "DRAFT",
        "SUBMITTED",
        "UNDER_REVIEW",
        "MORE_INFORMATION_REQUIRED",
      ].includes(String(application.status));
    case "COMPLETED":
      return [
        "APPROVED",
        "REJECTED",
        "CANCELLED",
      ].includes(String(application.status));
  }
}

export default function LoanApplicationList({
  applications,
  activeTab = "ALL",
}: LoanApplicationListProps) {
  const visibleApplications = applications.filter((application) =>
    matchesTab(application, activeTab),
  );

  if (visibleApplications.length === 0) {
    return null;
  }

  return (
    <div className="space-y-3">
      {visibleApplications.map((application) => (
        <LoanApplicationCard
          key={application.id}
          application={application}
        />
      ))}
    </div>
  );
}
