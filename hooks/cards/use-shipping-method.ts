"use client";

import {
  useCallback,
  useMemo,
  useState,
} from "react";

export type CardShippingMethod = {
  id: string;
  name: string;
  description?: string | null;
  fee: string;
  formattedFee: string;
  estimatedDelivery: string;
  available: boolean;
};

type UseShippingMethodOptions = Readonly<{
  methods: CardShippingMethod[];
  initialMethodId?: string;
}>;

export function useShippingMethod({
  methods,
  initialMethodId,
}: UseShippingMethodOptions) {
  const initialId =
    methods.find(
      (method) =>
        method.id === initialMethodId &&
        method.available,
    )?.id ??
    methods.find(
      (method) => method.available,
    )?.id ??
    "";

  const [
    selectedMethodId,
    setSelectedMethodId,
  ] = useState(initialId);

  const selectedMethod = useMemo(
    () =>
      methods.find(
        (method) =>
          method.id === selectedMethodId,
      ) ?? null,
    [
      methods,
      selectedMethodId,
    ],
  );

  const selectMethod = useCallback(
    (methodId: string) => {
      const method = methods.find(
        (item) => item.id === methodId,
      );

      if (!method?.available) {
        return;
      }

      setSelectedMethodId(methodId);
    },
    [methods],
  );

  return {
    methods,
    selectedMethod,
    selectedMethodId,
    selectMethod,
  };
}

export default useShippingMethod;
