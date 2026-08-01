import AccountsSkeleton from "@/components/accounts/accounts-skeleton";

export default function AccountsLoading() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading accounts"
    >
      <AccountsSkeleton />
    </div>
  );
}
