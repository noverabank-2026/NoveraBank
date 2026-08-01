"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";

import AccountSelector from "@/components/withdraw/account-selector";
import AmountInput from "@/components/withdraw/amount-input";
import ContinueButton from "@/components/withdraw/continue-button";
import QuickAmounts from "@/components/withdraw/quick-amounts";
import SecurityBanner from "@/components/withdraw/security-banner";
import WithdrawHeader from "@/components/withdraw/withdraw-header";
import WithdrawMethodList from "@/components/withdraw/withdraw-method-list";
import { useWithdrawMethods } from "@/hooks/use-withdraw-methods";
import { useWithdrawQuote } from "@/hooks/use-withdraw-quote";
import type { WithdrawMethod } from "@/lib/withdraw/types";
import type { WithdrawalAccountView } from "@/types/withdraw";
import type { WithdrawalMethodView } from "@/types/withdrawal-method";

type BankingAccountApiRecord = {
  id: string;
  publicId: string;
  accountNumber: string;
  iban: string | null;
  normalizedIban: string | null;
  bankCode: string;
  bic: string | null;
  type: string;
  status: WithdrawalAccountView["status"];
  currency: string;
  displayName: string | null;
  availableBalance: string;
  currentBalance: string;
  reservedBalance: string;
  countryCode: string;
  openedAt: string | null;
  createdAt: string;
  updatedAt: string;
};

type AccountsApiResponse = {
  success?: boolean;
  accounts?: BankingAccountApiRecord[];
  message?: string;
};

const DRAFT_STORAGE_KEY = "novera_withdraw_quote";

function normalizeAmountInput(value: string): string {
  const normalized = value
    .replace(",", ".")
    .replace(/[^\d.]/g, "");

  const [whole = "", ...decimalParts] = normalized.split(".");
  const decimals = decimalParts.join("").slice(0, 2);

  return normalized.includes(".")
    ? `${whole}.${decimals}`
    : whole;
}

function mapAccount(
  account: BankingAccountApiRecord,
): WithdrawalAccountView {
  return {
    id: account.id,
    publicId: account.publicId,
    accountNumber: account.accountNumber,
    iban: account.iban,
    displayName:
      account.displayName?.trim() || "Novera Primary Account",
    currency: account.currency,
    countryCode: account.countryCode,
    status: account.status,
    availableBalance: account.availableBalance,
    currentBalance: account.currentBalance,
    reservedBalance: account.reservedBalance,
  };
}

function mapMethod(method: WithdrawMethod): WithdrawalMethodView {
  const percentage = Number(method.percentageFee) || 0;
  const fixed = Number(method.fixedFee) || 0;

  const feeLabel =
    fixed === 0 && percentage === 0
      ? "Free"
      : fixed > 0 && percentage > 0
        ? `${fixed.toFixed(2)} ${method.currency ?? ""} + ${(percentage * 100).toFixed(1)}%`
        : fixed > 0
          ? `${fixed.toFixed(2)} ${method.currency ?? ""}`
          : `${(percentage * 100).toFixed(1)}% Fee`;

  return {
    id: method.id,
    publicId: method.publicId,
    code: method.code,
    name: method.name,
    description: method.processingTimeDescription,
    provider: method.provider,
    type: method.type,
    availability: method.enabled ? "AVAILABLE" : "UNAVAILABLE",
    enabled: method.enabled,
    country: method.country,
    currency: method.currency,
    priority: method.priority,
    fee: {
      fixedFee: method.fixedFee,
      percentageFee: method.percentageFee,
      feeLabel,
    },
    processing: {
      processingTimeMinutes: method.processingTimeMinutes,
      processingTimeDescription:
        method.processingTimeDescription,
      supportsInstantWithdrawal:
        method.supportsInstantWithdrawal,
    },
    limits: {
      minimumAmount: method.minimumAmount,
      maximumAmount: method.maximumAmount,
      currency: method.currency,
    },
    destinationFields: [],
  };
}

export default function WithdrawPage() {
  const router = useRouter();

  const [accounts, setAccounts] = useState<WithdrawalAccountView[]>([]);
  const [selectedAccountId, setSelectedAccountId] =
    useState<string | null>(null);
  const [amount, setAmount] = useState("500");
  const [accountsLoading, setAccountsLoading] = useState(true);
  const [accountsError, setAccountsError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const selectedAccount =
    accounts.find((account) => account.id === selectedAccountId) ??
    accounts[0] ??
    null;

  const methodsState = useWithdrawMethods({
    accountId: selectedAccount?.id,
    countryCode: selectedAccount?.countryCode,
    currency: selectedAccount?.currency,
    enabled: Boolean(selectedAccount),
  });

  const quoteState = useWithdrawQuote();

  const viewMethods = useMemo(
    () => methodsState.methods.map(mapMethod),
    [methodsState.methods],
  );

  const loadAccounts = useCallback(async (): Promise<void> => {
    try {
      setAccountsLoading(true);
      setAccountsError(null);

      const response = await fetch("/api/banking/accounts", {
        method: "GET",
        cache: "no-store",
        credentials: "include",
        headers: {
          Accept: "application/json",
        },
      });

      const payload = (await response
        .json()
        .catch(() => null)) as AccountsApiResponse | null;

      if (!response.ok || !payload?.success) {
        throw new Error(
          payload?.message || "Your accounts could not be loaded.",
        );
      }

      const eligibleAccounts = (payload.accounts ?? [])
        .filter(
          (account) =>
            account.status === "ACTIVE" &&
            Boolean(account.iban),
        )
        .map(mapAccount);

      setAccounts(eligibleAccounts);
      setSelectedAccountId((current) => {
        if (
          current &&
          eligibleAccounts.some((account) => account.id === current)
        ) {
          return current;
        }

        return eligibleAccounts[0]?.id ?? null;
      });
    } catch (error) {
      setAccounts([]);
      setSelectedAccountId(null);
      setAccountsError(
        error instanceof Error
          ? error.message
          : "Your accounts could not be loaded.",
      );
    } finally {
      setAccountsLoading(false);
    }
  }, []);

  useEffect(() => {
    sessionStorage.removeItem(DRAFT_STORAGE_KEY);
    void loadAccounts();
  }, [loadAccounts]);

  function handleAmountChange(value: string): void {
    setAmount(normalizeAmountInput(value));
    setFormError(null);
    quoteState.clearQuote();
  }

  async function handleContinue(): Promise<void> {
    if (!selectedAccount) {
      setFormError("Select a valid source account.");
      return;
    }

    if (!methodsState.selectedMethodId) {
      setFormError("Select a withdrawal method.");
      return;
    }

    const numericAmount = Number(amount);
    const availableBalance = Number(selectedAccount.availableBalance);

    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      setFormError("Enter a valid withdrawal amount.");
      return;
    }

    if (numericAmount > availableBalance) {
      setFormError(
        "The withdrawal amount exceeds your available balance.",
      );
      return;
    }

    setFormError(null);

    const quote = await quoteState.createQuote({
      accountId: selectedAccount.id,
      methodId: methodsState.selectedMethodId,
      amount: numericAmount.toFixed(2),
      currency: selectedAccount.currency,
      destinationDetails: null,
    });

    if (!quote) {
      return;
    }

    sessionStorage.setItem(
      DRAFT_STORAGE_KEY,
      JSON.stringify(quote),
    );

    router.push("/withdraw/review");
  }

  return (
    <main className="mx-auto min-h-screen w-full max-w-[430px] bg-white pb-28 text-slate-950">
      <section className="space-y-7 px-5 pb-8 pt-5">
        <WithdrawHeader
          title="Withdraw Money"
          subtitle="Withdraw funds from your Novera account"
          backHref="/dashboard"
        />

        {accountsLoading ? (
          <div className="h-56 animate-pulse rounded-[24px] bg-gradient-to-br from-violet-200 to-blue-200" />
        ) : accountsError ? (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-5">
            <p className="text-sm font-medium text-red-700">
              {accountsError}
            </p>
            <button
              type="button"
              onClick={() => void loadAccounts()}
              className="mt-4 min-h-11 rounded-xl bg-red-600 px-4 text-sm font-bold text-white"
            >
              Try again
            </button>
          </div>
        ) : (
          <AccountSelector
            accounts={accounts}
            selectedAccountId={selectedAccountId}
            onChange={(accountId) => {
              setSelectedAccountId(accountId);
              setFormError(null);
              quoteState.clearQuote();
            }}
          />
        )}

        <AmountInput
          value={amount}
          currency={selectedAccount?.currency ?? "EUR"}
          onChange={handleAmountChange}
          error={formError}
          disabled={!selectedAccount}
        />

        <QuickAmounts
          value={amount}
          currencySymbol={
            selectedAccount?.currency === "EUR" ? "€" : ""
          }
          onChange={handleAmountChange}
        />

        <WithdrawMethodList
          methods={viewMethods}
          selectedMethodId={methodsState.selectedMethodId}
          onSelect={(methodId) => {
            methodsState.selectMethod(methodId);
            setFormError(null);
            quoteState.clearQuote();
          }}
          loading={methodsState.loading}
          error={methodsState.error}
        />

        <SecurityBanner />

        {quoteState.error ? (
          <p
            role="alert"
            className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700"
          >
            {quoteState.error}
          </p>
        ) : null}

        <ContinueButton
          loading={quoteState.loading}
          disabled={
            accountsLoading ||
            !selectedAccount ||
            !methodsState.selectedMethodId ||
            methodsState.loading
          }
          onClick={() => void handleContinue()}
        />
      </section>
    </main>
  );
}
