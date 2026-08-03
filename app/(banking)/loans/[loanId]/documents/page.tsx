"use client";

import { useParams } from "next/navigation";
import {
  useEffect,
  useState,
} from "react";

import LoanDetailsHeader from "@/components/loans/details/loan-details-header";
import ErrorState from "@/components/loans/error-state";
import LoadingState from "@/components/loans/loading-state";
import type { LoanDocumentView } from "@/types/loan-document";

type DocumentsResponse = {
  success?: boolean;
  message?: string;
  documents?: LoanDocumentView[];
};

export default function LoanDocumentsDetailPage() {
  const params = useParams<{
    loanId: string;
  }>();

  const [documents, setDocuments] =
    useState<LoanDocumentView[]>([]);
  const [loading, setLoading] =
    useState(true);
  const [error, setError] =
    useState<string | null>(null);

  useEffect(() => {
    async function load(): Promise<void> {
      try {
        setLoading(true);
        setError(null);

        const response = await fetch(
          `/api/loans/${encodeURIComponent(
            params.loanId,
          )}/documents`,
          {
            credentials: "include",
            cache: "no-store",
          },
        );

        const payload =
          (await response
            .json()
            .catch(() => null)) as
            | DocumentsResponse
            | null;

        if (
          !response.ok ||
          !payload?.success
        ) {
          throw new Error(
            payload?.message ||
              "Loan documents could not be loaded.",
          );
        }

        setDocuments(
          payload.documents ?? [],
        );
      } catch (requestError) {
        setError(
          requestError instanceof Error
            ? requestError.message
            : "Loan documents could not be loaded.",
        );
      } finally {
        setLoading(false);
      }
    }

    void load();
  }, [params.loanId]);

  return (
    <>
      <LoanDetailsHeader
        title="Loan Documents"
        loanNumber={params.loanId}
        status={"ACTIVE"}
      />

      <div className="px-4 pb-8">
        {loading ? (
          <LoadingState
            showSummary={false}
          />
        ) : error ? (
          <ErrorState message={error} />
        ) : documents.length === 0 ? (
          <p className="rounded-2xl border border-slate-200 bg-white p-5 text-sm text-slate-500">
            No documents are attached to this loan.
          </p>
        ) : (
          <div className="space-y-3">
            {documents.map((document) => (
              <article
                key={document.id}
                className="rounded-[22px] border border-slate-200 bg-white p-4 shadow-sm"
              >
                <p className="font-black text-slate-950">
                  {document.fileName ||
                    document.type}
                </p>
                <p className="mt-1 break-all text-xs text-slate-500">
                  {document.storagePath}
                </p>
                <p className="mt-2 text-xs font-bold text-violet-700">
                  {document.status}
                </p>
              </article>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
