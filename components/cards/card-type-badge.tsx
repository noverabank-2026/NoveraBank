type CardTypeBadgeProps = Readonly<{
  type: string;
}>;

export default function CardTypeBadge({
  type,
}: CardTypeBadgeProps) {
  return (
    <span className="inline-flex rounded-full bg-violet-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-violet-700">
      {type.replaceAll("_", " ")}
    </span>
  );
}
