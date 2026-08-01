"use client";

import {
  Loader2,
  ShieldCheck,
} from "lucide-react";
import type {
  FormEvent,
} from "react";
import {
  useCallback,
  useRef,
} from "react";

import CardholderNameField from "@/components/cards/order/cardholder-name-field";
import DeliveryAddressForm from "@/components/cards/order/delivery-address-form";
import PhysicalCardAccountSelector, {
  type PhysicalCardAccountOption,
} from "@/components/cards/order/physical-card-account-selector";
import PhysicalCardTypeSelector from "@/components/cards/order/physical-card-type-selector";
import type {
  PhysicalCardProduct,
} from "@/components/cards/order/physical-card-product-card";
import ShippingMethodSelector from "@/components/cards/order/shipping-method-selector";
import type {
  ShippingMethodOption,
} from "@/components/cards/order/shipping-method-item";
import {
  useCardOrderForm,
  type PhysicalCardOrderFormValues,
} from "@/hooks/cards/use-card-order-form";

type PhysicalCardOrderFormProps =
  Readonly<{
    products: PhysicalCardProduct[];
    accounts: PhysicalCardAccountOption[];
    shippingMethods: ShippingMethodOption[];

    initialValues?: Partial<
      PhysicalCardOrderFormValues
    >;

    submitting?: boolean;
    serverError?: string | null;

    onSubmit: (
      values: PhysicalCardOrderFormValues,
    ) => Promise<void> | void;
  }>;

type FieldErrorProps =
  Readonly<{
    id: string;
    message?: string | null;
    visible: boolean;
  }>;

function FieldError({
  id,
  message,
  visible,
}: FieldErrorProps) {
  return (
    <div
      id={id}
      aria-live="polite"
      aria-atomic="true"
      className={
        visible && message
          ? "block"
          : "hidden"
      }
    >
      <p className="text-xs font-medium text-rose-600">
        {message ?? ""}
      </p>
    </div>
  );
}

export default function PhysicalCardOrderForm({
  products,
  accounts,
  shippingMethods,
  initialValues,
  submitting = false,
  serverError = null,
  onSubmit,
}: PhysicalCardOrderFormProps) {
  const {
    values,
    touched,
    errors,
    isValid,
    updateField,
    markTouched,
    markAllTouched,
  } = useCardOrderForm({
    initialValues,
  });

  const submitInProgressRef =
    useRef(false);

  const handleSubmit =
    useCallback(
      async (
        event: FormEvent<HTMLFormElement>,
      ): Promise<void> => {
        event.preventDefault();

        if (
          submitting ||
          submitInProgressRef.current
        ) {
          return;
        }

        if (!isValid) {
          markAllTouched();
          return;
        }

        submitInProgressRef.current =
          true;

        try {
          await onSubmit({
            ...values,
          });
        } finally {
          submitInProgressRef.current =
            false;
        }
      },
      [
        isValid,
        markAllTouched,
        onSubmit,
        submitting,
        values,
      ],
    );

  const productErrorVisible =
    Boolean(
      touched.productId &&
        errors.productId,
    );

  const accountErrorVisible =
    Boolean(
      touched.accountId &&
        errors.accountId,
    );

  const shippingErrorVisible =
    Boolean(
      touched.shippingMethodId &&
        errors.shippingMethodId,
    );

  const termsErrorVisible =
    Boolean(
      touched.termsAccepted &&
        errors.termsAccepted,
    );

  const serverErrorVisible =
    Boolean(
      serverError?.trim(),
    );

  return (
    <form
      onSubmit={(event) => {
        void handleSubmit(event);
      }}
      className="space-y-5"
      noValidate
      aria-busy={submitting}
      translate="no"
      data-no-translation="true"
    >
      <div className="space-y-2">
        <PhysicalCardTypeSelector
          products={products}
          selectedProductId={
            values.productId
          }
          disabled={submitting}
          onSelect={(productId) => {
            updateField(
              "productId",
              productId,
            );
          }}
        />

        <FieldError
          id="physical-card-product-error"
          message={errors.productId}
          visible={
            productErrorVisible
          }
        />
      </div>

      <div className="space-y-2">
        <PhysicalCardAccountSelector
          accounts={accounts}
          selectedAccountId={
            values.accountId
          }
          disabled={submitting}
          onSelect={(accountId) => {
            updateField(
              "accountId",
              accountId,
            );
          }}
        />

        <FieldError
          id="physical-card-account-error"
          message={errors.accountId}
          visible={
            accountErrorVisible
          }
        />
      </div>

      <section
        aria-labelledby="cardholder-name-section-title"
        className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm"
      >
        <h2
          id="cardholder-name-section-title"
          className="sr-only"
        >
          Cardholder name
        </h2>

        <CardholderNameField
          value={
            values.cardholderName
          }
          error={
            touched.cardholderName
              ? errors.cardholderName
              : null
          }
          disabled={submitting}
          onChange={(value) => {
            updateField(
              "cardholderName",
              value,
            );
          }}
          onBlur={() => {
            markTouched(
              "cardholderName",
            );
          }}
        />
      </section>

      <DeliveryAddressForm
        values={{
          addressLine1:
            values.addressLine1,

          addressLine2:
            values.addressLine2,

          city:
            values.city,

          stateOrRegion:
            values.stateOrRegion,

          postalCode:
            values.postalCode,

          countryCode:
            values.countryCode,

          phone:
            values.phone,
        }}
        errors={{
          addressLine1:
            touched.addressLine1
              ? errors.addressLine1
              : undefined,

          addressLine2:
            touched.addressLine2
              ? errors.addressLine2
              : undefined,

          city:
            touched.city
              ? errors.city
              : undefined,

          stateOrRegion:
            touched.stateOrRegion
              ? errors.stateOrRegion
              : undefined,

          postalCode:
            touched.postalCode
              ? errors.postalCode
              : undefined,

          countryCode:
            touched.countryCode
              ? errors.countryCode
              : undefined,

          phone:
            touched.phone
              ? errors.phone
              : undefined,
        }}
        disabled={submitting}
        onBlur={(key) => {
          markTouched(key);
        }}
        onChange={(
          key,
          value,
        ) => {
          updateField(
            key,
            value,
          );
        }}
      />

      <div className="space-y-2">
        <ShippingMethodSelector
          methods={
            shippingMethods
          }
          selectedMethodId={
            values.shippingMethodId
          }
          disabled={submitting}
          onSelect={(
            shippingMethodId,
          ) => {
            updateField(
              "shippingMethodId",
              shippingMethodId,
            );
          }}
        />

        <FieldError
          id="physical-card-shipping-error"
          message={
            errors.shippingMethodId
          }
          visible={
            shippingErrorVisible
          }
        />
      </div>

      <div className="space-y-2">
        <label
          htmlFor="physical-card-terms"
          className={[
            "flex items-start gap-3 rounded-2xl border bg-white p-4 transition",
            submitting
              ? "cursor-not-allowed opacity-70"
              : "cursor-pointer hover:border-violet-200",
            termsErrorVisible
              ? "border-rose-300"
              : "border-slate-200",
          ].join(" ")}
        >
          <input
            id="physical-card-terms"
            name="termsAccepted"
            type="checkbox"
            checked={
              values.termsAccepted
            }
            disabled={submitting}
            aria-invalid={
              termsErrorVisible
            }
            aria-describedby={
              termsErrorVisible
                ? "physical-card-terms-error"
                : undefined
            }
            onBlur={() => {
              markTouched(
                "termsAccepted",
              );
            }}
            onChange={(event) => {
              updateField(
                "termsAccepted",
                event.currentTarget
                  .checked,
              );
            }}
            className="mt-1 size-4 shrink-0 rounded border-slate-300 text-violet-600 focus:ring-violet-500 disabled:cursor-not-allowed"
          />

          <span className="text-sm leading-6 text-slate-600">
            I confirm that the delivery
            information is correct and I
            accept the physical card
            terms.
          </span>
        </label>

        <FieldError
          id="physical-card-terms-error"
          message={
            errors.termsAccepted
          }
          visible={
            termsErrorVisible
          }
        />
      </div>

      <div
        aria-live="assertive"
        aria-atomic="true"
        className={
          serverErrorVisible
            ? "block"
            : "hidden"
        }
      >
        <div
          role="alert"
          className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium leading-6 text-rose-700"
        >
          {serverError ?? ""}
        </div>
      </div>

      <div className="flex gap-3 rounded-2xl bg-emerald-50 p-4 text-emerald-800">
        <ShieldCheck
          className="mt-0.5 size-5 shrink-0"
          aria-hidden="true"
        />

        <p className="text-xs leading-5">
          Your delivery and account
          information is protected and
          will only be used to process
          your card request.
        </p>
      </div>

      <button
        type="submit"
        disabled={submitting}
        aria-disabled={submitting}
        aria-busy={submitting}
        className="inline-flex min-h-14 w-full items-center justify-center rounded-2xl bg-gradient-to-r from-blue-600 to-violet-600 px-5 text-base font-bold text-white shadow-lg transition hover:brightness-105 focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
      >
        <span className="relative flex items-center justify-center gap-2">
          <span
            aria-hidden="true"
            className="flex size-5 shrink-0 items-center justify-center"
          >
            <Loader2
              className={[
                "size-5",
                submitting
                  ? "visible animate-spin"
                  : "invisible",
              ].join(" ")}
            />
          </span>

          <span>
            {submitting
              ? "Preparing review..."
              : "Review order"}
          </span>
        </span>
      </button>
    </form>
  );
}