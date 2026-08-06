-- CreateTable
CREATE TABLE "TransferConfirmationCode" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "quoteId" TEXT NOT NULL,
    "codeHash" TEXT NOT NULL,
    "attempts" INTEGER NOT NULL DEFAULT 0,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "consumedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "TransferConfirmationCode_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "TransferConfirmationCode_quoteId_key" ON "TransferConfirmationCode"("quoteId");

-- CreateIndex
CREATE INDEX "TransferConfirmationCode_userId_idx" ON "TransferConfirmationCode"("userId");

-- CreateIndex
CREATE INDEX "TransferConfirmationCode_expiresAt_idx" ON "TransferConfirmationCode"("expiresAt");

-- AddForeignKey
ALTER TABLE "TransferConfirmationCode" ADD CONSTRAINT "TransferConfirmationCode_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
