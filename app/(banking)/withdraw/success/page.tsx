import SuccessCard from "@/components/withdraw/success-card";

type SuccessPageProps = {
  searchParams: Promise<{
    reference?: string;
  }>;
};

export default async function WithdrawSuccessPage({
  searchParams,
}: SuccessPageProps) {
  const params = await searchParams;
  const reference = params.reference?.trim() || "Pending";

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-5 py-10">
      <div className="w-full max-w-[430px]">
        <SuccessCard reference={reference} />
      </div>
    </main>
  );
}
