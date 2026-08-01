"use client";

import {
  Globe2,
  Landmark,
  ShoppingBag,
  Wifi,
} from "lucide-react";

import CardChannelToggle from "@/components/cards/controls/card-channel-toggle";
import type {
  CardSettingsValues,
} from "@/hooks/cards/use-card-settings";

type CardPaymentControlsProps = Readonly<{
  settings: CardSettingsValues;
  disabled?: boolean;
  onChange: <
    TKey extends keyof CardSettingsValues,
  >(
    key: TKey,
    value: CardSettingsValues[TKey],
  ) => void;
}>;

export default function CardPaymentControls({
  settings,
  disabled = false,
  onChange,
}: CardPaymentControlsProps) {
  return (
    <section
      aria-labelledby="card-payment-controls-title"
      className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm"
    >
      <div>
        <h2
          id="card-payment-controls-title"
          className="text-lg font-bold text-slate-950"
        >
          Payment Controls
        </h2>

        <p className="mt-1 text-sm leading-6 text-slate-500">
          Choose where and how this card can be used.
        </p>
      </div>

      <div className="mt-5 space-y-3">
        <CardChannelToggle
          label="Online payments"
          description="Allow purchases on websites and mobile applications."
          checked={
            settings.onlinePaymentsEnabled
          }
          disabled={disabled}
          icon={ShoppingBag}
          onChange={(checked) =>
            onChange(
              "onlinePaymentsEnabled",
              checked,
            )
          }
        />

        <CardChannelToggle
          label="Contactless payments"
          description="Allow tap-to-pay transactions at compatible payment terminals."
          checked={
            settings.contactlessEnabled
          }
          disabled={disabled}
          icon={Wifi}
          onChange={(checked) =>
            onChange(
              "contactlessEnabled",
              checked,
            )
          }
        />

        <CardChannelToggle
          label="ATM withdrawals"
          description="Allow cash withdrawals from supported ATMs."
          checked={
            settings.atmWithdrawalsEnabled
          }
          disabled={disabled}
          icon={Landmark}
          onChange={(checked) =>
            onChange(
              "atmWithdrawalsEnabled",
              checked,
            )
          }
        />

        <CardChannelToggle
          label="International payments"
          description="Allow card transactions outside your home country."
          checked={
            settings.internationalPaymentsEnabled
          }
          disabled={disabled}
          icon={Globe2}
          onChange={(checked) =>
            onChange(
              "internationalPaymentsEnabled",
              checked,
            )
          }
        />
      </div>
    </section>
  );
}