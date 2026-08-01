import type {
  WithdrawalMethodType,
  WithdrawalStatus,
} from "@prisma/client";

export function getWithdrawalProcessingEstimate({
  type,
  processingTimeMinutes,
}: {
  type: WithdrawalMethodType;
  processingTimeMinutes: number | null;
}): {
  minutes: number | null;
  label: string;
} {
  if (processingTimeMinutes) {
    return {
      minutes: processingTimeMinutes,
      label:
        processingTimeMinutes < 60
          ? `Usually processed within ${processingTimeMinutes} minutes`
          : `Usually processed within ${Math.ceil(
              processingTimeMinutes / 60,
            )} hours`,
    };
  }

  switch (type) {
    case "NOVERA_WALLET":
      return { minutes: 1, label: "Usually processed instantly" };
    case "DEBIT_CARD":
    case "MOBILE_WALLET":
      return {
        minutes: 30,
        label: "Usually processed within a few minutes",
      };
    case "BANK_TRANSFER":
    default:
      return {
        minutes: 2_880,
        label: "Usually processed within 1–2 business days",
      };
  }
}

export function canCancelWithdrawal(
  status: WithdrawalStatus,
): boolean {
  return status === "DRAFT" || status === "PENDING";
}
