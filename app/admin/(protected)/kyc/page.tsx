import type { Metadata } from "next";

import AdminPageHeader from "@/components/admin/admin-page-header";
import KycList from "@/components/admin/kyc/kyc-list";
import {
  listAdminKycCases,
} from "@/lib/admin/kyc/service";
import {
  adminKycListQuerySchema,
} from "@/lib/admin/kyc/validation";

export const metadata: Metadata = {
  title: "KYC Reviews",
  description:
    "Review and manage customer identity verification requests.",
};

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

type AdminKycPageProps = Readonly<{
  searchParams: Promise<{
    search?: string | string[];
    status?: string | string[];
    page?: string | string[];
    pageSize?: string | string[];
  }>;
}>;

function getSingleSearchParam(
  value: string | string[] | undefined,
): string | undefined {
  if (Array.isArray(value)) {
    return value[0];
  }

  return value;
}

export default async function AdminKycPage({
  searchParams,
}: AdminKycPageProps) {
  const resolvedSearchParams = await searchParams;

  const rawSearch =
    getSingleSearchParam(
      resolvedSearchParams.search,
    ) ?? "";

  const rawStatus =
    getSingleSearchParam(
      resolvedSearchParams.status,
    ) ?? "";

  const parsedQuery =
    adminKycListQuerySchema.safeParse({
      search: rawSearch || undefined,
      status: rawStatus || undefined,
      page:
        getSingleSearchParam(
          resolvedSearchParams.page,
        ) ?? undefined,
      pageSize:
        getSingleSearchParam(
          resolvedSearchParams.pageSize,
        ) ?? undefined,
    });

  const query = parsedQuery.success
    ? parsedQuery.data
    : {
        search: undefined,
        status: undefined,
        page: 1,
        pageSize: 20,
      };

  const result = await listAdminKycCases(
    query,
  );

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="KYC Reviews"
        description="Review customer identity verification requests, inspect submitted documents and make secure compliance decisions."
      />

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-slate-500">
            Total results
          </p>
          <p className="mt-2 text-3xl font-bold tracking-tight text-slate-950">
            {result.pagination.totalItems}
          </p>
        </div>

        <div className="rounded-3xl border border-amber-200 bg-amber-50 p-5">
          <p className="text-sm font-medium text-amber-700">
            Pending on this page
          </p>
          <p className="mt-2 text-3xl font-bold tracking-tight text-amber-950">
            {
              result.cases.filter(
                (item) =>
                  item.status ===
                  "PENDING_REVIEW",
              ).length
            }
          </p>
        </div>

        <div className="rounded-3xl border border-violet-200 bg-violet-50 p-5">
          <p className="text-sm font-medium text-violet-700">
            Manual review
          </p>
          <p className="mt-2 text-3xl font-bold tracking-tight text-violet-950">
            {
              result.cases.filter(
                (item) =>
                  item.status ===
                  "MANUAL_REVIEW",
              ).length
            }
          </p>
        </div>

        <div className="rounded-3xl border border-emerald-200 bg-emerald-50 p-5">
          <p className="text-sm font-medium text-emerald-700">
            Verified on this page
          </p>
          <p className="mt-2 text-3xl font-bold tracking-tight text-emerald-950">
            {
              result.cases.filter(
                (item) =>
                  item.status === "VERIFIED",
              ).length
            }
          </p>
        </div>
      </section>

      <KycList
        cases={result.cases}
        pagination={result.pagination}
        initialSearch={rawSearch}
        initialStatus={rawStatus}
      />
    </div>
  );
}
