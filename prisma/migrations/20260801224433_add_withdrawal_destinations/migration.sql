-- CreateTable
CREATE TABLE "WithdrawalDestination" (
    "id" TEXT NOT NULL,
    "publicId" UUID NOT NULL,
    "userId" TEXT NOT NULL,
    "methodType" "WithdrawalMethodType" NOT NULL,
    "nickname" VARCHAR(120),
    "accountHolderName" VARCHAR(160) NOT NULL,
    "countryCode" CHAR(2) NOT NULL,
    "currency" CHAR(3) NOT NULL,
    "bankName" VARCHAR(160),
    "iban" VARCHAR(34),
    "normalizedIban" VARCHAR(34),
    "bic" VARCHAR(11),
    "cardBrand" VARCHAR(40),
    "cardLast4" CHAR(4),
    "cardExpiryMonth" INTEGER,
    "cardExpiryYear" INTEGER,
    "providerToken" VARCHAR(255),
    "walletProvider" VARCHAR(80),
    "walletIdentifier" VARCHAR(190),
    "isDefault" BOOLEAN NOT NULL DEFAULT false,
    "isVerified" BOOLEAN NOT NULL DEFAULT false,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "WithdrawalDestination_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "WithdrawalDestination_publicId_key" ON "WithdrawalDestination"("publicId");

-- CreateIndex
CREATE INDEX "WithdrawalDestination_userId_methodType_isActive_idx" ON "WithdrawalDestination"("userId", "methodType", "isActive");

-- CreateIndex
CREATE INDEX "WithdrawalDestination_normalizedIban_idx" ON "WithdrawalDestination"("normalizedIban");

-- AddForeignKey
ALTER TABLE "WithdrawalDestination" ADD CONSTRAINT "WithdrawalDestination_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
