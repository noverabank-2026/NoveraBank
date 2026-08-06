import {
  PDFDocument,
  StandardFonts,
  rgb,
} from "pdf-lib";

import {
  TransferServiceError,
} from "@/lib/transfers/errors";
import {
  formatMoney,
  formatTransferDate,
  mapTransferStatus,
  maskAccountNumber,
} from "@/lib/transfers/formatters";
import {
  getTransferByIdForUser,
} from "@/lib/transfers/transfer-queries";
import {
  transferIdSchema,
} from "@/lib/transfers/validation";
import {
  createKycJsonResponse,
  handleKycRouteError,
  requireKycUser,
} from "@/lib/kyc/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

type RouteContext = {
  params: Promise<{
    transferId: string;
  }>;
};

type ReceiptUser = {
  firstName: string;
  middleName: string | null;
  lastName: string;
};

type ReceiptRow = {
  label: string;
  value: string;
};

function getFullName(
  user: ReceiptUser,
): string {
  return [
    user.firstName,
    user.middleName,
    user.lastName,
  ]
    .filter(
      (
        value,
      ): value is string =>
        typeof value === "string" &&
        value.trim().length > 0,
    )
    .join(" ");
}

function sanitizeFileName(
  value: string,
): string {
  const sanitized = value
    .trim()
    .replace(/[^a-zA-Z0-9_-]+/g, "-")
    .replace(/^-+|-+$/g, "");

  return sanitized || "transfer";
}

function truncateText(
  value: string,
  maxLength: number,
): string {
  if (value.length <= maxLength) {
    return value;
  }

  return `${value.slice(0, Math.max(0, maxLength - 3))}...`;
}

async function generateTransferReceiptPdf({
  reference,
  status,
  transferType,
  formattedAmount,
  formattedFee,
  formattedDate,
  senderName,
  senderAccount,
  senderIban,
  senderBic,
  recipientName,
  recipientAccount,
  recipientIban,
  recipientBic,
}: {
  reference: string;
  status: string;
  transferType: string;
  formattedAmount: string;
  formattedFee: string;
  formattedDate: string;
  senderName: string;
  senderAccount: string;
  senderIban: string | null;
  senderBic: string | null;
  recipientName: string;
  recipientAccount: string;
  recipientIban: string | null;
  recipientBic: string | null;
}): Promise<Uint8Array> {
  const pdfDocument =
    await PDFDocument.create();

  pdfDocument.setTitle(
    `Novera Bank Transfer Receipt - ${reference}`,
  );
  pdfDocument.setAuthor(
    "Novera Bank",
  );
  pdfDocument.setSubject(
    "Instant transfer receipt",
  );
  pdfDocument.setCreator(
    "Novera Bank",
  );
  pdfDocument.setProducer(
    "Novera Bank",
  );
  pdfDocument.setCreationDate(
    new Date(),
  );

  const page = pdfDocument.addPage([
    595.28,
    841.89,
  ]);

  const regularFont =
    await pdfDocument.embedFont(
      StandardFonts.Helvetica,
    );

  const boldFont =
    await pdfDocument.embedFont(
      StandardFonts.HelveticaBold,
    );

  const width = page.getWidth();
  const height = page.getHeight();

  const navy = rgb(
    0.02,
    0.04,
    0.13,
  );
  const violet = rgb(
    0.45,
    0.17,
    0.96,
  );
  const blue = rgb(
    0.15,
    0.35,
    0.96,
  );
  const white = rgb(1, 1, 1);
  const slate950 = rgb(
    0.06,
    0.09,
    0.16,
  );
  const slate600 = rgb(
    0.28,
    0.33,
    0.42,
  );
  const slate400 = rgb(
    0.58,
    0.64,
    0.72,
  );
  const slate200 = rgb(
    0.88,
    0.91,
    0.95,
  );
  const slate100 = rgb(
    0.95,
    0.96,
    0.98,
  );
  const emerald = rgb(
    0.02,
    0.62,
    0.42,
  );

  page.drawRectangle({
    x: 0,
    y: 0,
    width,
    height,
    color: slate100,
  });

  page.drawRectangle({
    x: 0,
    y: height - 150,
    width,
    height: 150,
    color: navy,
  });

  page.drawText(
    "NOVERA BANK",
    {
      x: 42,
      y: height - 54,
      size: 16,
      font: boldFont,
      color: white,
    },
  );

  page.drawText(
    "DIGITAL BANK",
    {
      x: 42,
      y: height - 71,
      size: 7,
      font: boldFont,
      color: rgb(
        0.55,
        0.65,
        0.95,
      ),
    },
  );

  page.drawText(
    "Transfer Receipt",
    {
      x: 42,
      y: height - 118,
      size: 27,
      font: boldFont,
      color: white,
    },
  );

  const cardX = 42;
  const cardWidth = width - 84;
  const cardTop = height - 174;
  const cardHeight = 575;
  const cardY =
    cardTop - cardHeight;

  page.drawRectangle({
    x: cardX + 4,
    y: cardY - 5,
    width: cardWidth,
    height: cardHeight,
    color: rgb(
      0.80,
      0.83,
      0.89,
    ),
    opacity: 0.35,
  });

  page.drawRectangle({
    x: cardX,
    y: cardY,
    width: cardWidth,
    height: cardHeight,
    color: white,
    borderColor: slate200,
    borderWidth: 1,
  });

  const bannerHeight = 142;
  const bannerY =
    cardTop - bannerHeight;

  page.drawRectangle({
    x: cardX,
    y: bannerY,
    width: cardWidth,
    height: bannerHeight,
    color: violet,
  });

  page.drawRectangle({
    x: cardX + cardWidth / 2,
    y: bannerY,
    width: cardWidth / 2,
    height: bannerHeight,
    color: blue,
    opacity: 0.72,
  });

  const checkCenterX =
    width / 2;
  const checkCenterY =
    cardTop - 38;

  page.drawCircle({
    x: checkCenterX,
    y: checkCenterY,
    size: 18,
    color: white,
    opacity: 0.18,
  });

  page.drawCircle({
    x: checkCenterX,
    y: checkCenterY,
    size: 10,
    borderColor: white,
    borderWidth: 1.6,
  });

  page.drawLine({
    start: {
      x: checkCenterX - 4,
      y: checkCenterY,
    },
    end: {
      x: checkCenterX - 1,
      y: checkCenterY - 3,
    },
    color: white,
    thickness: 1.8,
  });

  page.drawLine({
    start: {
      x: checkCenterX - 1,
      y: checkCenterY - 3,
    },
    end: {
      x: checkCenterX + 5,
      y: checkCenterY + 4,
    },
    color: white,
    thickness: 1.8,
  });

  const centeredText = (
    value: string,
    y: number,
    size: number,
    font = regularFont,
    color = white,
  ) => {
    const textWidth =
      font.widthOfTextAtSize(
        value,
        size,
      );

    page.drawText(value, {
      x: (width - textWidth) / 2,
      y,
      size,
      font,
      color,
    });
  };

  centeredText(
    "Novera Bank",
    cardTop - 68,
    10,
    regularFont,
    rgb(
      0.88,
      0.90,
      1,
    ),
  );

  centeredText(
    "Instant Transfer Receipt",
    cardTop - 91,
    18,
    boldFont,
  );

  centeredText(
    formattedAmount,
    cardTop - 126,
    29,
    boldFont,
  );

  const rows: ReceiptRow[] = [
    {
      label: "Reference",
      value: reference,
    },
    {
      label: "Status",
      value: status,
    },
    {
      label: "Transfer type",
      value: transferType,
    },
    {
      label: "Date",
      value: formattedDate,
    },
    {
      label: "Sender",
      value: senderName,
    },
    {
      label: "Sender account",
      value: senderAccount,
    },
    {
      label: "Sender IBAN",
      value:
        senderIban ||
        "Not available",
    },
    {
      label: "Sender BIC",
      value:
        senderBic ||
        "Not available",
    },
    {
      label: "Recipient",
      value: recipientName,
    },
    {
      label: "Recipient account",
      value: recipientAccount,
    },
    {
      label: "Recipient IBAN",
      value:
        recipientIban ||
        "Not available",
    },
    {
      label: "Recipient BIC",
      value:
        recipientBic ||
        "Not available",
    },
    {
      label: "Transfer fee",
      value: formattedFee,
    },
  ];

  const contentLeft =
    cardX + 24;
  const contentRight =
    cardX + cardWidth - 24;
  const valueMaxWidth = 275;
  let rowY =
    bannerY - 32;

  rows.forEach(
    (row, index) => {
      const value =
        truncateText(
          row.value,
          row.label.includes("IBAN")
            ? 34
            : 42,
        );

      page.drawText(
        row.label,
        {
          x: contentLeft,
          y: rowY,
          size: 9.5,
          font: regularFont,
          color: slate600,
        },
      );

      const valueWidth =
        boldFont.widthOfTextAtSize(
          value,
          9.5,
        );

      page.drawText(
        value,
        {
          x: Math.max(
            contentLeft + 155,
            contentRight -
              Math.min(
                valueWidth,
                valueMaxWidth,
              ),
          ),
          y: rowY,
          size: 9.5,
          font: boldFont,
          color:
            row.label === "Status"
              ? emerald
              : slate950,
        },
      );

      if (
        index <
        rows.length - 1
      ) {
        page.drawLine({
          start: {
            x: contentLeft,
            y: rowY - 13,
          },
          end: {
            x: contentRight,
            y: rowY - 13,
          },
          color: slate200,
          thickness: 0.7,
        });
      }

      rowY -= 29;
    },
  );

  page.drawText(
    "This receipt confirms the transfer information recorded by Novera Bank.",
    {
      x: cardX + 28,
      y: cardY + 27,
      size: 8,
      font: regularFont,
      color: slate400,
    },
  );

  page.drawText(
    `Generated on ${formatTransferDate(
      new Date(),
    )}`,
    {
      x: 42,
      y: 24,
      size: 8,
      font: regularFont,
      color: slate400,
    },
  );

  return pdfDocument.save();
}

export async function GET(
  _request: Request,
  context: RouteContext,
): Promise<Response> {
  try {
    const authenticatedUser =
      await requireKycUser();

    const params =
      await context.params;

    const parsedTransferId =
      transferIdSchema.safeParse(
        params.transferId,
      );

    if (!parsedTransferId.success) {
      return createKycJsonResponse(
        {
          success: false,
          code:
            "INVALID_TRANSFER_ID",
          message:
            "The transfer identifier is invalid.",
        },
        422,
      );
    }

    const transfer =
      await getTransferByIdForUser(
        authenticatedUser.id,
        parsedTransferId.data,
      );

    if (!transfer) {
      return createKycJsonResponse(
        {
          success: false,
          code:
            "TRANSFER_NOT_FOUND",
          message:
            "The requested transfer was not found.",
        },
        404,
      );
    }

    if (
      !transfer.transaction ||
      !transfer.fromAccount ||
      !transfer.toAccount
    ) {
      return createKycJsonResponse(
        {
          success: false,
          code:
            "TRANSFER_DATA_INCOMPLETE",
          message:
            "The transfer receipt cannot be generated because some transfer information is missing.",
        },
        409,
      );
    }

    const transferDate =
      transfer.completedAt ??
      transfer.createdAt;

    const senderName =
      getFullName(
        transfer.fromAccount.user,
      );

    const recipientName =
      getFullName(
        transfer.toAccount.user,
      );

    const senderAccount =
      maskAccountNumber(
        transfer.fromAccount.accountNumber,
      );

    const recipientAccount =
      maskAccountNumber(
        transfer.toAccount.accountNumber,
      );

    const formattedAmount =
      formatMoney(
        transfer.amount.toString(),
        transfer.currency,
      );

    const formattedFee =
      formatMoney(
        transfer.feeAmount.toString(),
        transfer.currency,
      );

    const reference =
      transfer.transaction.reference;

    const pdfBytes =
      await generateTransferReceiptPdf({
        reference,
        status:
          mapTransferStatus(
            transfer.status,
          ),
        transferType:
          transfer.type,
        formattedAmount,
        formattedFee,
        formattedDate:
          formatTransferDate(
            transferDate,
          ),
        senderName,
        senderAccount,
        senderIban:
          transfer.fromAccount.iban,
        senderBic:
          transfer.fromAccount.bic,
        recipientName,
        recipientAccount,
        recipientIban:
          transfer.toAccount.iban,
        recipientBic:
          transfer.toAccount.bic,
      });

    const fileName =
      `novera-transfer-receipt-${sanitizeFileName(
        reference,
      )}.pdf`;

    return new Response(
      pdfBytes as BodyInit,
      {
        status: 200,
        headers: {
          "Content-Type":
            "application/pdf",
          "Content-Disposition":
            `attachment; filename="${fileName}"`,
          "Content-Length":
            String(
              pdfBytes.byteLength,
            ),
          "Cache-Control":
            "private, no-store, max-age=0",
          "X-Content-Type-Options":
            "nosniff",
        },
      },
    );
  } catch (error) {
    if (
      error instanceof
      TransferServiceError
    ) {
      return createKycJsonResponse(
        {
          success: false,
          code: error.code,
          message: error.message,
        },
        error.status,
      );
    }

    console.error(
      "[TRANSFER_RECEIPT_PDF_ROUTE_ERROR]",
      error,
    );

    return handleKycRouteError(
      error,
    );
  }
}