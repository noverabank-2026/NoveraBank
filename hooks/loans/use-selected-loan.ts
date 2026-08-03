"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

import type { LoanSummary } from "@/types/loan";

type Options = {
  loans: LoanSummary[];
  preferredLoanId?: string | null;
  autoSelect?: boolean;
};

export function useSelectedLoan({
  loans,
  preferredLoanId = null,
  autoSelect = true,
}: Options) {
  const [selectedLoanId, setSelectedLoanId] =
    useState<string | null>(preferredLoanId);

  useEffect(() => {
    const currentExists =
      selectedLoanId &&
      loans.some(
        (loan) =>
          loan.id === selectedLoanId ||
          loan.publicId === selectedLoanId ||
          loan.loanNumber === selectedLoanId,
      );

    if (currentExists) return;

    setSelectedLoanId(
      autoSelect ? loans[0]?.id ?? null : null,
    );
  }, [autoSelect, loans, selectedLoanId]);

  const selectedLoan = useMemo(
    () =>
      loans.find(
        (loan) =>
          loan.id === selectedLoanId ||
          loan.publicId === selectedLoanId ||
          loan.loanNumber === selectedLoanId,
      ) ?? null,
    [loans, selectedLoanId],
  );

  const selectLoan = useCallback(
    (loanId: string): void => {
      const loan = loans.find(
        (item) =>
          item.id === loanId ||
          item.publicId === loanId ||
          item.loanNumber === loanId,
      );

      if (loan) setSelectedLoanId(loan.id);
    },
    [loans],
  );

  return {
    selectedLoan,
    selectedLoanId,
    selectLoan,
    clearSelection: () => setSelectedLoanId(null),
    hasSelection: Boolean(selectedLoan),
  };
}
