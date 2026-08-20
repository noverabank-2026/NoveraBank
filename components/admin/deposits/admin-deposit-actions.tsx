"use client";

import type { TransactionStatus } from "@prisma/client";
import {
  Ban,
  CheckCircle2,
  ShieldX,
} from "lucide-react";
import { useState } from "react";

import type {
  AdminDepositActionInput,
} from "@/lib/admin/deposits/types";

import ApproveDepositDialog from "./approve-deposit-dialog";
import CancelDepositDialog from "./cancel-deposit-dialog";
import MarkDepositUnconfirmedDialog from "./mark-deposit-unconfirmed-dialog";

type AdminDepositActionsProps = {
  depositId: string;
  depositReference: string;
  status: TransactionStatus;
  onActionCompleted: () => Promise<void>;
};

type DialogType =
  | "APPROVE"
  | "MARK_UNCONFIRMED"
  | "CANCEL"
  | null;

const REVIEWABLE_STATUSES = new Set<TransactionStatus>([
  "CREATED",
  "PENDING",
  "PROCESSING",
  "AUTHORIZED",
]);

export default function AdminDepositActions({
  depositId,
  depositReference,
  status,
  onActionCompleted,
}: AdminDepositActionsProps) {
  const [dialog, setDialog] = useState<DialogType>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const reviewable =
    REVIEWABLE_STATUSES.has(status);

  async function submitAction(
    payload: AdminDepositActionInput,
  ): Promise<void> {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(
        `/api/admin/deposits/${encodeURIComponent(
          depositId,
        )}/action`,
        {
          method: "POST",
          credentials: "same-origin",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify(payload),
        },
      );

      const data = (await response.json()) as {
        success?: boolean;
        error?: {
          message?: string;
        };
      };

      if (!response.ok || !data.success) {
        throw new Error(
          data.error?.message ??
            "The deposit action could not be completed.",
        );
      }

      setDialog(null);
      await onActionCompleted();
    } catch (caughtError) {
      setError(
        caughtError instanceof Error
          ? caughtError.message
          : "The deposit action could not be completed.",
      );
    } finally {
      setLoading(false);
    }
  }

  if (!reviewable) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm font-semibold text-slate-600">
        This deposit already has a final decision. No further administrative action is available.
      </div>
    );
  }

  return (
    <>
      <section className="rounded-2xl border border-slate-200 bg-white p-5">
        <h3 className="text-base font-extrabold text-slate-950">
          Administrative actions
        </h3>

        <p className="mt-2 text-sm leading-6 text-slate-500">
          Review the payment proof carefully before making a final decision.
        </p>

        {error ? (
          <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm font-semibold text-rose-700">
            {error}
          </div>
        ) : null}

        <div className="mt-5 grid gap-3">
          <button
            type="button"
            onClick={() => setDialog("APPROVE")}
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 text-sm font-extrabold text-white transition hover:bg-emerald-800"
          >
            <CheckCircle2 aria-hidden="true" className="size-5" />
            Approve and credit account
          </button>

          <button
            type="button"
            onClick={() =>
              setDialog("MARK_UNCONFIRMED")
            }
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-amber-300 bg-amber-50 px-4 text-sm font-extrabold text-amber-800 transition hover:bg-amber-100"
          >
            <ShieldX aria-hidden="true" className="size-5" />
            Payment not confirmed
          </button>

          <button
            type="button"
            onClick={() => setDialog("CANCEL")}
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-rose-300 bg-rose-50 px-4 text-sm font-extrabold text-rose-700 transition hover:bg-rose-100"
          >
            <Ban aria-hidden="true" className="size-5" />
            Cancel deposit
          </button>
        </div>
      </section>

      <ApproveDepositDialog
        open={dialog === "APPROVE"}
        loading={loading}
        depositReference={depositReference}
        onClose={() => setDialog(null)}
        onConfirm={(note) =>
          submitAction({
            action: "APPROVE",
            note: note || undefined,
          })
        }
      />

      <MarkDepositUnconfirmedDialog
        open={dialog === "MARK_UNCONFIRMED"}
        loading={loading}
        depositReference={depositReference}
        onClose={() => setDialog(null)}
        onConfirm={(reason) =>
          submitAction({
            action: "MARK_UNCONFIRMED",
            reason,
          })
        }
      />

      <CancelDepositDialog
        open={dialog === "CANCEL"}
        loading={loading}
        depositReference={depositReference}
        onClose={() => setDialog(null)}
        onConfirm={(reason) =>
          submitAction({
            action: "CANCEL",
            reason,
          })
        }
      />
    </>
  );
}
