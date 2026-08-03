"use client";

import {
  useCallback,
  useEffect,
  useState,
} from "react";

import AdminPageHeader from "@/components/admin/admin-page-header";
import BankSettingsForm from "@/components/admin/payment-settings/bank-settings-form";
import type {
  BankPaymentSettingsFormValue,
} from "@/components/admin/payment-settings/bank-settings-form";
import CryptoSettingsForm from "@/components/admin/payment-settings/crypto-settings-form";
import type {
  CryptoPaymentSettingsFormValue,
} from "@/components/admin/payment-settings/crypto-settings-form";
import SettingsSection from "@/components/admin/payment-settings/settings-section";

type BankSettingApi = {
  method: "BANK_TRANSFER";
  paymentMethodId: string;
  paymentMethodPublicId: string;
  code: string;
  displayName: string;
  enabled: boolean;
  bankName: string;
  accountHolderName: string;
  iban: string;
  bic: string;
  processingTime: string;
  updatedAt: string;
};

type CryptoSettingApi = {
  method: "CRYPTO_USDT_TRC20";
  paymentMethodId: string;
  paymentMethodPublicId: string;
  code: string;
  displayName: string;
  enabled: boolean;
  network: string;
  walletAddress: string;
  confirmationTime: string;
  updatedAt: string;
};

type PaymentSettingsResponse = {
  success: boolean;
  message?: string;
  code?: string;

  settings?: {
    bank: BankSettingApi | null;
    crypto: CryptoSettingApi | null;
  };
};

type PaymentSettingsUpdateResponse = {
  success: boolean;
  message?: string;
  code?: string;

  fieldErrors?: Record<
    string,
    string[] | undefined
  >;
};

const EMPTY_BANK_FORM: BankPaymentSettingsFormValue = {
  enabled: false,
  bankName: "",
  accountHolderName: "",
  iban: "",
  bic: "",
  processingTime: "",
};

const EMPTY_CRYPTO_FORM: CryptoPaymentSettingsFormValue = {
  enabled: false,
  network: "TRC20",
  walletAddress: "",
  confirmationTime: "",
};

function toBankForm(
  setting: BankSettingApi | null,
): BankPaymentSettingsFormValue {
  if (!setting) {
    return {
      ...EMPTY_BANK_FORM,
    };
  }

  return {
    enabled: Boolean(
      setting.enabled,
    ),

    bankName:
      setting.bankName ?? "",

    accountHolderName:
      setting.accountHolderName ?? "",

    iban:
      setting.iban ?? "",

    bic:
      setting.bic ?? "",

    processingTime:
      setting.processingTime ?? "",
  };
}

function toCryptoForm(
  setting: CryptoSettingApi | null,
): CryptoPaymentSettingsFormValue {
  if (!setting) {
    return {
      ...EMPTY_CRYPTO_FORM,
    };
  }

  return {
    enabled: Boolean(
      setting.enabled,
    ),

    network: "TRC20",

    walletAddress:
      setting.walletAddress ?? "",

    confirmationTime:
      setting.confirmationTime ?? "",
  };
}

function normalizeFieldErrors(
  fieldErrors:
    | Record<
        string,
        string[] | undefined
      >
    | undefined,
): Record<string, string> {
  if (!fieldErrors) {
    return {};
  }

  return Object.fromEntries(
    Object.entries(
      fieldErrors,
    )
      .map(
        ([
          fieldName,
          messages,
        ]) => [
          fieldName,
          messages?.[0] ?? "",
        ],
      )
      .filter(
        ([, message]) =>
          Boolean(message),
      ),
  );
}

function PaymentSettingsSkeleton() {
  return (
    <div
      aria-label="Loading payment settings"
      className="space-y-6"
    >
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {Array.from({
          length: 3,
        }).map((_, index) => (
          <div
            key={index}
            className="h-28 animate-pulse rounded-3xl border border-slate-200 bg-white"
          />
        ))}
      </section>

      {Array.from({
        length: 2,
      }).map(
        (_, sectionIndex) => (
          <section
            key={sectionIndex}
            className="rounded-[26px] border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
          >
            <div className="h-6 w-52 animate-pulse rounded-lg bg-slate-200" />

            <div className="mt-3 h-4 w-full max-w-lg animate-pulse rounded-lg bg-slate-100" />

            <div className="mt-6 h-7 w-48 animate-pulse rounded-full bg-slate-100" />

            <div className="mt-6 grid gap-5 md:grid-cols-2">
              {Array.from({
                length:
                  sectionIndex === 0
                    ? 4
                    : 2,
              }).map(
                (
                  _,
                  fieldIndex,
                ) => (
                  <div
                    key={fieldIndex}
                    className="h-12 animate-pulse rounded-2xl bg-slate-100"
                  />
                ),
              )}
            </div>

            <div className="mt-5 h-12 animate-pulse rounded-2xl bg-slate-100" />

            <div className="mt-6 flex justify-end border-t border-slate-100 pt-5">
              <div className="h-12 w-48 animate-pulse rounded-2xl bg-slate-200" />
            </div>
          </section>
        ),
      )}
    </div>
  );
}

export default function PaymentSettingsPage() {
  const [
    mounted,
    setMounted,
  ] = useState(false);

  const [
    bankForm,
    setBankForm,
  ] =
    useState<BankPaymentSettingsFormValue>(
      {
        ...EMPTY_BANK_FORM,
      },
    );

  const [
    cryptoForm,
    setCryptoForm,
  ] =
    useState<CryptoPaymentSettingsFormValue>(
      {
        ...EMPTY_CRYPTO_FORM,
      },
    );

  const [
    loading,
    setLoading,
  ] = useState(true);

  const [
    savingBank,
    setSavingBank,
  ] = useState(false);

  const [
    savingCrypto,
    setSavingCrypto,
  ] = useState(false);

  const [
    error,
    setError,
  ] = useState<string | null>(
    null,
  );

  const [
    successMessage,
    setSuccessMessage,
  ] = useState<string | null>(
    null,
  );

  const [
    bankErrors,
    setBankErrors,
  ] = useState<
    Record<string, string>
  >({});

  const [
    cryptoErrors,
    setCryptoErrors,
  ] = useState<
    Record<string, string>
  >({});

  const loadSettings =
    useCallback(
      async (): Promise<void> => {
        try {
          setLoading(true);
          setError(null);

          const response =
            await fetch(
              "/api/admin/payment-settings",
              {
                method: "GET",

                credentials:
                  "include",

                cache:
                  "no-store",

                headers: {
                  Accept:
                    "application/json",
                },
              },
            );

          const payload =
            (await response
              .json()
              .catch(
                () => null,
              )) as
              | PaymentSettingsResponse
              | null;

          if (
            !response.ok ||
            !payload?.success ||
            !payload.settings
          ) {
            throw new Error(
              payload?.message ||
                "Payment settings could not be loaded.",
            );
          }

          setBankForm(
            toBankForm(
              payload.settings.bank,
            ),
          );

          setCryptoForm(
            toCryptoForm(
              payload.settings.crypto,
            ),
          );
        } catch (
          requestError: unknown
        ) {
          setError(
            requestError instanceof
              Error
              ? requestError.message
              : "Payment settings could not be loaded.",
          );
        } finally {
          setLoading(false);
        }
      },
      [],
    );

  useEffect(() => {
    setMounted(true);

    void loadSettings();
  }, [
    loadSettings,
  ]);

  const pageBusy =
    !mounted ||
    loading ||
    savingBank ||
    savingCrypto;

  async function saveBank(): Promise<void> {
    if (
      pageBusy ||
      savingBank
    ) {
      return;
    }

    try {
      setSavingBank(true);
      setError(null);
      setSuccessMessage(null);
      setBankErrors({});

      const response =
        await fetch(
          "/api/admin/payment-settings",
          {
            method: "PUT",

            credentials:
              "include",

            headers: {
              "Content-Type":
                "application/json",

              Accept:
                "application/json",
            },

            body:
              JSON.stringify({
                method:
                  "BANK_TRANSFER",

                enabled:
                  bankForm.enabled,

                bankName:
                  bankForm.bankName,

                accountHolderName:
                  bankForm.accountHolderName,

                iban:
                  bankForm.iban,

                bic:
                  bankForm.bic,

                processingTime:
                  bankForm.processingTime,
              }),
          },
        );

      const payload =
        (await response
          .json()
          .catch(
            () => null,
          )) as
          | PaymentSettingsUpdateResponse
          | null;

      if (
        !response.ok ||
        !payload?.success
      ) {
        setBankErrors(
          normalizeFieldErrors(
            payload?.fieldErrors,
          ),
        );

        throw new Error(
          payload?.message ||
            "Bank transfer settings could not be saved.",
        );
      }

      setSuccessMessage(
        payload.message ||
          "Bank transfer settings were saved successfully.",
      );

      await loadSettings();
    } catch (
      requestError: unknown
    ) {
      setError(
        requestError instanceof
          Error
          ? requestError.message
          : "Bank transfer settings could not be saved.",
      );
    } finally {
      setSavingBank(false);
    }
  }

  async function saveCrypto(): Promise<void> {
    if (
      pageBusy ||
      savingCrypto
    ) {
      return;
    }

    try {
      setSavingCrypto(true);
      setError(null);
      setSuccessMessage(null);
      setCryptoErrors({});

      const response =
        await fetch(
          "/api/admin/payment-settings",
          {
            method: "PUT",

            credentials:
              "include",

            headers: {
              "Content-Type":
                "application/json",

              Accept:
                "application/json",
            },

            body:
              JSON.stringify({
                method:
                  "CRYPTO_USDT_TRC20",

                enabled:
                  cryptoForm.enabled,

                network:
                  "TRC20",

                walletAddress:
                  cryptoForm.walletAddress,

                confirmationTime:
                  cryptoForm.confirmationTime,
              }),
          },
        );

      const payload =
        (await response
          .json()
          .catch(
            () => null,
          )) as
          | PaymentSettingsUpdateResponse
          | null;

      if (
        !response.ok ||
        !payload?.success
      ) {
        setCryptoErrors(
          normalizeFieldErrors(
            payload?.fieldErrors,
          ),
        );

        throw new Error(
          payload?.message ||
            "Crypto settings could not be saved.",
        );
      }

      setSuccessMessage(
        payload.message ||
          "Crypto settings were saved successfully.",
      );

      await loadSettings();
    } catch (
      requestError: unknown
    ) {
      setError(
        requestError instanceof
          Error
          ? requestError.message
          : "Crypto settings could not be saved.",
      );
    } finally {
      setSavingCrypto(false);
    }
  }

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Payment Settings"
        description="Manage the active EUR bank transfer and USDT TRC20 payment details displayed to customers."
      />

      {!mounted ||
      loading ? (
        <PaymentSettingsSkeleton />
      ) : (
        <>
          {error ? (
            <div
              role="alert"
              className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700"
            >
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <p>
                  {error}
                </p>

                <button
                  type="button"
                  disabled={pageBusy}
                  onClick={() => {
                    void loadSettings();
                  }}
                  className="inline-flex min-h-10 shrink-0 items-center justify-center rounded-xl border border-red-200 bg-white px-4 text-xs font-black text-red-700 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Try Again
                </button>
              </div>
            </div>
          ) : null}

          {successMessage ? (
            <div
              role="status"
              className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-700"
            >
              {
                successMessage
              }
            </div>
          ) : null}

          <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
              <p className="text-sm font-medium text-slate-500">
                Bank Transfer
              </p>

              <p className="mt-2 text-2xl font-bold tracking-tight text-slate-950">
                {bankForm.enabled
                  ? "Enabled"
                  : "Disabled"}
              </p>
            </div>

            <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
              <p className="text-sm font-medium text-slate-500">
                Crypto USDT
              </p>

              <p className="mt-2 text-2xl font-bold tracking-tight text-slate-950">
                {cryptoForm.enabled
                  ? "Enabled"
                  : "Disabled"}
              </p>
            </div>

            <div className="rounded-3xl border border-violet-200 bg-violet-50 p-5">
              <p className="text-sm font-medium text-violet-700">
                Supported Currency
              </p>

              <p className="mt-2 text-2xl font-bold tracking-tight text-violet-950">
                EUR
              </p>
            </div>
          </section>

          <SettingsSection
            title="Bank Transfer"
            description="Configure the official EUR bank account displayed to customers."
          >
            <BankSettingsForm
              value={bankForm}
              onChange={
                setBankForm
              }
              onSubmit={
                saveBank
              }
              loading={
                savingBank
              }
              disabled={
                pageBusy
              }
              errors={
                bankErrors
              }
            />
          </SettingsSection>

          <SettingsSection
            title="Crypto USDT (TRC20)"
            description="Configure the active USDT TRC20 wallet displayed to customers."
          >
            <CryptoSettingsForm
              value={
                cryptoForm
              }
              onChange={
                setCryptoForm
              }
              onSubmit={
                saveCrypto
              }
              loading={
                savingCrypto
              }
              disabled={
                pageBusy
              }
              errors={
                cryptoErrors
              }
            />
          </SettingsSection>
        </>
      )}
    </div>
  );
}