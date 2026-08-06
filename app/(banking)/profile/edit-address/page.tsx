"use client";

import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  LoaderCircle,
} from "lucide-react";
import {
  useEffect,
  useState,
} from "react";

import useProfile from "@/hooks/profile/use-profile";
import useUpdateAddress from "@/hooks/profile/use-update-address";

export default function EditAddressPage() {
  const { profile, loading, error: profileError, reload } =
    useProfile();

  const [streetAddress, setStreetAddress] = useState("");
  const [addressLine2, setAddressLine2] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [countryCode, setCountryCode] = useState("");

  const {
    updateAddress,
    submitting,
    success,
    error,
    result,
    reset,
  } = useUpdateAddress({
    onSuccess: async () => {
      await reload();
    },
  });

  useEffect(() => {
    if (!profile) {
      return;
    }

    const address = profile.primaryAddress;
    const customer = profile.customerProfile;

    setStreetAddress(
      address?.line1 ??
        customer?.streetAddress ??
        "",
    );
    setAddressLine2(
      address?.line2 ??
        customer?.addressLine2 ??
        "",
    );
    setCity(address?.city ?? customer?.city ?? "");
    setState(
      address?.stateRegion ??
        customer?.state ??
        "",
    );
    setPostalCode(
      address?.postalCode ??
        customer?.postalCode ??
        "",
    );
    setCountryCode(
      address?.countryCode ??
        customer?.residenceCountryCode ??
        profile.identity.countryCode,
    );
  }, [profile]);

  async function handleSubmit(
    event: React.FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();
    reset();

    await updateAddress({
      streetAddress: streetAddress.trim(),
      addressLine2: addressLine2.trim() || null,
      city: city.trim(),
      state: state.trim() || null,
      postalCode: postalCode.trim(),
      countryCode: countryCode.trim().toUpperCase(),
    });
  }

  return (
    <main className="min-h-screen bg-slate-50 px-4 pb-28 pt-5 sm:px-6">
      <div className="mx-auto w-full max-w-2xl">
        <header className="mb-6 flex items-center gap-3">
          <Link
            href="/profile"
            aria-label="Back to profile"
            className="inline-flex size-11 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 shadow-sm transition hover:bg-slate-50"
          >
            <ArrowLeft className="size-5" />
          </Link>

          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-violet-600">
              Profile
            </p>
            <h1 className="text-2xl font-bold tracking-tight text-slate-950">
              Edit residential address
            </h1>
          </div>
        </header>

        <section className="rounded-[24px] border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
          {loading ? (
            <div className="space-y-4 animate-pulse">
              {Array.from({ length: 6 }).map((_, index) => (
                <div
                  key={index}
                  className="h-12 rounded-xl bg-slate-100"
                />
              ))}
            </div>
          ) : null}

          {!loading && profileError ? (
            <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
              {profileError}
            </div>
          ) : null}

          {!loading && profile ? (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="text-sm font-semibold text-slate-800">
                  Street address
                </label>
                <input
                  value={streetAddress}
                  onChange={(event) =>
                    setStreetAddress(event.target.value)
                  }
                  autoComplete="street-address"
                  required
                  className="mt-2 h-12 w-full rounded-xl border border-slate-200 px-4 text-sm outline-none transition focus:border-violet-500 focus:ring-4 focus:ring-violet-100"
                />
              </div>

              <div>
                <label className="text-sm font-semibold text-slate-800">
                  Address line 2
                </label>
                <input
                  value={addressLine2}
                  onChange={(event) =>
                    setAddressLine2(event.target.value)
                  }
                  className="mt-2 h-12 w-full rounded-xl border border-slate-200 px-4 text-sm outline-none transition focus:border-violet-500 focus:ring-4 focus:ring-violet-100"
                />
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label className="text-sm font-semibold text-slate-800">
                    City
                  </label>
                  <input
                    value={city}
                    onChange={(event) =>
                      setCity(event.target.value)
                    }
                    autoComplete="address-level2"
                    required
                    className="mt-2 h-12 w-full rounded-xl border border-slate-200 px-4 text-sm outline-none transition focus:border-violet-500 focus:ring-4 focus:ring-violet-100"
                  />
                </div>

                <div>
                  <label className="text-sm font-semibold text-slate-800">
                    State or region
                  </label>
                  <input
                    value={state}
                    onChange={(event) =>
                      setState(event.target.value)
                    }
                    autoComplete="address-level1"
                    className="mt-2 h-12 w-full rounded-xl border border-slate-200 px-4 text-sm outline-none transition focus:border-violet-500 focus:ring-4 focus:ring-violet-100"
                  />
                </div>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label className="text-sm font-semibold text-slate-800">
                    Postal code
                  </label>
                  <input
                    value={postalCode}
                    onChange={(event) =>
                      setPostalCode(event.target.value)
                    }
                    autoComplete="postal-code"
                    required
                    className="mt-2 h-12 w-full rounded-xl border border-slate-200 px-4 text-sm outline-none transition focus:border-violet-500 focus:ring-4 focus:ring-violet-100"
                  />
                </div>

                <div>
                  <label className="text-sm font-semibold text-slate-800">
                    Country code
                  </label>
                  <input
                    value={countryCode}
                    onChange={(event) =>
                      setCountryCode(event.target.value)
                    }
                    maxLength={2}
                    autoComplete="country"
                    required
                    className="mt-2 h-12 w-full rounded-xl border border-slate-200 px-4 text-sm uppercase outline-none transition focus:border-violet-500 focus:ring-4 focus:ring-violet-100"
                  />
                </div>
              </div>

              {error ? (
                <div className="flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
                  <AlertCircle className="mt-0.5 size-4 shrink-0" />
                  {error}
                </div>
              ) : null}

              {success && result ? (
                <div className="flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">
                  <CheckCircle2 className="mt-0.5 size-4 shrink-0" />
                  {result.message}
                </div>
              ) : null}

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-violet-600 px-5 text-sm font-bold text-white transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {submitting ? (
                  <>
                    <LoaderCircle className="size-4 animate-spin" />
                    Saving...
                  </>
                ) : (
                  "Save residential address"
                )}
              </button>
            </form>
          ) : null}
        </section>
      </div>
    </main>
  );
}
