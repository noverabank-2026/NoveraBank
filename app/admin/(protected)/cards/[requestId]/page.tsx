import type { Metadata } from "next";
import { notFound } from "next/navigation";

import AdminCardRequestDetailsPage from "@/components/admin/cards/admin-card-request-details-page";
import {
  AdminCardRequestError,
  getAdminCardRequest,
} from "@/lib/admin/cards/service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

type AdminCardRequestPageProps = {
  params: Promise<{
    requestId: string;
  }>;
};

function normalizeRequestId(
  value: string | undefined,
): string | null {
  if (!value) {
    return null;
  }

  const requestId = value.trim();

  if (
    requestId.length < 5 ||
    requestId.length > 191
  ) {
    return null;
  }

  return requestId;
}

export async function generateMetadata({
  params,
}: AdminCardRequestPageProps): Promise<Metadata> {
  const { requestId: rawRequestId } =
    await params;

  const requestId =
    normalizeRequestId(rawRequestId);

  if (!requestId) {
    return {
      title:
        "Invalid Card Request | Novera Admin",
      description:
        "The physical card request identifier is invalid.",
      robots: {
        index: false,
        follow: false,
      },
    };
  }

  return {
    title:
      "Physical Card Request | Novera Admin",
    description:
      "Review the customer, production, delivery and administrative information for this physical card request.",
    robots: {
      index: false,
      follow: false,
    },
  };
}

export default async function AdminCardRequestPage({
  params,
}: AdminCardRequestPageProps) {
  const { requestId: rawRequestId } =
    await params;

  const requestId =
    normalizeRequestId(rawRequestId);

  if (!requestId) {
    notFound();
  }

  let cardRequest;

  try {
    cardRequest =
      await getAdminCardRequest(
        requestId,
      );
  } catch (error: unknown) {
    if (
      error instanceof
        AdminCardRequestError &&
      error.statusCode === 404
    ) {
      notFound();
    }

    throw error;
  }

  return (
    <main className="min-h-full w-full">
      <AdminCardRequestDetailsPage
        initialRequest={cardRequest}
      />
    </main>
  );
}