import type {
  DepositProofStatus,
} from "@/lib/deposits/enums";
import type {
  DepositProofSnapshot,
} from "@/lib/deposits/types";

export type DepositProof =
  DepositProofSnapshot;

export type UploadDepositProofRequest = {
  storagePath: string;
  fileName: string;
  mimeType:
    | "image/jpeg"
    | "image/png"
    | "application/pdf";
  fileSizeBytes: number;
};

export type UploadDepositProofResponse = {
  success: boolean;
  proof?: DepositProof;
  message?: string;
  code?: string;
  fieldErrors?: Record<
    string,
    string[] | undefined
  >;
};

export type ConfirmDepositRequest = {
  confirmed: true;
};

export type ConfirmDepositResponse = {
  success: boolean;
  lifecycleStatus?: "PROOF_SUBMITTED";
  proofStatus?: DepositProofStatus;
  message?: string;
  code?: string;
};

export type DepositProofValidation = {
  valid: boolean;
  errors: string[];
};
