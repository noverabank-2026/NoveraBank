"use client";

import {
  useCallback,
  useEffect,
  useState,
  useTransition,
} from "react";
import {
  usePathname,
  useRouter,
  useSearchParams,
} from "next/navigation";

import type {
  AccountsPeriod,
} from "@/lib/accounts/types";

type UseAccountsPeriodOptions = Readonly<{
  queryParameter?: string;
  updateUrl?: boolean;
  refreshOnChange?: boolean;
}>;

type UseAccountsPeriodResult = {
  period: AccountsPeriod;
  isUpdating: boolean;
  setPeriod: (
    value: AccountsPeriod,
  ) => void;
  resetPeriod: () => void;
};

const VALID_PERIODS: readonly AccountsPeriod[] = [
  "THIS_MONTH",
  "LAST_MONTH",
  "LAST_3_MONTHS",
  "THIS_YEAR",
];

function isAccountsPeriod(
  value: string | null,
): value is AccountsPeriod {
  return (
    value !== null &&
    VALID_PERIODS.includes(
      value as AccountsPeriod,
    )
  );
}

export function useAccountsPeriod(
  initialPeriod: AccountsPeriod,
  options: UseAccountsPeriodOptions = {},
): UseAccountsPeriodResult {
  const {
    queryParameter = "period",
    updateUrl = true,
    refreshOnChange = true,
  } = options;

  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [
    isUpdating,
    startTransition,
  ] = useTransition();

  const [period, setPeriodState] =
    useState<AccountsPeriod>(initialPeriod);

  useEffect(() => {
    const urlPeriod =
      searchParams.get(queryParameter);

    if (isAccountsPeriod(urlPeriod)) {
      setPeriodState(urlPeriod);
      return;
    }

    setPeriodState(initialPeriod);
  }, [
    initialPeriod,
    queryParameter,
    searchParams,
  ]);

  const updatePeriod = useCallback(
    (value: AccountsPeriod) => {
      if (!VALID_PERIODS.includes(value)) {
        return;
      }

      setPeriodState(value);

      if (!updateUrl) {
        return;
      }

      const nextSearchParams =
        new URLSearchParams(
          searchParams.toString(),
        );

      nextSearchParams.set(
        queryParameter,
        value,
      );

      const nextUrl =
        `${pathname}?${nextSearchParams.toString()}`;

      startTransition(() => {
        router.replace(nextUrl, {
          scroll: false,
        });

        if (refreshOnChange) {
          router.refresh();
        }
      });
    },
    [
      pathname,
      queryParameter,
      refreshOnChange,
      router,
      searchParams,
      updateUrl,
    ],
  );

  const resetPeriod = useCallback(() => {
    setPeriodState(initialPeriod);

    if (!updateUrl) {
      return;
    }

    const nextSearchParams =
      new URLSearchParams(
        searchParams.toString(),
      );

    nextSearchParams.delete(queryParameter);

    const query =
      nextSearchParams.toString();

    const nextUrl =
      query
        ? `${pathname}?${query}`
        : pathname;

    startTransition(() => {
      router.replace(nextUrl, {
        scroll: false,
      });

      if (refreshOnChange) {
        router.refresh();
      }
    });
  }, [
    initialPeriod,
    pathname,
    queryParameter,
    refreshOnChange,
    router,
    searchParams,
    updateUrl,
  ]);

  return {
    period,
    isUpdating,
    setPeriod: updatePeriod,
    resetPeriod,
  };
}

export default useAccountsPeriod;
