"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useRouter } from "next/navigation";

import AccountCard from "@/components/add-money/account-card";
import AddMoneyErrorState from "@/components/add-money/error-state";
import AddMoneyHeader from "@/components/add-money/add-money-header";
import AddMoneyLoadingState from "@/components/add-money/loading-state";
import AmountInWords from "@/components/add-money/amount-in-words";
import AmountInput from "@/components/add-money/amount-input";
import ContinueButton from "@/components/add-money/continue-button";
import PaymentMethodList from "@/components/add-money/payment-method-list";
import SecurityBanner from "@/components/add-money/security-banner";
import {
  useCreateDeposit,
} from "@/hooks/deposits/use-create-deposit";
import {
  useDepositMethods,
} from "@/hooks/deposits/use-deposit-methods";
import type {
  DepositMethod,
} from "@/lib/deposits/enums";
import type {
  DepositPaymentMethod,
} from "@/types/deposit-method";

type AccountOption = {
  id: string;
  publicId: string;
  displayName: string;
  iban: string | null;
  availableBalance: number;
  currency: "EUR";
};

type AccountsResponse = {
  success?: boolean;
  message?: string;
  accounts?: Array<{
    id: string;
    publicId: string;
    displayName?: string | null;
    iban?: string | null;
    availableBalance:
      | number
      | string;
    currency: string;
  }>;
};

function normalizeAmount(
  value: string,
): number {
  const normalized = value
    .trim()
    .replace(",", ".");

  const parsed = Number(normalized);

  return Number.isFinite(parsed)
    ? parsed
    : 0;
}

function normalizeAccounts(
  payload: AccountsResponse | null,
): AccountOption[] {
  return (payload?.accounts ?? [])
    .filter(
      (account) =>
        account.currency === "EUR",
    )
    .map((account) => ({
      id: account.id,
      publicId: account.publicId,
      displayName:
        account.displayName?.trim() ||
        "Novera EUR Account",
      iban: account.iban ?? null,
      availableBalance: Number(
        account.availableBalance,
      ),
      currency: "EUR" as const,
    }));
}

export default function AddMoneyPage() {
  const router = useRouter();

  const {
    methods,
    loading: methodsLoading,
    error: methodsError,
    refresh: refreshMethods,
  } = useDepositMethods();

  const {
    loading: creating,
    error: createError,
    fieldErrors,
    createDeposit,
  } = useCreateDeposit();

  const [accounts, setAccounts] =
    useState<AccountOption[]>([]);

  const [accountLoading, setAccountLoading] =
    useState(true);

  const [accountError, setAccountError] =
    useState<string | null>(null);

  const [selectedAccountId, setSelectedAccountId] =
    useState<string | null>(null);

  const [selectedMethod, setSelectedMethod] =
    useState<DepositPaymentMethod | null>(
      null,
    );

  const [amount, setAmount] =
    useState("");

  const parsedAmount = useMemo(
    () => normalizeAmount(amount),
    [amount],
  );

  const loadAccounts = useCallback(
    async (): Promise<void> => {
      try {
        setAccountLoading(true);
        setAccountError(null);

        const response = await fetch(
          "/api/accounts?currency=EUR",
          {
            method: "GET",
            credentials: "include",
            cache: "no-store",
            headers: {
              Accept: "application/json",
            },
          },
        );

        const payload =
          (await response
            .json()
            .catch(() => null)) as
            | AccountsResponse
            | null;

        if (
          !response.ok ||
          !payload?.success
        ) {
          throw new Error(
            payload?.message ||
              "Your EUR account could not be loaded.",
          );
        }

        const normalized =
          normalizeAccounts(payload);

        setAccounts(normalized);

        setSelectedAccountId(
          normalized[0]?.id ?? null,
        );
      } catch (requestError: unknown) {
        setAccounts([]);
        setSelectedAccountId(null);

        setAccountError(
          requestError instanceof Error
            ? requestError.message
            : "Your EUR account could not be loaded.",
        );
      } finally {
        setAccountLoading(false);
      }
    },
    [],
  );

  useEffect(() => {
    void loadAccounts();
  }, [loadAccounts]);

  const selectedAccount =
    accounts.find(
      (account) =>
        account.id ===
        selectedAccountId,
    ) ?? null;

  const amountError =
    fieldErrors.amount?.[0] ??
    (amount &&
    parsedAmount <= 0
      ? "Enter a valid amount greater than zero."
      : null);

  const canContinue =
    Boolean(
      selectedAccount &&
        selectedMethod &&
        parsedAmount > 0,
    );

  async function handleContinue(): Promise<void> {
    if (
      !selectedAccount ||
      !selectedMethod ||
      parsedAmount <= 0
    ) {
      return;
    }

    const deposit =
      await createDeposit({
        accountId:
          selectedAccount.id,
        method:
          selectedMethod.method as DepositMethod,
        amount: parsedAmount,
        currency: "EUR",
      });

    if (!deposit) {
      return;
    }

    router.push(
      `/add-money/instructions/${encodeURIComponent(
        deposit.publicId,
      )}`,
    );
  }

  if (
    methodsLoading ||
    accountLoading
  ) {
    return (
      <>
        <AddMoneyHeader />

        <div className="px-4 pb-8">
          <AddMoneyLoadingState />
        </div>
      </>
    );
  }

  return (
    <>
      <AddMoneyHeader
        onHelp={() =>
          router.push("/help")
        }
      />

      <div className="space-y-5 px-4 pb-8">
        {accountError ? (
          <AddMoneyErrorState
            title="EUR account unavailable"
            message={accountError}
            onRetry={() => {
              void loadAccounts();
            }}
          />
        ) : selectedAccount ? (
          <AccountCard
            displayName={
              selectedAccount.displayName
            }
            iban={selectedAccount.iban}
            availableBalance={
              selectedAccount.availableBalance
            }
          />
        ) : (
          <AddMoneyErrorState
            title="No EUR account available"
            message="An active EUR account is required before you can add money."
          />
        )}

        <section className="rounded-[24px] border border-slate-200 bg-white p-5 shadow-sm">
          <AmountInput
            value={amount}
            onChange={setAmount}
            error={amountError}
            disabled={creating}
          />

          <AmountInWords
            amount={parsedAmount}
          />
        </section>

        {methodsError ? (
          <AddMoneyErrorState
            title="Payment methods unavailable"
            message={methodsError}
            onRetry={() => {
              void refreshMethods();
            }}
          />
        ) : methods.length === 0 ? (
          <AddMoneyErrorState
            title="No payment method available"
            message="No deposit payment method is currently enabled."
          />
        ) : (
          <PaymentMethodList
            methods={methods}
            selectedMethod={
              selectedMethod?.method ??
              null
            }
            onSelect={setSelectedMethod}
          />
        )}

        <SecurityBanner />

        {createError ? (
          <AddMoneyErrorState
            title="Deposit not created"
            message={createError}
          />
        ) : null}

        <ContinueButton
          disabled={!canContinue}
          loading={creating}
          onClick={() => {
            void handleContinue();
          }}
        />

        <p className="text-center text-[11px] leading-5 text-slate-400">
          Deposits are reviewed before funds are credited to your account.
        </p>
      </div>
    </>
  );
}
