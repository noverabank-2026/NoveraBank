"use client";

import {
  LoanType,
} from "@prisma/client";
import { useMemo, useState } from "react";

import AmountField from "@/components/loans/forms/amount-field";
import CurrencyField, {
  type LoanCurrency,
} from "@/components/loans/forms/currency-field";
import MonthlyExpensesField from "@/components/loans/forms/monthly-expenses-field";
import MonthlyIncomeField from "@/components/loans/forms/monthly-income-field";
import SubmitButton from "@/components/loans/forms/submit-button";
import TermField from "@/components/loans/forms/term-field";
import { useLoanCalculator } from "@/hooks/loans/use-loan-calculator";
import {
  LOAN_ALLOWED_TERMS_BY_TYPE,
  LOAN_AMOUNT_LIMITS,
} from "@/lib/loans/constants";
import type {
  LoanQuote,
} from "@/types/loan-quote";

type CalculatorFormProps = {
  initialType?: LoanType;
  initialCurrency?: LoanCurrency;
  onCalculated?: (quote: LoanQuote) => void;
};

const CALCULATOR_LOAN_TYPES = [
  LoanType.PERSONAL,
  LoanType.HOME,
  LoanType.AUTO,
  LoanType.BUSINESS,
] as const;

function formatLoanType(
  type: LoanType,
): string {
  switch (type) {
    case LoanType.PERSONAL:
      return "Personal Loan";
    case LoanType.HOME:
      return "Home Loan";
    case LoanType.AUTO:
      return "Car Loan";
    case LoanType.BUSINESS:
      return "Business Loan";
    case LoanType.CREDIT_LINE:
      return "Credit Line";
  }
}

function parseOptionalNumber(
  value: string,
): number | undefined {
  if (!value.trim()) {
    return undefined;
  }

  const parsed = Number(value);

  return Number.isFinite(parsed)
    ? parsed
    : undefined;
}

export default function CalculatorForm({
  initialType = LoanType.PERSONAL,
  initialCurrency = "EUR",
  onCalculated,
}: CalculatorFormProps) {
  const [type, setType] =
    useState<LoanType>(initialType);
  const [currency, setCurrency] =
    useState<LoanCurrency>(
      initialCurrency,
    );
  const [amount, setAmount] =
    useState("");
  const [termMonths, setTermMonths] =
    useState<number | null>(null);
  const [monthlyIncome, setMonthlyIncome] =
    useState("");
  const [
    monthlyExpenses,
    setMonthlyExpenses,
  ] = useState("");
  const [existingDebt, setExistingDebt] =
    useState("");

  const {
    result,
    calculate,
    loading,
    error,
    fieldErrors,
  } = useLoanCalculator();

  const amountLimits =
    LOAN_AMOUNT_LIMITS[type];

  const termOptions =
    LOAN_ALLOWED_TERMS_BY_TYPE[type];

  const canSubmit = useMemo(() => {
    const parsedAmount = Number(amount);

    return (
      Number.isFinite(parsedAmount) &&
      parsedAmount > 0 &&
      termMonths !== null
    );
  }, [amount, termMonths]);

  async function handleSubmit(
    event: React.FormEvent<HTMLFormElement>,
  ): Promise<void> {
    event.preventDefault();

    if (!canSubmit || termMonths === null) {
      return;
    }

    const quote = await calculate({
      type,
      amount: Number(amount),
      termMonths,
      currency,
      monthlyIncome:
        parseOptionalNumber(monthlyIncome),
      monthlyExpenses:
        parseOptionalNumber(
          monthlyExpenses,
        ),
      existingDebt:
        parseOptionalNumber(existingDebt),
    });

    if (quote) {
      onCalculated?.(quote);
    }
  }

  function handleTypeChange(
    nextType: LoanType,
  ): void {
    setType(nextType);
    setTermMonths(null);
    setAmount("");
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-5"
    >
      <fieldset>
        <legend className="text-sm font-bold text-slate-900">
          Loan type
        </legend>

        <div className="mt-2 grid grid-cols-2 gap-2">
          {CALCULATOR_LOAN_TYPES.map(
            (loanType) => {
              const selected =
                type === loanType;

              return (
                <button
                  key={loanType}
                  type="button"
                  onClick={() =>
                    handleTypeChange(
                      loanType,
                    )
                  }
                  disabled={loading}
                  aria-pressed={selected}
                  className={[
                    "min-h-12 rounded-2xl border px-3 text-sm font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50",
                    selected
                      ? "border-violet-600 bg-violet-600 text-white"
                      : "border-slate-200 bg-white text-slate-700 hover:border-violet-300",
                  ].join(" ")}
                >
                  {formatLoanType(
                    loanType,
                  )}
                </button>
              );
            },
          )}
        </div>
      </fieldset>

      <AmountField
        value={amount}
        currency={currency}
        minimum={
          amountLimits.minimum
        }
        maximum={
          amountLimits.maximum
        }
        error={
          fieldErrors.amount?.[0]
        }
        disabled={loading}
        onChange={setAmount}
      />

      <CurrencyField
        value={currency}
        error={
          fieldErrors.currency?.[0]
        }
        disabled={loading}
        onChange={setCurrency}
      />

      <TermField
        value={termMonths}
        options={termOptions}
        error={
          fieldErrors.termMonths?.[0]
        }
        disabled={loading}
        onChange={setTermMonths}
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <MonthlyIncomeField
          value={monthlyIncome}
          currency={currency}
          error={
            fieldErrors.monthlyIncome?.[0]
          }
          disabled={loading}
          onChange={setMonthlyIncome}
        />

        <MonthlyExpensesField
          value={monthlyExpenses}
          currency={currency}
          error={
            fieldErrors.monthlyExpenses?.[0]
          }
          disabled={loading}
          onChange={
            setMonthlyExpenses
          }
        />
      </div>

      <label className="block">
        <span className="text-sm font-bold text-slate-900">
          Existing monthly debt
        </span>

        <div className="relative mt-2">
          <input
            type="text"
            inputMode="decimal"
            value={existingDebt}
            onChange={(event) =>
              setExistingDebt(
                event.target.value
                  .replace(",", ".")
                  .replace(
                    /[^\d.]/g,
                    "",
                  ),
              )
            }
            disabled={loading}
            placeholder="0"
            className="min-h-12 w-full rounded-2xl border border-slate-200 bg-white px-4 pr-20 text-sm font-semibold text-slate-950 outline-none transition placeholder:text-slate-400 focus:border-violet-500 focus:ring-4 focus:ring-violet-100 disabled:cursor-not-allowed disabled:bg-slate-100"
          />

          <span className="pointer-events-none absolute inset-y-0 right-4 flex items-center text-sm font-bold text-slate-500">
            {currency}
          </span>
        </div>

        {fieldErrors.existingDebt?.[0] ? (
          <span className="mt-1.5 block text-xs font-semibold text-red-600">
            {
              fieldErrors.existingDebt[0]
            }
          </span>
        ) : null}
      </label>

      {error ? (
        <p
          role="alert"
          className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm font-semibold text-red-700"
        >
          {error}
        </p>
      ) : null}

      <SubmitButton
        label="Calculate Loan"
        loadingLabel="Calculating..."
        loading={loading}
        disabled={!canSubmit}
      />

      {result ? (
        <p className="text-center text-xs text-slate-500">
          Estimate generated successfully.
        </p>
      ) : null}
    </form>
  );
}
