"use client";

import {
  AlertCircle,
  CheckCircle2,
  Copy,
  Eye,
  EyeOff,
  Loader2,
  ShieldCheck,
} from "lucide-react";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

import {
  useCardSensitiveDetails,
} from "@/hooks/cards/use-card-sensitive-details";

const DETAILS_VISIBILITY_DURATION_MS =
  30_000;

const COPY_CONFIRMATION_DURATION_MS =
  1_500;

type CardSensitiveDetailsProps =
  Readonly<{
    /**
     * Real Card.id or Card.publicId.
     * This must not be the physical order ID.
     */
    cardId?: string | null;

    maskedNumber: string;
    expiry: string;

    /**
     * Kept for compatibility with the existing page.
     * Prefer secure API retrieval through cardId.
     */
    fullNumber?: string | null;
    cvv?: string | null;

    status?: string | null;
    disabled?: boolean;
  }>;

type LocalSensitiveDetails =
  Readonly<{
    fullNumber: string;
    cvv: string;
  }>;

function normalizeCardNumber(
  value: string,
): string {
  return value.replace(
    /\D/g,
    "",
  );
}

function formatCardNumber(
  value: string,
): string {
  const normalized =
    normalizeCardNumber(value);

  if (!normalized) {
    return value;
  }

  return normalized
    .replace(
      /(.{4})/g,
      "$1 ",
    )
    .trim();
}

async function copyToClipboard(
  value: string,
): Promise<boolean> {
  if (
    typeof navigator ===
      "undefined" ||
    !navigator.clipboard
  ) {
    return false;
  }

  try {
    await navigator.clipboard.writeText(
      value,
    );

    return true;
  } catch {
    return false;
  }
}

function getUnavailableMessage(
  status?: string | null,
): string {
  switch (status) {
    case "REQUESTED":
    case "PENDING":
    case "PENDING_VERIFICATION":
      return "Full card details will be available after your card request has been approved, produced and activated.";

    case "APPROVED":
    case "IN_PRODUCTION":
      return "Your card is being prepared. Full card details are not available yet.";

    case "SHIPPED":
    case "IN_TRANSIT":
      return "Your physical card is on its way. Sensitive details will be available after activation.";

    case "CANCELLED":
    case "REJECTED":
    case "EXPIRED":
    case "TERMINATED":
      return "Sensitive details are unavailable for this card.";

    default:
      return "Full card details are not available at this time.";
  }
}

export default function CardSensitiveDetails({
  cardId = null,
  maskedNumber,
  expiry,
  fullNumber = null,
  cvv = null,
  status = null,
  disabled = false,
}: CardSensitiveDetailsProps) {
  const normalizedCardId =
    cardId?.trim() ?? "";

  const {
    reveal,
    clear,
    loading,
    error: requestError,
  } = useCardSensitiveDetails({
    cardId:
      normalizedCardId,
  });

  const [visible, setVisible] =
    useState(false);

  const [copied, setCopied] =
    useState(false);

  const [localError, setLocalError] =
    useState<string | null>(null);

  const [
    sensitiveDetails,
    setSensitiveDetails,
  ] =
    useState<LocalSensitiveDetails | null>(
      fullNumber && cvv
        ? {
            fullNumber:
              normalizeCardNumber(
                fullNumber,
              ),

            cvv:
              cvv.replace(
                /\D/g,
                "",
              ),
          }
        : null,
    );

  /*
   * window.setTimeout() returns a number in the
   * browser. Using number prevents the previous
   * TypeScript Timeout error.
   */
  const hideTimeoutRef =
    useRef<number | null>(
      null,
    );

  const copiedTimeoutRef =
    useRef<number | null>(
      null,
    );

  const hasLegacyDetails =
    Boolean(
      fullNumber && cvv,
    );

  const canReveal =
    Boolean(
      normalizedCardId ||
        hasLegacyDetails,
    );

  const clearHideTimeout =
    useCallback(() => {
      if (
        hideTimeoutRef.current !==
        null
      ) {
        window.clearTimeout(
          hideTimeoutRef.current,
        );

        hideTimeoutRef.current =
          null;
      }
    }, []);

  const clearCopiedTimeout =
    useCallback(() => {
      if (
        copiedTimeoutRef.current !==
        null
      ) {
        window.clearTimeout(
          copiedTimeoutRef.current,
        );

        copiedTimeoutRef.current =
          null;
      }
    }, []);

  const hideDetails =
    useCallback(() => {
      clearHideTimeout();
      clearCopiedTimeout();

      setVisible(false);
      setCopied(false);
      setLocalError(null);

      if (!hasLegacyDetails) {
        setSensitiveDetails(null);
        clear();
      }
    }, [
      clear,
      clearCopiedTimeout,
      clearHideTimeout,
      hasLegacyDetails,
    ]);

  const scheduleAutomaticHide =
    useCallback(() => {
      clearHideTimeout();

      hideTimeoutRef.current =
        window.setTimeout(
          () => {
            hideDetails();
          },
          DETAILS_VISIBILITY_DURATION_MS,
        );
    }, [
      clearHideTimeout,
      hideDetails,
    ]);

  useEffect(() => {
    if (
      fullNumber &&
      cvv
    ) {
      setSensitiveDetails({
        fullNumber:
          normalizeCardNumber(
            fullNumber,
          ),

        cvv:
          cvv.replace(
            /\D/g,
            "",
          ),
      });
    }
  }, [
    cvv,
    fullNumber,
  ]);

  useEffect(() => {
    return () => {
      clearHideTimeout();
      clearCopiedTimeout();
      clear();
    };
  }, [
    clear,
    clearCopiedTimeout,
    clearHideTimeout,
  ]);

  async function handleVisibilityToggle(): Promise<void> {
    if (
      disabled ||
      loading
    ) {
      return;
    }

    if (visible) {
      hideDetails();
      return;
    }

    setCopied(false);
    setLocalError(null);

    if (sensitiveDetails) {
      setVisible(true);
      scheduleAutomaticHide();
      return;
    }

    if (!normalizedCardId) {
      setLocalError(
        getUnavailableMessage(
          status,
        ),
      );

      return;
    }

    try {
      const details =
        await reveal();

      const normalizedNumber =
        normalizeCardNumber(
          details.fullNumber,
        );

      const normalizedCvv =
        details.cvv.replace(
          /\D/g,
          "",
        );

      if (
        normalizedNumber.length <
          12 ||
        normalizedCvv.length <
          3
      ) {
        throw new Error(
          "The secure card details returned by the server are incomplete.",
        );
      }

      setSensitiveDetails({
        fullNumber:
          normalizedNumber,

        cvv:
          normalizedCvv,
      });

      setVisible(true);
      scheduleAutomaticHide();
    } catch (error) {
      setVisible(false);
      setSensitiveDetails(null);

      setLocalError(
        error instanceof Error
          ? error.message
          : "We could not securely retrieve your card details.",
      );
    }
  }

  async function handleCopy(): Promise<void> {
    if (
      !visible ||
      !sensitiveDetails
        ?.fullNumber
    ) {
      return;
    }

    clearCopiedTimeout();

    const success =
      await copyToClipboard(
        sensitiveDetails.fullNumber,
      );

    if (!success) {
      setLocalError(
        "The card number could not be copied.",
      );

      return;
    }

    setLocalError(null);
    setCopied(true);

    copiedTimeoutRef.current =
      window.setTimeout(
        () => {
          setCopied(false);
        },
        COPY_CONFIRMATION_DURATION_MS,
      );
  }

  const displayedNumber =
    visible &&
    sensitiveDetails?.fullNumber
      ? formatCardNumber(
          sensitiveDetails.fullNumber,
        )
      : maskedNumber;

  const displayedCvv =
    visible &&
    sensitiveDetails?.cvv
      ? sensitiveDetails.cvv
      : "•••";

  const displayedError =
    localError ??
    requestError;

  const buttonDisabled =
    disabled ||
    loading ||
    !canReveal;

  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h2 className="text-lg font-bold text-slate-950">
            Card details
          </h2>

          <p className="mt-1 text-sm leading-6 text-slate-500">
            Sensitive information is protected and automatically hidden.
          </p>
        </div>

        <button
          type="button"
          disabled={
            buttonDisabled
          }
          onClick={() => {
            void handleVisibilityToggle();
          }}
          aria-label={
            visible
              ? "Hide card details"
              : "Show card details"
          }
          aria-pressed={
            visible
          }
          aria-busy={
            loading
          }
          className="flex size-11 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-600 transition hover:bg-slate-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading ? (
            <Loader2
              className="size-5 animate-spin"
              aria-hidden="true"
            />
          ) : visible ? (
            <EyeOff
              className="size-5"
              aria-hidden="true"
            />
          ) : (
            <Eye
              className="size-5"
              aria-hidden="true"
            />
          )}
        </button>
      </div>

      <div className="mt-5 rounded-2xl bg-slate-50 p-4">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs font-bold uppercase tracking-wide text-slate-400">
              Card number
            </p>

            <p className="mt-1 break-all font-mono text-base font-bold tracking-wider text-slate-950">
              {displayedNumber}
            </p>
          </div>

          {visible &&
          sensitiveDetails
            ?.fullNumber ? (
            <button
              type="button"
              onClick={() => {
                void handleCopy();
              }}
              aria-label="Copy card number"
              title="Copy card number"
              className="flex size-10 shrink-0 items-center justify-center rounded-full bg-white text-slate-500 shadow-sm transition hover:bg-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500"
            >
              <Copy
                className="size-4"
                aria-hidden="true"
              />
            </button>
          ) : null}
        </div>

        <div className="mt-5 grid grid-cols-2 gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wide text-slate-400">
              Expiry
            </p>

            <p className="mt-1 font-mono text-sm font-bold tracking-wider text-slate-900">
              {expiry}
            </p>
          </div>

          <div>
            <p className="text-xs font-bold uppercase tracking-wide text-slate-400">
              CVV
            </p>

            <p className="mt-1 font-mono text-sm font-bold tracking-wider text-slate-900">
              {displayedCvv}
            </p>
          </div>
        </div>
      </div>

      <div
        aria-live="polite"
        aria-atomic="true"
      >
        {copied ? (
          <div
            role="status"
            className="mt-3 flex items-center gap-2 text-xs font-semibold text-emerald-600"
          >
            <CheckCircle2
              className="size-4"
              aria-hidden="true"
            />

            Card number copied.
          </div>
        ) : null}

        {displayedError ? (
          <div
            role="alert"
            className="mt-3 flex items-start gap-2 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm leading-6 text-rose-700"
          >
            <AlertCircle
              className="mt-1 size-4 shrink-0"
              aria-hidden="true"
            />

            <p>
              {displayedError}
            </p>
          </div>
        ) : null}
      </div>

      {visible ? (
        <p className="mt-3 text-xs font-medium text-slate-500">
          These details will be hidden automatically after 30 seconds.
        </p>
      ) : null}

      <div className="mt-5 flex gap-3 rounded-2xl bg-violet-50 p-4 text-violet-800">
        <ShieldCheck
          className="mt-0.5 size-5 shrink-0"
          aria-hidden="true"
        />

        <p className="text-xs leading-5">
          Never share your card number, CVV or PIN by email, message or phone.
        </p>
      </div>
    </section>
  );
}