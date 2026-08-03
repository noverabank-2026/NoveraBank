import { z } from "zod";

import {
  ADMIN_LOAN_ACTIONS,
} from "@/lib/loans/admin-types";

export const loanIdSchema = z
  .string()
  .trim()
  .min(1, "Loan ID is required.");

export const adminLoanActionSchema =
  z.enum(ADMIN_LOAN_ACTIONS);

export const adminMessageSchema =
  z
    .string()
    .trim()
    .max(
      2000,
      "Message is too long.",
    )
    .optional()
    .or(z.literal(""));

export const loanAdminActionSchema =
  z
    .object({
      loanId:
        loanIdSchema,

      action:
        adminLoanActionSchema,

      message:
        adminMessageSchema,
    })
    .superRefine(
      (
        value,
        context,
      ) => {
        const message =
          value.message?.trim() ??
          "";

        switch (
          value.action
        ) {
          case "reject":
          case "cancel":
          case "request-info":
            if (
              message.length ===
              0
            ) {
              context.addIssue({
                code:
                  z.ZodIssueCode.custom,
                path: [
                  "message",
                ],
                message:
                  "A message is required for this action.",
              });
            }

            break;

          default:
            break;
        }
      },
    );

export const loanApproveSchema =
  z.object({
    loanId:
      loanIdSchema,
  });

export const loanFundSchema =
  z.object({
    loanId:
      loanIdSchema,
  });

export const loanRejectSchema =
  z.object({
    loanId:
      loanIdSchema,

    message: z
      .string()
      .trim()
      .min(
        5,
        "Please provide the rejection reason.",
      )
      .max(
        2000,
        "Message is too long.",
      ),
  });

export const loanCancelSchema =
  z.object({
    loanId:
      loanIdSchema,

    message: z
      .string()
      .trim()
      .min(
        5,
        "Please provide the cancellation reason.",
      )
      .max(
        2000,
        "Message is too long.",
      ),
  });

export const loanRequestInformationSchema =
  z.object({
    loanId:
      loanIdSchema,

    message: z
      .string()
      .trim()
      .min(
        5,
        "Please specify the requested information.",
      )
      .max(
        2000,
        "Message is too long.",
      ),
  });

export type LoanAdminActionInput =
  z.infer<
    typeof loanAdminActionSchema
  >;

export type LoanApproveInput =
  z.infer<
    typeof loanApproveSchema
  >;

export type LoanFundInput =
  z.infer<
    typeof loanFundSchema
  >;

export type LoanRejectInput =
  z.infer<
    typeof loanRejectSchema
  >;

export type LoanCancelInput =
  z.infer<
    typeof loanCancelSchema
  >;

export type LoanRequestInformationInput =
  z.infer<
    typeof loanRequestInformationSchema
  >;