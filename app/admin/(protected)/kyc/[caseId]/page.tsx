import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowLeft,
} from "lucide-react";
import {
  notFound,
} from "next/navigation";

import KycCaseDetails from "@/components/admin/kyc/kyc-case-details";
import {
  getAdminKycCaseDetails,
} from "@/lib/admin/kyc/service";
import {
  AdminKycError,
} from "@/lib/admin/kyc/types";
import {
  adminKycCaseIdSchema,
} from "@/lib/admin/kyc/validation";

export const metadata: Metadata = {
  title: "KYC Case Review",
  description:
    "Inspect and process a customer identity verification case.",
};

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

type AdminKycCasePageProps = Readonly<{
  params: Promise<{
    caseId: string;
  }>;
}>;

export default async function AdminKycCasePage({
  params,
}: AdminKycCasePageProps) {
  const resolvedParams = await params;

  const parsedCaseId =
    adminKycCaseIdSchema.safeParse(
      resolvedParams.caseId,
    );

  if (!parsedCaseId.success) {
    notFound();
  }

  try {
    const kycCase =
      await getAdminKycCaseDetails(
        parsedCaseId.data,
      );

    return (
      <div className="space-y-6">
        <div>
          <Link
            href="/admin/kyc"
            className="inline-flex min-h-11 items-center gap-2 rounded-xl px-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-100 hover:text-slate-950 focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500"
          >
            <ArrowLeft
              className="size-4"
              aria-hidden="true"
            />
            Back to KYC reviews
          </Link>
        </div>

        <KycCaseDetails
          kycCase={kycCase}
        />
      </div>
    );
  } catch (error) {
    if (
      error instanceof AdminKycError &&
      error.code === "KYC_CASE_NOT_FOUND"
    ) {
      notFound();
    }

    throw error;
  }
}
