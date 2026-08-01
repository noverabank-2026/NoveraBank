"use client";

import {
  useCallback,
  useTransition,
} from "react";
import {
  useRouter,
} from "next/navigation";

type UseTransferNavigationResult = {
  isNavigating: boolean;
  goBack: () => void;
  openTransfers: () => void;
  openHistory: () => void;
  openReview: (
    quoteToken: string,
  ) => void;
  openTransfer: (
    transferId: string,
  ) => void;
  openReceipt: (
    transferId: string,
  ) => void;
  openDashboard: () => void;
};

export function useTransferNavigation():
UseTransferNavigationResult {
  const router = useRouter();

  const [
    isNavigating,
    startTransition,
  ] = useTransition();

  const navigate = useCallback(
    (href: string) => {
      startTransition(() => {
        router.push(href);
      });
    },
    [router],
  );

  const goBack = useCallback(() => {
    router.back();
  }, [router]);

  const openTransfers =
    useCallback(() => {
      navigate("/transfers");
    }, [navigate]);

  const openHistory =
    useCallback(() => {
      navigate("/transfers/history");
    }, [navigate]);

  const openReview = useCallback(
    (quoteToken: string) => {
      const encoded =
        encodeURIComponent(quoteToken);

      navigate(
        `/transfers/review?quote=${encoded}`,
      );
    },
    [navigate],
  );

  const openTransfer = useCallback(
    (transferId: string) => {
      navigate(
        `/transfers/${encodeURIComponent(
          transferId,
        )}`,
      );
    },
    [navigate],
  );

  const openReceipt = useCallback(
    (transferId: string) => {
      navigate(
        `/transfers/${encodeURIComponent(
          transferId,
        )}/receipt`,
      );
    },
    [navigate],
  );

  const openDashboard =
    useCallback(() => {
      navigate("/dashboard");
    }, [navigate]);

  return {
    isNavigating,
    goBack,
    openTransfers,
    openHistory,
    openReview,
    openTransfer,
    openReceipt,
    openDashboard,
  };
}

export default useTransferNavigation;
