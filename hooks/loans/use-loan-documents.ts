"use client";

import { useCallback, useEffect, useState } from "react";

import type {
  LoanDocumentUploadInput,
  LoanDocumentsResponse,
  LoanDocumentView,
} from "@/types/loan-document";

type ResponsePayload = LoanDocumentsResponse & {
  document?: LoanDocumentView;
};

export function useLoanDocuments(
  applicationId?: string | null,
  enabled = true,
) {
  const [documents, setDocuments] = useState<LoanDocumentView[]>([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (): Promise<void> => {
    if (!enabled || !applicationId) {
      setDocuments([]);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const response = await fetch(
        `/api/loans/documents?applicationId=${encodeURIComponent(
          applicationId,
        )}`,
        {
          method: "GET",
          credentials: "include",
          cache: "no-store",
          headers: { Accept: "application/json" },
        },
      );

      const payload = (await response.json().catch(() => null)) as
        | ResponsePayload
        | null;

      if (!response.ok || !payload?.success) {
        throw new Error(
          payload?.message || "Loan documents could not be loaded.",
        );
      }

      setDocuments(payload.documents ?? []);
    } catch (requestError) {
      setDocuments([]);
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Loan documents could not be loaded.",
      );
    } finally {
      setLoading(false);
    }
  }, [applicationId, enabled]);

  const addDocument = useCallback(
    async (
      input: LoanDocumentUploadInput,
    ): Promise<LoanDocumentView | null> => {
      try {
        setUploading(true);
        setError(null);

        const response = await fetch("/api/loans/documents", {
          method: "POST",
          credentials: "include",
          headers: {
            Accept: "application/json",
            "Content-Type": "application/json",
          },
          body: JSON.stringify(input),
        });

        const payload = (await response.json().catch(() => null)) as
          | ResponsePayload
          | null;

        if (!response.ok || !payload?.success) {
          throw new Error(
            payload?.message || "The loan document could not be added.",
          );
        }

        const document = payload.document ?? null;

        if (document) {
          setDocuments((current) => [
            document,
            ...current.filter((item) => item.id !== document.id),
          ]);
        }

        return document;
      } catch (requestError) {
        setError(
          requestError instanceof Error
            ? requestError.message
            : "The loan document could not be added.",
        );
        return null;
      } finally {
        setUploading(false);
      }
    },
    [],
  );

  useEffect(() => {
    void load();
  }, [load]);

  return {
    documents,
    loading,
    uploading,
    error,
    refresh: load,
    addDocument,
    clearError: () => setError(null),
  };
}
