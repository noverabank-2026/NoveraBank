type AccountsPageHeadingProps = Readonly<{
  title?: string;
  description?: string;
}>;

export default function AccountsPageHeading({
  title = "Accounts",
  description = "Manage all your accounts in one place",
}: AccountsPageHeadingProps) {
  return (
    <section className="px-5 pt-5 text-white">
      <h1 className="text-[30px] font-bold tracking-tight">{title}</h1>
      <p className="mt-1 text-sm font-medium text-white/70">{description}</p>
    </section>
  );
}
