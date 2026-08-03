"use client";

import { useSearchParams } from "next/navigation";
import { useState } from "react";

import LoanApplicationHeader from "@/components/loans/apply/loan-application-header";
import ErrorState from "@/components/loans/error-state";
import SubmitButton from "@/components/loans/forms/submit-button";
import LoadingState from "@/components/loans/loading-state";
import { useLoanDocuments } from "@/hooks/loans/use-loan-documents";

export default function LoanApplicationDocumentsPage() {
  const searchParams =
    useSearchParams();

  const applicationId =
    searchParams.get("applicationId");

  const {
    documents,
    loading,
    uploading,
    error,
    addDocument,
    refresh,
  } = useLoanDocuments(
    applicationId,
    Boolean(applicationId),
  );

  const [type, setType] =
    useState("PROOF_OF_INCOME");
  const [storagePath, setStoragePath] =
    useState("");

  async function handleAdd(): Promise<void> {
    if (!applicationId || !storagePath.trim()) {
      return;
    }

    await addDocument({
      applicationId,
      type,
      storagePath: storagePath.trim(),
      fileName: null,
      mimeType: null,
    });

    setStoragePath("");
  }

  return (
    <>
      <LoanApplicationHeader
        title="Application Documents"
        subtitle="Add the documents required for your loan application."
      />

      <div className="space-y-5 px-4 pb-8">
        {!applicationId ? (
          <ErrorState
            title="Application not selected"
            message="Open this page from a loan application so the application ID is available."
          />
        ) : loading ? (
          <LoadingState
            cardCount={2}
            showSummary={false}
          />
        ) : (
          <>
            <section className="rounded-[24px] border border-slate-200 bg-white p-5 shadow-sm">
              <h2 className="text-base font-black text-slate-950">
                Add Document
              </h2>

              <div className="mt-4 space-y-4">
                <label className="block">
                  <span className="text-sm font-bold text-slate-900">
                    Document type
                  </span>

                  <select
                    value={type}
                    onChange={(event) =>
                      setType(
                        event.target.value,
                      )
                    }
                    className="mt-2 min-h-12 w-full rounded-2xl border border-slate-200 bg-white px-4"
                  >
                    <option value="PROOF_OF_INCOME">
                      Proof of Income
                    </option>
                    <option value="BANK_STATEMENT">
                      Bank Statement
                    </option>
                    <option value="EMPLOYMENT_CONTRACT">
                      Employment Contract
                    </option>
                    <option value="OTHER">
                      Other
                    </option>
                  </select>
                </label>

                <label className="block">
                  <span className="text-sm font-bold text-slate-900">
                    Private storage path
                  </span>

                  <input
                    value={storagePath}
                    onChange={(event) =>
                      setStoragePath(
                        event.target.value,
                      )
                    }
                    placeholder="loans/customer/application/document.pdf"
                    className="mt-2 min-h-12 w-full rounded-2xl border border-slate-200 px-4"
                  />
                </label>

                <SubmitButton
                  type="button"
                  label="Add Document"
                  loading={uploading}
                  disabled={!storagePath.trim()}
                  onClick={() => {
                    void handleAdd();
                  }}
                />
              </div>
            </section>

            {error ? (
              <ErrorState
                message={error}
                onRetry={() => {
                  void refresh();
                }}
              />
            ) : null}

            <section className="rounded-[24px] border border-slate-200 bg-white p-5 shadow-sm">
              <h2 className="text-base font-black text-slate-950">
                Uploaded Documents
              </h2>

              <div className="mt-4 space-y-3">
                {documents.length === 0 ? (
                  <p className="rounded-2xl bg-slate-50 p-4 text-sm text-slate-500">
                    No documents have been added.
                  </p>
                ) : (
                  documents.map(
                    (document) => (
                      <article
                        key={document.id}
                        className="rounded-2xl border border-slate-200 p-4"
                      >
                        <p className="font-black text-slate-950">
                          {document.type}
                        </p>
                        <p className="mt-1 break-all text-xs text-slate-500">
                          {document.storagePath}
                        </p>
                        <p className="mt-2 text-xs font-bold text-violet-700">
                          {document.status}
                        </p>
                      </article>
                    ),
                  )
                )}
              </div>
            </section>
          </>
        )}
      </div>
    </>
  );
}
