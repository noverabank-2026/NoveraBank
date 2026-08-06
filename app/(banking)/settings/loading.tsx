import {
  LoaderCircle,
} from "lucide-react";

export default function SettingsLoading() {
  return (
    <main className="min-h-screen bg-slate-50 px-4 pb-28 pt-5 sm:px-6">
      <div className="mx-auto flex min-h-[60vh] w-full max-w-3xl items-center justify-center">
        <div className="text-center">
          <LoaderCircle
            className="mx-auto size-8 animate-spin text-violet-600"
            aria-hidden="true"
          />
          <p className="mt-3 text-sm font-medium text-slate-500">
            Loading settings...
          </p>
        </div>
      </div>
    </main>
  );
}
