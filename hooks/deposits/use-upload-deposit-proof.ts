"use client";

import {
  useCallback,
  useState,
} from "react";

import type {
  DepositProof,
  UploadDepositProofRequest,
  UploadDepositProofResponse,
} from "@/types/deposit-proof";

type UseUploadDepositProofResult = {
  proof: DepositProof | null;
  loading: boolean;
  error: string | null;
  fieldErrors: Record<
    string,
    string[] | undefined
  >;
  uploadProof: (
    depositId: string,
    input: UploadDepositProofRequest,
  ) => Promise<DepositProof | null>;
  reset: () => void;
};

export function useUploadDepositProof(): UseUploadDepositProofResult {
  const [proof, setProof] =
    useState<DepositProof | null>(null);

  const [loading, setLoading] =
    useState(false);

  const [error, setError] =
    useState<string | null>(null);

  const [fieldErrors, setFieldErrors] =
    useState<
      Record<
        string,
        string[] | undefined
      >
    >({});

  const reset = useCallback(() => {
    setProof(null);
    setError(null);
    setFieldErrors({});
    setLoading(false);
  }, []);

  const uploadProof = useCallback(
    async (
      depositId: string,
      input: UploadDepositProofRequest,
    ): Promise<DepositProof | null> => {
      const normalizedDepositId =
        depositId.trim();

      if (!normalizedDepositId) {
        setError(
          "The deposit ID is required.",
        );
        return null;
      }

      try {
        setLoading(true);
        setError(null);
        setFieldErrors({});

        const response = await fetch(
          `/api/deposits/${encodeURIComponent(
            normalizedDepositId,
          )}/proof`,
          {
            method: "POST",
            credentials: "include",
            headers: {
              "Content-Type":
                "application/json",
              Accept: "application/json",
            },
            body: JSON.stringify(input),
          },
        );

        const payload =
          (await response
            .json()
            .catch(() => null)) as
            | UploadDepositProofResponse
            | null;

        if (
          !response.ok ||
          !payload?.success ||
          !payload.proof
        ) {
          if (payload?.fieldErrors) {
            setFieldErrors(
              payload.fieldErrors,
            );
          }

          throw new Error(
            payload?.message ||
              "The payment proof could not be uploaded.",
          );
        }

        setProof(payload.proof);
        return payload.proof;
      } catch (requestError: unknown) {
        setProof(null);

        setError(
          requestError instanceof Error
            ? requestError.message
            : "The payment proof could not be uploaded.",
        );

        return null;
      } finally {
        setLoading(false);
      }
    },
    [],
  );

  return {
    proof,
    loading,
    error,
    fieldErrors,
    uploadProof,
    reset,
  };
}
