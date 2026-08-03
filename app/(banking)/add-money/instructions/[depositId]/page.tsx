"use client";

import {
  useParams,
  useRouter,
} from "next/navigation";
import {
  useState,
} from "react";

import AddMoneyHeader from "@/components/add-money/add-money-header";
import AddMoneyErrorState from "@/components/add-money/error-state";
import AddMoneyLoadingState from "@/components/add-money/loading-state";
import BankInstructionsCard from "@/components/add-money/instructions/bank-instructions-card";
import CancelDepositButton from "@/components/add-money/instructions/cancel-deposit-button";
import ConfirmDepositButton from "@/components/add-money/instructions/confirm-deposit-button";
import CryptoInstructionsCard from "@/components/add-money/instructions/crypto-instructions-card";
import NetworkWarning from "@/components/add-money/instructions/network-warning";
import PaymentMethodSummary from "@/components/add-money/instructions/payment-method-summary";
import PaymentProofUpload from "@/components/add-money/instructions/payment-proof-upload";
import {
  useCancelDeposit,
} from "@/hooks/deposits/use-cancel-deposit";
import {
  useConfirmDeposit,
} from "@/hooks/deposits/use-confirm-deposit";
import {
  useDeposit,
} from "@/hooks/deposits/use-deposit";
import {
  useUploadDepositProof,
} from "@/hooks/deposits/use-upload-deposit-proof";
import type {
  UploadDepositProofRequest,
} from "@/types/deposit-proof";

type DepositMethod =
  | "BANK_TRANSFER"
  | "CRYPTO_USDT_TRC20";

type UploadedFileDescriptor = {
  file: File;
  storagePath: string;
};

type UploadProofApiResponse = {
  success?: boolean;
  message?: string;
  storagePath?: string;
};

const MAX_PROOF_FILE_SIZE =
  5 * 1024 * 1024;

const ALLOWED_PROOF_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "application/pdf",
] as const;

type AllowedProofMimeType =
  (typeof ALLOWED_PROOF_MIME_TYPES)[number];

function isAllowedProofMimeType(
  value: string,
): value is AllowedProofMimeType {
  return ALLOWED_PROOF_MIME_TYPES.includes(
    value as AllowedProofMimeType,
  );
}

function isDepositMethod(
  value: string,
): value is DepositMethod {
  return (
    value === "BANK_TRANSFER" ||
    value === "CRYPTO_USDT_TRC20"
  );
}

function validateProofFile(
  file: File,
): void {
  if (
    !isAllowedProofMimeType(
      file.type,
    )
  ) {
    throw new Error(
      "Only JPG, PNG and PDF files are supported.",
    );
  }

  if (file.size <= 0) {
    throw new Error(
      "The selected payment proof file is empty or invalid.",
    );
  }

  if (
    file.size >
    MAX_PROOF_FILE_SIZE
  ) {
    throw new Error(
      "The payment proof must not exceed 5 MB.",
    );
  }
}

async function uploadProofFile(
  depositId: string,
  file: File,
): Promise<UploadedFileDescriptor> {
  const normalizedDepositId =
    depositId.trim();

  if (!normalizedDepositId) {
    throw new Error(
      "The deposit ID is required.",
    );
  }

  validateProofFile(file);

  const formData =
    new FormData();

  formData.append(
    "file",
    file,
  );

  const response = await fetch(
    `/api/uploads/deposits/${encodeURIComponent(
      normalizedDepositId,
    )}`,
    {
      method: "POST",
      credentials: "include",
      body: formData,
      cache: "no-store",
    },
  );

  const payload =
    (await response
      .json()
      .catch(() => null)) as
      | UploadProofApiResponse
      | null;

  if (
    !response.ok ||
    !payload?.success ||
    !payload.storagePath
  ) {
    throw new Error(
      payload?.message ||
        "The payment proof file could not be uploaded.",
    );
  }

  return {
    file,
    storagePath:
      payload.storagePath,
  };
}

export default function DepositInstructionsPage() {
  const params = useParams<{
    depositId: string;
  }>();

  const router = useRouter();

  const depositId =
    params.depositId?.trim() ?? "";

  const {
    deposit,
    loading,
    error,
    refresh,
  } = useDeposit(depositId);

  const {
    loading: proofLoading,
    error: proofError,
    uploadProof,
  } = useUploadDepositProof();

  const {
    loading: confirming,
    error: confirmError,
    confirmDeposit,
  } = useConfirmDeposit();

  const {
    loading: cancelling,
    error: cancelError,
    cancelDeposit,
  } = useCancelDeposit();

  const [
    selectedFile,
    setSelectedFile,
  ] = useState<File | null>(
    null,
  );

  const [
    localError,
    setLocalError,
  ] = useState<string | null>(
    null,
  );

  const busy =
    proofLoading ||
    confirming ||
    cancelling;

  async function handleConfirm(): Promise<void> {
    if (
      !deposit ||
      !selectedFile ||
      busy
    ) {
      return;
    }

    try {
      setLocalError(null);

      validateProofFile(
        selectedFile,
      );

      const uploaded =
        await uploadProofFile(
          deposit.publicId,
          selectedFile,
        );

      const proofInput: UploadDepositProofRequest =
        {
          storagePath:
            uploaded.storagePath,

          fileName:
            uploaded.file.name,

          mimeType:
            uploaded.file
              .type as UploadDepositProofRequest["mimeType"],

          fileSizeBytes:
            uploaded.file.size,
        };

      const attachedProof =
        await uploadProof(
          deposit.publicId,
          proofInput,
        );

      if (!attachedProof) {
        return;
      }

      const confirmedDeposit =
        await confirmDeposit(
          deposit.publicId,
        );

      if (!confirmedDeposit) {
        return;
      }

      router.replace(
        `/add-money/success/${encodeURIComponent(
          deposit.publicId,
        )}`,
      );
    } catch (
      requestError: unknown
    ) {
      setLocalError(
        requestError instanceof Error
          ? requestError.message
          : "The deposit could not be confirmed.",
      );
    }
  }

  async function handleCancel(): Promise<void> {
    if (
      !deposit ||
      busy
    ) {
      return;
    }

    try {
      setLocalError(null);

      const cancelled =
        await cancelDeposit(
          deposit.publicId,
        );

      if (cancelled) {
        router.replace(
          "/add-money",
        );
      }
    } catch (
      requestError: unknown
    ) {
      setLocalError(
        requestError instanceof Error
          ? requestError.message
          : "The deposit request could not be cancelled.",
      );
    }
  }

  if (loading) {
    return (
      <>
        <AddMoneyHeader
          title="Payment Instructions"
          subtitle="Complete your payment using the instructions below."
        />

        <div className="px-4 pb-8">
          <AddMoneyLoadingState />
        </div>
      </>
    );
  }

  if (
    error ||
    !deposit
  ) {
    return (
      <>
        <AddMoneyHeader
          title="Payment Instructions"
          subtitle="Review your deposit payment instructions."
        />

        <div className="px-4 pb-8">
          <AddMoneyErrorState
            message={
              error ||
              "The deposit request could not be found."
            }
            onRetry={() => {
              void refresh();
            }}
          />
        </div>
      </>
    );
  }

  if (
    !isDepositMethod(
      deposit.method,
    )
  ) {
    return (
      <>
        <AddMoneyHeader
          title="Payment Instructions"
          subtitle={`Deposit ${deposit.reference}`}
        />

        <div className="px-4 pb-8">
          <AddMoneyErrorState
            message="This deposit payment method is not supported."
          />
        </div>
      </>
    );
  }

  const instructions =
    deposit.instructions;

  const isBankTransfer =
    instructions.method ===
    "BANK_TRANSFER";

  const processingTime =
    isBankTransfer
      ? instructions.processingTime
      : instructions.confirmationTime;

  const displayedError =
    localError ||
    proofError ||
    confirmError ||
    cancelError;

  return (
    <>
      <AddMoneyHeader
        title="Payment Instructions"
        subtitle={`Deposit ${deposit.reference}`}
        onHelp={() => {
          router.push("/help");
        }}
      />

      <div className="space-y-5 px-4 pb-8">
        <PaymentMethodSummary
          method={
            deposit.method
          }
          processingTime={
            processingTime
          }
          onChange={() => {
            router.push(
              "/add-money",
            );
          }}
        />

        {isBankTransfer ? (
          <BankInstructionsCard
            amountEur={
              deposit.amount
            }
            instructions={
              instructions
            }
          />
        ) : (
          <>
            <CryptoInstructionsCard
              amountEur={
                deposit.amount
              }
              instructions={
                instructions
              }
            />

            <NetworkWarning
              method="CRYPTO_USDT_TRC20"
            />
          </>
        )}

        <PaymentProofUpload
          method={
            deposit.method
          }
          disabled={
            busy
          }
          onFileSelected={(
            file,
          ) => {
            setLocalError(null);

            setSelectedFile(
              file,
            );
          }}
        />

        {displayedError ? (
          <AddMoneyErrorState
            title="Unable to submit deposit"
            message={
              displayedError
            }
          />
        ) : null}

        <ConfirmDepositButton
          loading={
            proofLoading ||
            confirming
          }
          disabled={
            !selectedFile ||
            busy
          }
          onClick={() => {
            void handleConfirm();
          }}
        />

        <CancelDepositButton
          disabled={
            busy
          }
          onClick={() => {
            void handleCancel();
          }}
        />
      </div>
    </>
  );
}