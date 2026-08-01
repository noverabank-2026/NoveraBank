import { ArrowDown } from "lucide-react";

export default function TransferDirectionIndicator() {
  return (
    <div className="relative z-10 -mb-5 -mt-1 flex justify-center">
      <div className="flex size-12 items-center justify-center rounded-full border border-white/20 bg-slate-900 text-white shadow-lg">
        <ArrowDown className="size-5" aria-hidden="true" />
      </div>
    </div>
  );
}
