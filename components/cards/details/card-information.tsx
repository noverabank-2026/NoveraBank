type CardInformationProps = Readonly<{
  cardType: string;
  network: string;
  status: string;
  expiry: string;
  cardholderName: string;
}>;

function InformationRow({
  label,
  value,
}: Readonly<{
  label: string;
  value: string;
}>) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-slate-100 py-3 last:border-b-0">
      <dt className="text-sm text-slate-500">
        {label}
      </dt>

      <dd className="text-right text-sm font-bold text-slate-900">
        {value}
      </dd>
    </div>
  );
}

export default function CardInformation({
  cardType,
  network,
  status,
  expiry,
  cardholderName,
}: CardInformationProps) {
  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
      <h2 className="text-lg font-bold text-slate-950">
        Card information
      </h2>

      <dl className="mt-3">
        <InformationRow
          label="Card type"
          value={cardType}
        />
        <InformationRow
          label="Network"
          value={network}
        />
        <InformationRow
          label="Status"
          value={status}
        />
        <InformationRow
          label="Expiry"
          value={expiry}
        />
        <InformationRow
          label="Cardholder"
          value={cardholderName}
        />
      </dl>
    </section>
  );
}
