"use client";

import { useMemo, useState } from "react";

import ApplyLoanButton from "@/components/loans/apply-loan-button";
import EmptyState from "@/components/loans/empty-state";
import ErrorState from "@/components/loans/error-state";
import FeatureGrid from "@/components/loans/feature-grid";
import LoanApplicationList from "@/components/loans/loan-application-list";
import LoanList from "@/components/loans/loan-list";
import LoanSummaryCard from "@/components/loans/loan-summary-card";
import type { LoanTabValue } from "@/components/loans/loan-tab-button";
import LoanTabs from "@/components/loans/loan-tabs";
import LoansHeader from "@/components/loans/loans-header";
import LoadingState from "@/components/loans/loading-state";
import QuickActions from "@/components/loans/quick-actions";
import SupportBanner from "@/components/loans/support-banner";
import { useLoans } from "@/hooks/loans/use-loans";

function isActiveLoanStatus(
  status: string,
): boolean {
  return (
    status === "ACTIVE" ||
    status === "DELINQUENT" ||
    status === "RESTRUCTURED"
  );
}

function isPendingLoanStatus(
  status: string,
): boolean {
  return status === "PENDING_DISBURSEMENT";
}

function isCompletedLoanStatus(
  status: string,
): boolean {
  return status === "PAID_OFF";
}

function isPendingApplicationStatus(
  status: string,
): boolean {
  return (
    status === "DRAFT" ||
    status === "SUBMITTED" ||
    status === "UNDER_REVIEW" ||
    status === "MORE_INFORMATION_REQUIRED"
  );
}

function isCompletedApplicationStatus(
  status: string,
): boolean {
  return (
    status === "APPROVED" ||
    status === "REJECTED" ||
    status === "CANCELLED"
  );
}

export default function LoansPage() {
  const {
    loans,
    applications,
    summary,
    loading,
    error,
    refresh,
  } = useLoans();

  const [activeTab, setActiveTab] =
    useState<LoanTabValue>("ALL");

  const safeLoans = loans ?? [];
  const safeApplications =
    applications ?? [];

  const counts = useMemo(() => {
    const activeLoans =
      safeLoans.filter((loan) =>
        isActiveLoanStatus(
          String(loan.status),
        ),
      ).length;

    const pendingLoans =
      safeLoans.filter((loan) =>
        isPendingLoanStatus(
          String(loan.status),
        ),
      ).length;

    const completedLoans =
      safeLoans.filter((loan) =>
        isCompletedLoanStatus(
          String(loan.status),
        ),
      ).length;

    const pendingApplications =
      safeApplications.filter(
        (application) =>
          isPendingApplicationStatus(
            String(application.status),
          ),
      ).length;

    const completedApplications =
      safeApplications.filter(
        (application) =>
          isCompletedApplicationStatus(
            String(application.status),
          ),
      ).length;

    return {
      ALL:
        safeLoans.length +
        safeApplications.length,

      ACTIVE: activeLoans,

      PENDING:
        pendingLoans +
        pendingApplications,

      COMPLETED:
        completedLoans +
        completedApplications,
    };
  }, [safeApplications, safeLoans]);

  const hasAnyLoanData =
    safeLoans.length > 0 ||
    safeApplications.length > 0;

  const hasVisibleItems =
    useMemo(() => {
      if (activeTab === "ALL") {
        return hasAnyLoanData;
      }

      if (activeTab === "ACTIVE") {
        return safeLoans.some((loan) =>
          isActiveLoanStatus(
            String(loan.status),
          ),
        );
      }

      if (activeTab === "PENDING") {
        return (
          safeLoans.some((loan) =>
            isPendingLoanStatus(
              String(loan.status),
            ),
          ) ||
          safeApplications.some(
            (application) =>
              isPendingApplicationStatus(
                String(
                  application.status,
                ),
              ),
          )
        );
      }

      return (
        safeLoans.some((loan) =>
          isCompletedLoanStatus(
            String(loan.status),
          ),
        ) ||
        safeApplications.some(
          (application) =>
            isCompletedApplicationStatus(
              String(
                application.status,
              ),
            ),
        )
      );
    }, [
      activeTab,
      hasAnyLoanData,
      safeApplications,
      safeLoans,
    ]);

  return (
    <>
      <LoansHeader />

      <div className="space-y-6 px-4 pb-8">
        {loading ? (
          <LoadingState />
        ) : error ? (
          <ErrorState
            message={error}
            onRetry={() => {
              void refresh();
            }}
          />
        ) : (
          <>
            <LoanSummaryCard
              summary={summary}
            />

            <ApplyLoanButton />

            <section
              aria-labelledby="my-loans-title"
            >
              <div className="mb-4">
                <h2
                  id="my-loans-title"
                  className="text-lg font-black text-slate-950"
                >
                  My Loans
                </h2>

                <p className="mt-1 text-sm leading-6 text-slate-500">
                  Track balances, payments and
                  applications.
                </p>
              </div>

              <LoanTabs
                value={activeTab}
                counts={counts}
                onChange={setActiveTab}
              />

              <div className="mt-4 space-y-3">
                <LoanApplicationList
                  applications={
                    safeApplications
                  }
                  activeTab={activeTab}
                />

                <LoanList
                  loans={safeLoans}
                  activeTab={activeTab}
                />

                {!hasVisibleItems ? (
                  <EmptyState
                    title={
                      activeTab === "PENDING"
                        ? "No pending loan applications"
                        : activeTab ===
                            "ACTIVE"
                          ? "No active loans"
                          : activeTab ===
                              "COMPLETED"
                            ? "No completed loans"
                            : "No loans yet"
                    }
                    description={
                      activeTab === "PENDING"
                        ? "Your submitted loan applications will appear here with their requested amount and current status."
                        : activeTab ===
                            "ACTIVE"
                          ? "Approved and active loans will appear here."
                          : activeTab ===
                              "COMPLETED"
                            ? "Completed, rejected or cancelled loan records will appear here."
                            : "Your loans and submitted applications will appear here."
                    }
                  />
                ) : null}
              </div>
            </section>

            <SupportBanner
              title="Need help with your loans?"
              description="Our loan support team can help you understand applications, repayments and documents."
              buttonLabel="Contact Loan Support"
            />

            <QuickActions />

            <FeatureGrid />
          </>
        )}
      </div>
    </>
  );
}