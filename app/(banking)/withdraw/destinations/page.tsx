"use client";

import { ArrowLeft, Plus } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";

import DeactivateDestinationDialog from "@/components/withdraw/destinations/deactivate-destination-dialog";
import DeleteDestinationDialog from "@/components/withdraw/destinations/delete-destination-dialog";
import DestinationError from "@/components/withdraw/destinations/destination-error";
import DestinationList from "@/components/withdraw/destinations/destination-list";
import DestinationLoading from "@/components/withdraw/destinations/destination-loading";
import { useDefaultWithdrawDestination } from "@/hooks/withdraw/use-default-withdraw-destination";
import { useDeleteWithdrawDestination } from "@/hooks/withdraw/use-delete-withdraw-destination";
import { useWithdrawDestinations } from "@/hooks/withdraw/use-withdraw-destinations";
import type { WithdrawalDestinationView } from "@/lib/withdraw/destinations/types";
import {
  WithdrawalMethodType,
} from "@prisma/client";

function parseMethodType(
  value: string | null,
): WithdrawalMethodType | null {
  if (!value) {
    return null;
  }

  const normalized = value.trim().toUpperCase();

  return Object.values(WithdrawalMethodType).includes(
    normalized as WithdrawalMethodType,
  )
    ? (normalized as WithdrawalMethodType)
    : null;
}

function getDestinationName(
  destination: WithdrawalDestinationView | null,
): string {
  if (!destination) {
    return "This destination";
  }

  return (
    destination.nickname ||
    destination.bankName ||
    destination.walletProvider ||
    destination.cardBrand ||
    "This destination"
  );
}

export default function WithdrawDestinationsPage() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const methodType = useMemo(
    () =>
      parseMethodType(
        searchParams.get("methodType"),
      ),
    [searchParams],
  );

  const {
    destinations,
    selectedDestinationId,
    selectDestination,
    loading,
    refreshing,
    error,
    refresh,
  } = useWithdrawDestinations({
    methodType,
  });

  const {
    setDefaultDestination,
    loading: settingDefault,
  } = useDefaultWithdrawDestination();

  const {
    deleteDestination,
    loading: deleting,
  } = useDeleteWithdrawDestination();

  const [deleteTarget, setDeleteTarget] =
    useState<WithdrawalDestinationView | null>(
      null,
    );
  const [deactivateTarget, setDeactivateTarget] =
    useState<WithdrawalDestinationView | null>(
      null,
    );

  async function handleSetDefault(
    destination: WithdrawalDestinationView,
  ): Promise<void> {
    const updated =
      await setDefaultDestination(
        destination.id,
      );

    if (updated) {
      await refresh();
    }
  }

  async function handleDelete(): Promise<void> {
    if (!deleteTarget) {
      return;
    }

    const success = await deleteDestination(
      deleteTarget.id,
    );

    if (success) {
      setDeleteTarget(null);
      await refresh();
    }
  }

  async function handleDeactivate(): Promise<void> {
    if (!deactivateTarget) {
      return;
    }

    const response = await fetch(
      `/api/withdraw/destinations/${encodeURIComponent(
        deactivateTarget.id,
      )}/deactivate`,
      {
        method: "POST",
        credentials: "include",
        headers: {
          Accept: "application/json",
        },
      },
    );

    if (response.ok) {
      setDeactivateTarget(null);
      await refresh();
    }
  }

  const addHref = methodType
    ? `/withdraw/destinations/add?methodType=${methodType}`
    : "/withdraw/destinations/add";

  return (
    <main className="mx-auto min-h-screen w-full max-w-md bg-slate-50 px-4 pb-24 pt-5">
      <header className="flex items-start gap-3">
        <button
          type="button"
          onClick={() => router.back()}
          aria-label="Go back"
          className="inline-flex size-11 shrink-0 items-center justify-center rounded-2xl border border-slate-200 bg-white text-slate-700 shadow-sm"
        >
          <ArrowLeft className="size-5" aria-hidden="true" />
        </button>

        <div className="min-w-0 flex-1">
          <h1 className="text-xl font-black text-slate-950">
            Withdrawal destinations
          </h1>
          <p className="mt-1 text-sm leading-6 text-slate-500">
            Manage the bank accounts, cards and wallets used to receive withdrawals.
          </p>
        </div>
      </header>

      <button
        type="button"
        onClick={() => router.push(addHref)}
        className="mt-6 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-violet-600 to-indigo-600 px-4 font-bold text-white shadow-lg shadow-violet-200"
      >
        <Plus className="size-5" aria-hidden="true" />
        Add destination
      </button>

      <section className="mt-6">
        {loading ? (
          <DestinationLoading />
        ) : error ? (
          <DestinationError
            message={error}
            onRetry={() => void refresh()}
          />
        ) : destinations.length === 0 ? (
          <div className="rounded-3xl border border-slate-200 bg-white p-6 text-center shadow-sm">
            <h2 className="font-bold text-slate-950">
              No destination added
            </h2>
            <p className="mt-2 text-sm leading-6 text-slate-500">
              Add a withdrawal destination before continuing.
            </p>
          </div>
        ) : (
          <DestinationList
            destinations={destinations}
            selectedDestinationId={
              selectedDestinationId
            }
            onSelect={selectDestination}
            onEdit={(destination) =>
              router.push(
                `/withdraw/destinations/${destination.id}/edit`,
              )
            }
            onSetDefault={(destination) =>
              void handleSetDefault(destination)
            }
            onDeactivate={setDeactivateTarget}
            onDelete={setDeleteTarget}
          />
        )}

        {refreshing || settingDefault ? (
          <p className="mt-4 text-center text-xs font-medium text-slate-400">
            Updating destinations...
          </p>
        ) : null}
      </section>

      <DeleteDestinationDialog
        open={Boolean(deleteTarget)}
        destinationName={getDestinationName(
          deleteTarget,
        )}
        loading={deleting}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => void handleDelete()}
      />

      <DeactivateDestinationDialog
        open={Boolean(deactivateTarget)}
        destinationName={getDestinationName(
          deactivateTarget,
        )}
        onClose={() =>
          setDeactivateTarget(null)
        }
        onConfirm={() =>
          void handleDeactivate()
        }
      />
    </main>
  );
}
