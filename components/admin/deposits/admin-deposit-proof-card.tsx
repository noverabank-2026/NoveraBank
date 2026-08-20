"use client";

import {
  ExternalLink,
  FileCheck2,
  FileX2,
  ImageIcon,
} from "lucide-react";

import type {
  AdminDepositProof,
} from "@/lib/admin/deposits/types";

type AdminDepositProofCardProps = {
  depositId: string;
  proof: AdminDepositProof;
};

function formatFileSize(
  value: number | null,
): string {
  if (!value) {
    return "Unknown size";
  }

  if (value < 1024) {
    return `${value} B`;
  }

  if (value < 1024 * 1024) {
    return `${(value / 1024).toFixed(1)} KB`;
  }

  return `${(value / (1024 * 1024)).toFixed(1)} MB`;
}

export default function AdminDepositProofCard({
  depositId,
  proof,
}: AdminDepositProofCardProps) {
  const available =
    proof.status !== "NOT_UPLOADED" &&
    Boolean(proof.storagePath);

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5">
      <h3 className="text-base font-extrabold text-slate-950">
        Payment proof
      </h3>

      {!available ? (
        <div className="mt-4 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center">
          <FileX2
            aria-hidden="true"
            className="mx-auto size-7 text-slate-400"
          />
          <p className="mt-3 text-sm font-bold text-slate-700">
            No payment proof uploaded
          </p>
        </div>
      ) : (
        <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-4">
          <div className="flex items-start gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-white text-emerald-700 shadow-sm">
              {proof.mimeType?.startsWith("image/") ? (
                <ImageIcon aria-hidden="true" className="size-5" />
              ) : (
                <FileCheck2 aria-hidden="true" className="size-5" />
              )}
            </span>

            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-extrabold text-emerald-950">
                {proof.fileName ?? "Payment proof"}
              </p>
              <p className="mt-1 text-xs text-emerald-700">
                {proof.mimeType ?? "Unknown file type"} ·{" "}
                {formatFileSize(proof.fileSizeBytes)}
              </p>

              <a
                href={`/api/admin/deposits/${encodeURIComponent(
                  depositId,
                )}/proof`}
                target="_blank"
                rel="noreferrer"
                className="mt-4 inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 text-sm font-bold text-white transition hover:bg-emerald-800"
              >
                <ExternalLink aria-hidden="true" className="size-4" />
                View payment proof
              </a>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
