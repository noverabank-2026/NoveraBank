import type {
  ReactNode,
} from "react";

import BottomNavigation from "@/components/add-money/bottom-navigation";

type AddMoneyLayoutProps = Readonly<{
  children: ReactNode;
}>;

export default function AddMoneyLayout({
  children,
}: AddMoneyLayoutProps) {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-950">
      <main className="mx-auto min-h-screen w-full max-w-md bg-white pb-28 shadow-sm">
        {children}
      </main>

      <BottomNavigation />
    </div>
  );
}
