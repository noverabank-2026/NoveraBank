"use client";

import {
  useMemo,
  useState,
} from "react";

import AmountField from "@/components/loans/forms/amount-field";
import CurrencyField, {
  type LoanCurrency,
} from "@/components/loans/forms/currency-field";
import EmploymentStatusField, {
  type LoanEmploymentStatus,
} from "@/components/loans/forms/employment-status-field";
import MonthlyExpensesField from "@/components/loans/forms/monthly-expenses-field";
import MonthlyIncomeField from "@/components/loans/forms/monthly-income-field";
import PurposeField from "@/components/loans/forms/purpose-field";
import RepaymentDateField from "@/components/loans/forms/repayment-date-field";
import SubmitButton from "@/components/loans/forms/submit-button";
import TermField from "@/components/loans/forms/term-field";
import BalanceRequirementBanner from "@/components/loans/apply/balance-requirement-banner";
import {
  LOAN_ALLOWED_TERMS_BY_TYPE,
  LOAN_AMOUNT_LIMITS,
} from "@/lib/loans/constants";
import type {
  LoanApplicationInput,
} from "@/types/loan-application";
import type {
  LoanProductDefinition,
} from "@/types/loan-product";

type LoanDetailsFormProps = {
  product: LoanProductDefinition;
  initialValues?: Partial<
    LoanApplicationInput
  >;
  loading?: boolean;
  fieldErrors?: Record<
    string,
    string[] | undefined
  >;
  onSubmit: (
    input: LoanApplicationInput,
  ) => void | Promise<void>;
};

function toOptionalNumber(
  value: string,
): number | null {
  if (!value.trim()) {
    return null;
  }

  const parsed = Number(value);

  return Number.isFinite(parsed)
    ? parsed
    : null;
}

export default function LoanDetailsForm({
  product,
  initialValues,
  loading = false,
  fieldErrors = {},
  onSubmit,
}: LoanDetailsFormProps) {
  const [amount, setAmount] = useState(
    initialValues?.requestedAmount
      ? String(
          initialValues.requestedAmount,
        )
      : "",
  );

  const [currency, setCurrency] =
    useState<LoanCurrency>(
      (initialValues?.currency as LoanCurrency) ||
        product.supportedCurrencies[0] ||
        "EUR",
    );

  const [termMonths, setTermMonths] =
    useState<number | null>(
      initialValues?.requestedTermMonths ??
        null,
    );

  const [purpose, setPurpose] = useState(
    initialValues?.purpose ?? "",
  );

  const [
    employmentStatus,
    setEmploymentStatus,
  ] = useState<
    LoanEmploymentStatus | ""
  >(
    (initialValues?.employmentStatus as LoanEmploymentStatus) ||
      "",
  );

  const [monthlyIncome, setMonthlyIncome] =
    useState(
      initialValues?.monthlyIncome != null
        ? String(
            initialValues.monthlyIncome,
          )
        : "",
    );

  const [
    monthlyExpenses,
    setMonthlyExpenses,
  ] = useState(
    initialValues?.monthlyExpenses != null
      ? String(
          initialValues.monthlyExpenses,
        )
      : "",
  );

  const [
    preferredRepaymentDay,
    setPreferredRepaymentDay,
  ] = useState<number | null>(
    initialValues?.preferredRepaymentDay ??
      null,
  );

  const amountLimits =
    LOAN_AMOUNT_LIMITS[product.code];

  const termOptions =
    LOAN_ALLOWED_TERMS_BY_TYPE[
      product.code
    ];

  const parsedAmount = Number(amount);

  const canSubmit = useMemo(() => {
    return (
      Number.isFinite(parsedAmount) &&
      parsedAmount > 0 &&
      termMonths !== null &&
      purpose.trim().length > 0 &&
      employmentStatus !== "" &&
      monthlyIncome.trim().length > 0 &&
      monthlyExpenses.trim().length >
        0 &&
      preferredRepaymentDay !== null
    );
  }, [
    employmentStatus,
    monthlyExpenses,
    monthlyIncome,
    parsedAmount,
    preferredRepaymentDay,
    purpose,
    termMonths,
  ]);

  async function handleSubmit(
    event: React.FormEvent<HTMLFormElement>,
  ): Promise<void> {
    event.preventDefault();

    if (
      !canSubmit ||
      termMonths === null ||
      employmentStatus === "" ||
      preferredRepaymentDay === null
    ) {
      return;
    }

    await onSubmit({
      type: product.code,
      requestedAmount: parsedAmount,
      currency,
      requestedTermMonths: termMonths,
      purpose: purpose.trim(),
      employmentStatus,
      employerName:
        initialValues?.employerName ??
        null,
      monthlyIncome:
        toOptionalNumber(monthlyIncome),
      monthlyExpenses:
        toOptionalNumber(
          monthlyExpenses,
        ),
      existingDebt:
        initialValues?.existingDebt ??
        null,
      preferredRepaymentDay,
      termsAccepted: true,
    });
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-5"
    >
      <div>
        <h2 className="text-lg font-black text-slate-950">
          Loan Details
        </h2>

        <p className="mt-1 text-sm leading-6 text-slate-500">
          Provide accurate information for your application.
        </p>
      </div>

      <AmountField
        value={amount}
        currency={currency}
        minimum={amountLimits.minimum}
        maximum={amountLimits.maximum}
        error={
          fieldErrors.requestedAmount?.[0]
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
          fieldErrors.requestedTermMonths?.[0]
        }
        disabled={loading}
        onChange={setTermMonths}
      />

      <PurposeField
        value={purpose}
        error={
          fieldErrors.purpose?.[0]
        }
        disabled={loading}
        onChange={setPurpose}
      />

      <EmploymentStatusField
        value={employmentStatus}
        error={
          fieldErrors.employmentStatus?.[0]
        }
        disabled={loading}
        onChange={
          setEmploymentStatus
        }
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

      <RepaymentDateField
        value={
          preferredRepaymentDay
        }
        error={
          fieldErrors.preferredRepaymentDay?.[0]
        }
        disabled={loading}
        onChange={
          setPreferredRepaymentDay
        }
      />

      <BalanceRequirementBanner
        requestedAmount={
          Number.isFinite(parsedAmount)
            ? parsedAmount
            : null
        }
        currency={currency}
        rate={
          product.balanceRequirementRate
        }
        message={
          product.balanceRequirementMessage
        }
      />

      <SubmitButton
        label="Continue to Review"
        loadingLabel="Saving..."
        loading={loading}
        disabled={!canSubmit}
      />
    </form>
  );
}
