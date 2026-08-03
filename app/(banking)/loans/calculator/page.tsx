"use client";

import { useCallback, useState } from "react";

import AmortizationTable from "@/components/loans/calculator/amortization-table";
import CalculatorForm from "@/components/loans/calculator/calculator-form";
import CalculatorResult from "@/components/loans/calculator/calculator-result";
import LoansHeader from "@/components/loans/loans-header";
import { generateLoanSchedule } from "@/lib/loans/schedule";
import type { LoanQuote } from "@/types/loan-quote";
import type {
  GeneratedLoanScheduleItem,
} from "@/types/loan-schedule";

function getFirstPaymentDate(): Date {
  const today = new Date();

  return new Date(
    today.getFullYear(),
    today.getMonth() + 1,
    today.getDate(),
  );
}

export default function LoanCalculatorPage() {
  const [quote, setQuote] =
    useState<LoanQuote | null>(null);

  const [schedule, setSchedule] =
    useState<GeneratedLoanScheduleItem[]>([]);

  const handleCalculated = useCallback(
    (nextQuote: LoanQuote): void => {
      setQuote(nextQuote);

      const generatedSchedule =
        generateLoanSchedule({
          principal: nextQuote.amount,
          annualInterestRate:
            nextQuote.annualInterestRate,
          termMonths:
            nextQuote.termMonths,
          firstPaymentDate:
            getFirstPaymentDate(),
        });

      setSchedule(generatedSchedule);
    },
    [],
  );

  return (
    <>
      <LoansHeader
        title="Loan Calculator"
        subtitle="Estimate repayments before applying."
        showBackButton
      />

      <div className="space-y-6 px-4 pb-8">
        <section className="rounded-[24px] border border-slate-200 bg-white p-5 shadow-sm">
          <CalculatorForm
            onCalculated={
              handleCalculated
            }
          />
        </section>

        {quote ? (
          <>
            <CalculatorResult
              quote={quote}
            />

            {schedule.length > 0 ? (
              <AmortizationTable
                installments={
                  schedule
                }
                currency={
                  quote.currency
                }
                maxRows={6}
              />
            ) : null}
          </>
        ) : null}
      </div>
    </>
  );
}