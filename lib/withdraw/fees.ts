import type { WithdrawFeeBreakdown } from "@/lib/withdraw/types";
import { normalizeMoney } from "@/lib/withdraw/formatters";

export function calculateWithdrawalFee({
  amount,
  fixedFee,
  percentageFee,
  taxes = 0,
}: {
  amount: string | number;
  fixedFee: string | number;
  percentageFee: string | number;
  taxes?: string | number;
}): WithdrawFeeBreakdown {
  const baseAmount = Math.max(0, Number(amount) || 0);
  const fixed = Math.max(0, Number(fixedFee) || 0);
  const percentageRate = Math.max(0, Number(percentageFee) || 0);
  const calculatedPercentage = baseAmount * percentageRate;
  const taxAmount = Math.max(0, Number(taxes) || 0);
  const totalFee = fixed + calculatedPercentage + taxAmount;

  return {
    fixedFee: normalizeMoney(fixed),
    percentageFee: normalizeMoney(calculatedPercentage),
    taxes: normalizeMoney(taxAmount),
    totalFee: normalizeMoney(totalFee),
  };
}
