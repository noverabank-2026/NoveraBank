"use client";

import {
  useCallback,
  useMemo,
} from "react";

import {
  useIbanRecipient,
} from "@/hooks/transfers/use-iban-recipient";
import {
  useRecipientMethod,
} from "@/hooks/transfers/use-recipient-method";
import {
  useRecipientSearch,
} from "@/hooks/transfers/use-recipient-search";
import {
  useSourceAccountSelector,
} from "@/hooks/transfers/use-source-account-selector";
import {
  useTransferAmount,
} from "@/hooks/transfers/use-transfer-amount";
import {
  useTransferNavigation,
} from "@/hooks/transfers/use-transfer-navigation";
import {
  useTransferQuote,
} from "@/hooks/transfers/use-transfer-quote";
import type {
  TransferRecipientMethod,
  TransferSourceAccount,
} from "@/lib/transfers/types";

type UseTransferFormOptions = Readonly<{
  accounts: TransferSourceAccount[];
  initialAccountId?: string;
  initialMethod?: TransferRecipientMethod;
}>;

export function useTransferForm({
  accounts,
  initialAccountId,
  initialMethod = "NOVERA_USER",
}: UseTransferFormOptions) {
  const sourceAccountSelector =
    useSourceAccountSelector({
      accounts,
      initialAccountId,
    });

  const recipientSearch =
    useRecipientSearch();

  const ibanRecipient =
    useIbanRecipient();

  const recipientMethod =
    useRecipientMethod({
      initialMethod,
      onChange: () => {
        recipientSearch.clearSelection();
        ibanRecipient.clearRecipient();
      },
    });

  const selectedAccount =
    sourceAccountSelector.selectedAccount;

  const transferAmount =
    useTransferAmount({
      currency:
        selectedAccount?.currency ??
        "EUR",
      availableBalance:
        selectedAccount
          ?.availableBalance ?? "0",
    });

  const transferQuote =
    useTransferQuote();

  const navigation =
    useTransferNavigation();

  const recipientAccountId =
    recipientMethod.method ===
    "NOVERA_USER"
      ? recipientSearch
          .selectedRecipient?.accountId
      : ibanRecipient.recipient
          ?.accountId;

  const isReadyForQuote = Boolean(
    selectedAccount?.eligible &&
      recipientAccountId &&
      transferAmount.isValid,
  );

  const createQuote =
    useCallback(async () => {
      if (
        !selectedAccount ||
        !recipientAccountId ||
        !transferAmount.isValid
      ) {
        return null;
      }

      const quote =
        await transferQuote.createQuote({
          sourceAccountId:
            selectedAccount.id,
          recipientAccountId,
          amount:
            transferAmount.amount,
          currency:
            selectedAccount.currency,
        });

      if (quote) {
        navigation.openReview(
          quote.token,
        );
      }

      return quote;
    }, [
      navigation,
      recipientAccountId,
      selectedAccount,
      transferAmount.amount,
      transferAmount.isValid,
      transferQuote,
    ]);

  const resetForm = useCallback(() => {
    recipientSearch.clearSearch();
    recipientSearch.clearSelection();
    ibanRecipient.clearIban();
    transferAmount.clearAmount();
    transferQuote.clearQuote();
    transferQuote.clearError();
  }, [
    ibanRecipient,
    recipientSearch,
    transferAmount,
    transferQuote,
  ]);

  const recipient = useMemo(
    () =>
      recipientMethod.method ===
      "NOVERA_USER"
        ? recipientSearch
            .selectedRecipient
        : ibanRecipient.recipient,
    [
      ibanRecipient.recipient,
      recipientMethod.method,
      recipientSearch
        .selectedRecipient,
    ],
  );

  return {
    sourceAccountSelector,
    recipientMethod,
    recipientSearch,
    ibanRecipient,
    transferAmount,
    transferQuote,
    navigation,
    recipient,
    recipientAccountId:
      recipientAccountId ?? null,
    isReadyForQuote,
    createQuote,
    resetForm,
  };
}

export default useTransferForm;
