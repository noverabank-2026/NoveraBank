"use client";

import {
  useCallback,
  useState,
} from "react";

import type {
  TransferRecipientMethod,
} from "@/lib/transfers/types";

type UseRecipientMethodOptions = Readonly<{
  initialMethod?: TransferRecipientMethod;
  onChange?: (
    method: TransferRecipientMethod,
  ) => void;
}>;

type UseRecipientMethodResult = {
  method: TransferRecipientMethod;
  isNoveraUserMethod: boolean;
  isIbanMethod: boolean;
  setMethod: (
    method: TransferRecipientMethod,
  ) => void;
  selectNoveraUser: () => void;
  selectIban: () => void;
};

export function useRecipientMethod(
  options: UseRecipientMethodOptions = {},
): UseRecipientMethodResult {
  const {
    initialMethod = "NOVERA_USER",
    onChange,
  } = options;

  const [method, setMethodState] =
    useState<TransferRecipientMethod>(
      initialMethod,
    );

  const setMethod = useCallback(
    (
      nextMethod: TransferRecipientMethod,
    ) => {
      setMethodState(nextMethod);
      onChange?.(nextMethod);
    },
    [onChange],
  );

  const selectNoveraUser =
    useCallback(() => {
      setMethod("NOVERA_USER");
    }, [setMethod]);

  const selectIban = useCallback(() => {
    setMethod("IBAN");
  }, [setMethod]);

  return {
    method,
    isNoveraUserMethod:
      method === "NOVERA_USER",
    isIbanMethod: method === "IBAN",
    setMethod,
    selectNoveraUser,
    selectIban,
  };
}

export default useRecipientMethod;
