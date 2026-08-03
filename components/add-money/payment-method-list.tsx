import PaymentMethodCard from "@/components/add-money/payment-method-card";
import type {
  DepositPaymentMethod,
} from "@/types/deposit-method";
import type {
  DepositMethod,
} from "@/lib/deposits/enums";

type PaymentMethodListProps = {
  methods: DepositPaymentMethod[];
  selectedMethod: DepositMethod | null;
  onSelect: (
    method: DepositPaymentMethod,
  ) => void;
};

export default function PaymentMethodList({
  methods,
  selectedMethod,
  onSelect,
}: PaymentMethodListProps) {
  return (
    <section aria-labelledby="payment-method-title">
      <h2
        id="payment-method-title"
        className="text-sm font-black text-slate-950"
      >
        Choose Payment Method
      </h2>

      <div className="mt-3 space-y-3">
        {methods.map((method) => (
          <PaymentMethodCard
            key={method.paymentMethodId}
            method={method}
            selected={
              selectedMethod ===
              method.method
            }
            onSelect={() =>
              onSelect(method)
            }
          />
        ))}
      </div>
    </section>
  );
}
