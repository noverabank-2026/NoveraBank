"use client";

import {
  useCallback,
  useMemo,
  useState,
} from "react";

import type {
  TransferSourceAccount,
} from "@/lib/transfers/types";

type UseSourceAccountSelectorOptions = Readonly<{
  accounts: TransferSourceAccount[];
  initialAccountId?: string;
}>;

type UseSourceAccountSelectorResult = {
  accounts: TransferSourceAccount[];
  eligibleAccounts: TransferSourceAccount[];
  selectedAccount: TransferSourceAccount | null;
  selectedAccountId: string;
  isOpen: boolean;
  openSelector: () => void;
  closeSelector: () => void;
  toggleSelector: () => void;
  selectAccount: (accountId: string) => void;
};

export function useSourceAccountSelector({
  accounts,
  initialAccountId,
}: UseSourceAccountSelectorOptions): UseSourceAccountSelectorResult {
  const firstEligibleAccountId =
    accounts.find((account) => account.eligible)?.id ??
    accounts[0]?.id ??
    "";

  const [selectedAccountId, setSelectedAccountId] =
    useState(
      initialAccountId &&
        accounts.some(
          (account) =>
            account.id === initialAccountId &&
            account.eligible,
        )
        ? initialAccountId
        : firstEligibleAccountId,
    );

  const [isOpen, setIsOpen] =
    useState(false);

  const eligibleAccounts = useMemo(
    () =>
      accounts.filter(
        (account) => account.eligible,
      ),
    [accounts],
  );

  const selectedAccount = useMemo(
    () =>
      accounts.find(
        (account) =>
          account.id === selectedAccountId,
      ) ?? null,
    [
      accounts,
      selectedAccountId,
    ],
  );

  const openSelector = useCallback(() => {
    setIsOpen(true);
  }, []);

  const closeSelector = useCallback(() => {
    setIsOpen(false);
  }, []);

  const toggleSelector = useCallback(() => {
    setIsOpen(
      (currentValue) => !currentValue,
    );
  }, []);

  const selectAccount = useCallback(
    (accountId: string) => {
      const account = accounts.find(
        (item) => item.id === accountId,
      );

      if (!account?.eligible) {
        return;
      }

      setSelectedAccountId(accountId);
      setIsOpen(false);
    },
    [accounts],
  );

  return {
    accounts,
    eligibleAccounts,
    selectedAccount,
    selectedAccountId,
    isOpen,
    openSelector,
    closeSelector,
    toggleSelector,
    selectAccount,
  };
}

export default useSourceAccountSelector;
