import { getDashboardGreeting } from "@/lib/dashboard/formatters";

type GreetingSectionProps = {
  fullName: string;
};

export default function GreetingSection({
  fullName,
}: GreetingSectionProps) {
  return (
    <section className="px-5 pt-4 text-white">
      <p className="text-[15px] font-medium text-white/75">
        {getDashboardGreeting()},
      </p>

      <h1 className="mt-1 text-[28px] font-bold tracking-tight">
        {fullName} <span aria-hidden="true">👋</span>
      </h1>
    </section>
  );
}
