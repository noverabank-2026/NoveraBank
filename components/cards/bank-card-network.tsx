type BankCardNetworkProps = Readonly<{
  network: string;
  tier?: string | null;
  className?: string;
}>;

export default function BankCardNetwork({
  network,
  tier,
  className = "",
}: BankCardNetworkProps) {
  return (
    <div className={`text-right text-white ${className}`}>
      <p className="text-xl font-black italic tracking-tight">
        {network.toUpperCase()}
      </p>

      {tier ? (
        <p className="mt-0.5 text-[10px] font-medium text-white/75">
          {tier}
        </p>
      ) : null}
    </div>
  );
}
