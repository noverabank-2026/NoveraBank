"use client";

import {
  useCallback,
  useMemo,
  useState,
} from "react";

export type PhysicalCardOrderFormValues = {
  productId: string;
  accountId: string;
  cardholderName: string;
  addressLine1: string;
  addressLine2: string;
  city: string;
  stateOrRegion: string;
  postalCode: string;
  countryCode: string;
  phone: string;
  shippingMethodId: string;
  termsAccepted: boolean;
};

type UseCardOrderFormOptions = Readonly<{
  initialValues?: Partial<
    PhysicalCardOrderFormValues
  >;
}>;

const EMPTY_VALUES: PhysicalCardOrderFormValues =
  {
    productId: "",
    accountId: "",
    cardholderName: "",
    addressLine1: "",
    addressLine2: "",
    city: "",
    stateOrRegion: "",
    postalCode: "",
    countryCode: "",
    phone: "",
    shippingMethodId: "",
    termsAccepted: false,
  };

export function useCardOrderForm({
  initialValues,
}: UseCardOrderFormOptions = {}) {
  const [values, setValues] =
    useState<PhysicalCardOrderFormValues>({
      ...EMPTY_VALUES,
      ...initialValues,
    });

  const [touched, setTouched] =
    useState<
      Partial<
        Record<
          keyof PhysicalCardOrderFormValues,
          boolean
        >
      >
    >({});

  const errors = useMemo(() => {
    const nextErrors: Partial<
      Record<
        keyof PhysicalCardOrderFormValues,
        string
      >
    > = {};

    if (!values.productId) {
      nextErrors.productId =
        "Select a card product.";
    }

    if (!values.accountId) {
      nextErrors.accountId =
        "Select an account.";
    }

    if (
      values.cardholderName.trim().length <
      2
    ) {
      nextErrors.cardholderName =
        "Enter the cardholder name.";
    }

    if (
      values.addressLine1.trim().length <
      3
    ) {
      nextErrors.addressLine1 =
        "Enter a valid delivery address.";
    }

    if (values.city.trim().length < 2) {
      nextErrors.city =
        "Enter a valid city.";
    }

    if (
      values.postalCode.trim().length <
      3
    ) {
      nextErrors.postalCode =
        "Enter a valid postal code.";
    }

    if (
      !/^[A-Z]{2}$/.test(
        values.countryCode,
      )
    ) {
      nextErrors.countryCode =
        "Select a valid country.";
    }

    if (
      values.phone.trim().length < 7
    ) {
      nextErrors.phone =
        "Enter a valid phone number.";
    }

    if (!values.shippingMethodId) {
      nextErrors.shippingMethodId =
        "Select a shipping method.";
    }

    if (!values.termsAccepted) {
      nextErrors.termsAccepted =
        "You must accept the card terms.";
    }

    return nextErrors;
  }, [values]);

  const updateField = useCallback(
    <
      TKey extends keyof PhysicalCardOrderFormValues,
    >(
      key: TKey,
      value:
        PhysicalCardOrderFormValues[TKey],
    ) => {
      setValues((current) => ({
        ...current,
        [key]: value,
      }));
    },
    [],
  );

  const markTouched = useCallback(
    (
      key: keyof PhysicalCardOrderFormValues,
    ) => {
      setTouched((current) => ({
        ...current,
        [key]: true,
      }));
    },
    [],
  );

  const markAllTouched =
    useCallback(() => {
      const allTouched =
        Object.keys(
          EMPTY_VALUES,
        ).reduce(
          (result, key) => ({
            ...result,
            [key]: true,
          }),
          {},
        ) as Record<
          keyof PhysicalCardOrderFormValues,
          boolean
        >;

      setTouched(allTouched);
    }, []);

  const reset = useCallback(() => {
    setValues({
      ...EMPTY_VALUES,
      ...initialValues,
    });
    setTouched({});
  }, [initialValues]);

  return {
    values,
    touched,
    errors,
    isValid:
      Object.keys(errors).length === 0,
    updateField,
    markTouched,
    markAllTouched,
    reset,
  };
}

export default useCardOrderForm;
