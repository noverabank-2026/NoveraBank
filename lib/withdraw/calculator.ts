import type {
  WithdrawCalculation,
  WithdrawMethod,
} from "@/lib/withdraw/types";
import { calculateWithdrawalFee } from "@/lib/withdraw/fees";
import { normalizeMoney } from "@/lib/withdraw/formatters";

export function calculateWithdrawal({
  amount,
  currency,
  method,
  exchangeRate = null,
  receiveCurrency = currency,
  taxes = 0,
}: {
  amount: string;
  currency: string;
  method: WithdrawMethod;
  exchangeRate?: string | null;
  receiveCurrency?: string;
  taxes?: string | number;
}): WithdrawCalculation {
  const numericAmount = Number(amount);
  const rate = exchangeRate ? Number(exchangeRate) : 1;

  const fee = calculateWithdrawalFee({
    amount,
    fixedFee: method.fixedFee,
    percentageFee: method.percentageFee,
    taxes,
  });

  const totalDeduction =
    numericAmount + Number(fee.totalFee);

  const customerReceives =
    Math.max(0, numericAmount - Number(fee.totalFee)) * rate;

  return {
    amount: normalizeMoney(numericAmount),
    fee,
    totalDeduction: normalizeMoney(totalDeduction),
    customerReceives: normalizeMoney(customerReceives),
    currency,
    receiveCurrency,
    exchangeRate: exchangeRate
      ? String(exchangeRate)
      : null,
  };
}
