"use client";

export type DeliveryAddressValues = {
  addressLine1: string;
  addressLine2: string;
  city: string;
  stateOrRegion: string;
  postalCode: string;
  countryCode: string;
  phone: string;
};

type DeliveryAddressErrors = Partial<
  Record<keyof DeliveryAddressValues, string>
>;

type DeliveryAddressFormProps = Readonly<{
  values: DeliveryAddressValues;
  errors?: DeliveryAddressErrors;
  disabled?: boolean;
  onChange: <
    TKey extends keyof DeliveryAddressValues,
  >(
    key: TKey,
    value: DeliveryAddressValues[TKey],
  ) => void;
  onBlur?: (
    key: keyof DeliveryAddressValues,
  ) => void;
}>;

function Field({
  id,
  label,
  value,
  placeholder,
  autoComplete,
  error,
  disabled,
  onChange,
  onBlur,
}: Readonly<{
  id: string;
  label: string;
  value: string;
  placeholder: string;
  autoComplete?: string;
  error?: string;
  disabled: boolean;
  onChange: (value: string) => void;
  onBlur?: () => void;
}>) {
  return (
    <div>
      <label
        htmlFor={id}
        className="block text-sm font-bold text-slate-900"
      >
        {label}
      </label>

      <input
        id={id}
        type="text"
        value={value}
        disabled={disabled}
        placeholder={placeholder}
        autoComplete={autoComplete}
        aria-invalid={Boolean(error)}
        aria-describedby={
          error ? `${id}-error` : undefined
        }
        onBlur={onBlur}
        onChange={(event) =>
          onChange(event.target.value)
        }
        className={[
          "mt-2 min-h-13 w-full rounded-2xl border bg-white px-4 text-sm text-slate-950 outline-none transition",
          error
            ? "border-rose-300 focus:border-rose-400 focus:ring-4 focus:ring-rose-100"
            : "border-slate-200 focus:border-violet-400 focus:ring-4 focus:ring-violet-100",
          disabled
            ? "cursor-not-allowed bg-slate-100 text-slate-400"
            : "",
        ].join(" ")}
      />

      {error ? (
        <p
          id={`${id}-error`}
          className="mt-2 text-xs font-medium text-rose-600"
        >
          {error}
        </p>
      ) : null}
    </div>
  );
}

export default function DeliveryAddressForm({
  values,
  errors = {},
  disabled = false,
  onChange,
  onBlur,
}: DeliveryAddressFormProps) {
  return (
    <section
      aria-labelledby="delivery-address-title"
      className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm"
    >
      <div>
        <h2
          id="delivery-address-title"
          className="text-lg font-bold text-slate-950"
        >
          Delivery address
        </h2>

        <p className="mt-1 text-sm leading-6 text-slate-500">
          Your physical card will be delivered to this address.
        </p>
      </div>

      <div className="mt-6 grid gap-5">
        <Field
          id="address-line-1"
          label="Address line 1"
          value={values.addressLine1}
          placeholder="Street and house number"
          autoComplete="address-line1"
          error={errors.addressLine1}
          disabled={disabled}
          onChange={(value) =>
            onChange("addressLine1", value)
          }
          onBlur={() => onBlur?.("addressLine1")}
        />

        <Field
          id="address-line-2"
          label="Address line 2"
          value={values.addressLine2}
          placeholder="Apartment, suite or building (optional)"
          autoComplete="address-line2"
          error={errors.addressLine2}
          disabled={disabled}
          onChange={(value) =>
            onChange("addressLine2", value)
          }
          onBlur={() => onBlur?.("addressLine2")}
        />

        <div className="grid grid-cols-2 gap-4">
          <Field
            id="city"
            label="City"
            value={values.city}
            placeholder="Berlin"
            autoComplete="address-level2"
            error={errors.city}
            disabled={disabled}
            onChange={(value) =>
              onChange("city", value)
            }
            onBlur={() => onBlur?.("city")}
          />

          <Field
            id="postal-code"
            label="Postal code"
            value={values.postalCode}
            placeholder="10115"
            autoComplete="postal-code"
            error={errors.postalCode}
            disabled={disabled}
            onChange={(value) =>
              onChange("postalCode", value)
            }
            onBlur={() => onBlur?.("postalCode")}
          />
        </div>

        <Field
          id="state-region"
          label="State or region"
          value={values.stateOrRegion}
          placeholder="Berlin"
          autoComplete="address-level1"
          error={errors.stateOrRegion}
          disabled={disabled}
          onChange={(value) =>
            onChange("stateOrRegion", value)
          }
          onBlur={() => onBlur?.("stateOrRegion")}
        />

        <div className="grid grid-cols-2 gap-4">
          <Field
            id="country-code"
            label="Country code"
            value={values.countryCode}
            placeholder="DE"
            autoComplete="country"
            error={errors.countryCode}
            disabled={disabled}
            onChange={(value) =>
              onChange(
                "countryCode",
                value
                  .replace(/[^a-zA-Z]/g, "")
                  .slice(0, 2)
                  .toUpperCase(),
              )
            }
            onBlur={() => onBlur?.("countryCode")}
          />

          <Field
            id="delivery-phone"
            label="Phone"
            value={values.phone}
            placeholder="+49..."
            autoComplete="tel"
            error={errors.phone}
            disabled={disabled}
            onChange={(value) =>
              onChange(
                "phone",
                value.replace(/[^\d+ ()-]/g, ""),
              )
            }
            onBlur={() => onBlur?.("phone")}
          />
        </div>
      </div>
    </section>
  );
}
