import DashboardSkeleton from "@/components/dashboard/dashboard-skeleton";

/**
 * Route-level loading state for the customer dashboard.
 *
 * The existing banking layout remains visible while the dashboard content
 * loads, preventing duplicate headers or navigation elements.
 */
export default function DashboardLoading() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading dashboard"
    >
      <DashboardSkeleton />
    </div>
  );
}
