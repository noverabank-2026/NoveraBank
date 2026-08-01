-- CreateEnum
CREATE TYPE "WithdrawalMethodType" AS ENUM ('BANK_TRANSFER', 'DEBIT_CARD', 'MOBILE_WALLET', 'NOVERA_WALLET');

-- CreateEnum
CREATE TYPE "WithdrawalStatus" AS ENUM ('DRAFT', 'PENDING', 'PROCESSING', 'COMPLETED', 'FAILED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "WithdrawalComplianceStatus" AS ENUM ('PENDING', 'APPROVED', 'MANUAL_REVIEW', 'REJECTED', 'BLOCKED');

-- CreateEnum
CREATE TYPE "WalletStatus" AS ENUM ('PENDING', 'ACTIVE', 'RESTRICTED', 'FROZEN', 'CLOSED');

-- CreateEnum
CREATE TYPE "WalletTransactionType" AS ENUM ('TOP_UP', 'WITHDRAWAL', 'TRANSFER_IN', 'TRANSFER_OUT', 'PAYMENT', 'REFUND', 'FEE', 'ADJUSTMENT', 'REVERSAL');

-- CreateEnum
CREATE TYPE "PaymentMethodType" AS ENUM ('VISA', 'MASTERCARD', 'APPLE_PAY', 'GOOGLE_PAY', 'SEPA', 'ACH', 'SWIFT', 'BANK_TRANSFER', 'MOBILE_WALLET', 'OPEN_BANKING');

-- CreateEnum
CREATE TYPE "PaymentMethodStatus" AS ENUM ('ACTIVE', 'INACTIVE', 'DEGRADED', 'MAINTENANCE');

-- CreateEnum
CREATE TYPE "ProviderEnvironment" AS ENUM ('SANDBOX', 'PRODUCTION');

-- CreateEnum
CREATE TYPE "ProviderStatus" AS ENUM ('ACTIVE', 'INACTIVE', 'DEGRADED', 'MAINTENANCE', 'DISABLED');

-- CreateEnum
CREATE TYPE "ProviderHealthStatus" AS ENUM ('UNKNOWN', 'HEALTHY', 'DEGRADED', 'UNAVAILABLE');

-- CreateEnum
CREATE TYPE "CardQualityCheckStatus" AS ENUM ('PENDING', 'PASSED', 'FAILED', 'REWORK_REQUIRED');

-- CreateEnum
CREATE TYPE "EmailCategory" AS ENUM ('REQUESTED', 'APPROVED', 'PRODUCED', 'SHIPPED', 'DELIVERED', 'ACTIVATED', 'LOCKED', 'UNLOCKED', 'REJECTED', 'SECURITY', 'TRANSACTION', 'TRANSFER', 'LOAN', 'DEPOSIT', 'WITHDRAWAL', 'SYSTEM');

-- CreateEnum
CREATE TYPE "EmailDeliveryStatus" AS ENUM ('QUEUED', 'SENT', 'DELIVERED', 'OPENED', 'CLICKED', 'FAILED', 'BOUNCED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "NotificationDeliveryChannel" AS ENUM ('EMAIL', 'PUSH', 'SMS', 'IN_APP', 'WEBHOOK');

-- CreateEnum
CREATE TYPE "NotificationDeliveryStatus" AS ENUM ('QUEUED', 'PROCESSING', 'SENT', 'DELIVERED', 'READ', 'FAILED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "FraudDecision" AS ENUM ('ALLOW', 'REVIEW', 'BLOCK', 'DECLINE', 'CONFIRMED_FRAUD', 'FALSE_POSITIVE');

-- CreateEnum
CREATE TYPE "ComplianceAssessmentType" AS ENUM ('AML', 'KYC', 'PEP', 'SANCTIONS', 'WATCHLIST', 'SOURCE_OF_FUNDS', 'SOURCE_OF_WEALTH', 'ADVERSE_MEDIA', 'TRANSACTION_MONITORING');

-- CreateEnum
CREATE TYPE "ComplianceAssessmentStatus" AS ENUM ('PENDING', 'IN_PROGRESS', 'CLEAR', 'POSSIBLE_MATCH', 'CONFIRMED_MATCH', 'MANUAL_REVIEW', 'REJECTED', 'ERROR');

-- CreateEnum
CREATE TYPE "MaintenanceStatus" AS ENUM ('SCHEDULED', 'ACTIVE', 'COMPLETED', 'CANCELLED');

-- AlterTable
ALTER TABLE "AuditLog" ADD COLUMN     "browser" VARCHAR(120),
ADD COLUMN     "countryCode" CHAR(2),
ADD COLUMN     "deviceId" VARCHAR(160);

-- AlterTable
ALTER TABLE "PhysicalCardRequest" ADD COLUMN     "deliveryAttempts" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "estimatedDeliveryAt" TIMESTAMP(3),
ADD COLUMN     "manufacturer" VARCHAR(160),
ADD COLUMN     "productionCenter" VARCHAR(160),
ADD COLUMN     "productionCompletedAt" TIMESTAMP(3),
ADD COLUMN     "productionStartedAt" TIMESTAMP(3),
ADD COLUMN     "proofOfDelivery" VARCHAR(512),
ADD COLUMN     "qualityCheckNotes" TEXT,
ADD COLUMN     "qualityCheckStatus" "CardQualityCheckStatus" NOT NULL DEFAULT 'PENDING',
ADD COLUMN     "qualityCheckedAt" TIMESTAMP(3),
ADD COLUMN     "receiverName" VARCHAR(160),
ADD COLUMN     "receiverSignature" VARCHAR(512),
ADD COLUMN     "shippingLabel" VARCHAR(512),
ADD COLUMN     "trackingUrl" VARCHAR(512);

-- CreateTable
CREATE TABLE "WithdrawalProvider" (
    "id" TEXT NOT NULL,
    "publicId" UUID NOT NULL,
    "code" VARCHAR(80) NOT NULL,
    "name" VARCHAR(160) NOT NULL,
    "environment" "ProviderEnvironment" NOT NULL DEFAULT 'SANDBOX',
    "status" "ProviderStatus" NOT NULL DEFAULT 'INACTIVE',
    "countries" TEXT[],
    "currencies" TEXT[],
    "priority" INTEGER NOT NULL DEFAULT 100,
    "healthStatus" "ProviderHealthStatus" NOT NULL DEFAULT 'UNKNOWN',
    "lastHealthCheckAt" TIMESTAMP(3),
    "healthMessage" TEXT,
    "configuration" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "WithdrawalProvider_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "WithdrawalMethod" (
    "id" TEXT NOT NULL,
    "publicId" UUID NOT NULL,
    "providerId" TEXT,
    "code" VARCHAR(80) NOT NULL,
    "name" VARCHAR(160) NOT NULL,
    "provider" VARCHAR(120) NOT NULL,
    "type" "WithdrawalMethodType" NOT NULL,
    "country" CHAR(2),
    "currency" CHAR(3),
    "enabled" BOOLEAN NOT NULL DEFAULT true,
    "processingTimeMinutes" INTEGER,
    "processingTimeDescription" VARCHAR(120),
    "minimumAmount" DECIMAL(30,8) NOT NULL DEFAULT 0,
    "maximumAmount" DECIMAL(30,8),
    "fixedFee" DECIMAL(30,8) NOT NULL DEFAULT 0,
    "percentageFee" DECIMAL(12,8) NOT NULL DEFAULT 0,
    "supportsInstantWithdrawal" BOOLEAN NOT NULL DEFAULT false,
    "supportsRecurringWithdrawal" BOOLEAN NOT NULL DEFAULT false,
    "priority" INTEGER NOT NULL DEFAULT 100,
    "metadata" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "WithdrawalMethod_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Withdrawal" (
    "id" TEXT NOT NULL,
    "publicId" UUID NOT NULL,
    "reference" VARCHAR(64) NOT NULL,
    "userId" TEXT NOT NULL,
    "accountId" TEXT NOT NULL,
    "methodId" TEXT NOT NULL,
    "providerId" TEXT,
    "amount" DECIMAL(30,8) NOT NULL,
    "currency" CHAR(3) NOT NULL,
    "fee" DECIMAL(30,8) NOT NULL DEFAULT 0,
    "exchangeRate" DECIMAL(30,12),
    "processingTime" INTEGER,
    "status" "WithdrawalStatus" NOT NULL DEFAULT 'DRAFT',
    "riskScore" INTEGER,
    "complianceStatus" "WithdrawalComplianceStatus" NOT NULL DEFAULT 'PENDING',
    "failureReason" TEXT,
    "destinationDetails" JSONB,
    "idempotencyKey" VARCHAR(160),
    "providerReference" VARCHAR(160),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "completedAt" TIMESTAMP(3),
    "cancelledAt" TIMESTAMP(3),
    "failedAt" TIMESTAMP(3),

    CONSTRAINT "Withdrawal_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "WithdrawalQuote" (
    "id" TEXT NOT NULL,
    "publicId" UUID NOT NULL,
    "withdrawalId" TEXT,
    "methodId" TEXT NOT NULL,
    "amount" DECIMAL(30,8) NOT NULL,
    "currency" CHAR(3) NOT NULL,
    "fee" DECIMAL(30,8) NOT NULL DEFAULT 0,
    "taxes" DECIMAL(30,8) NOT NULL DEFAULT 0,
    "exchangeRate" DECIMAL(30,12),
    "totalDeduction" DECIMAL(30,8) NOT NULL,
    "customerReceives" DECIMAL(30,8) NOT NULL,
    "receiveCurrency" CHAR(3) NOT NULL,
    "quoteToken" VARCHAR(255) NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "usedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "WithdrawalQuote_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "WithdrawalHistoryEvent" (
    "id" TEXT NOT NULL,
    "withdrawalId" TEXT NOT NULL,
    "status" "WithdrawalStatus" NOT NULL,
    "processor" VARCHAR(120),
    "confirmationReference" VARCHAR(160),
    "title" VARCHAR(160) NOT NULL,
    "description" TEXT,
    "adminNotes" TEXT,
    "complianceNotes" TEXT,
    "metadata" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "WithdrawalHistoryEvent_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "WithdrawalLimit" (
    "id" TEXT NOT NULL,
    "userId" TEXT,
    "accountId" TEXT,
    "countryCode" CHAR(2),
    "riskLevel" "RiskLevel",
    "period" "LimitPeriod" NOT NULL,
    "amount" DECIMAL(30,8) NOT NULL,
    "currency" CHAR(3) NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "validFrom" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "validUntil" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "WithdrawalLimit_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Wallet" (
    "id" TEXT NOT NULL,
    "publicId" UUID NOT NULL,
    "userId" TEXT NOT NULL,
    "accountId" TEXT,
    "currency" CHAR(3) NOT NULL,
    "status" "WalletStatus" NOT NULL DEFAULT 'ACTIVE',
    "availableBalance" DECIMAL(30,8) NOT NULL DEFAULT 0,
    "currentBalance" DECIMAL(30,8) NOT NULL DEFAULT 0,
    "reservedBalance" DECIMAL(30,8) NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Wallet_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "WalletTransaction" (
    "id" TEXT NOT NULL,
    "publicId" UUID NOT NULL,
    "walletId" TEXT NOT NULL,
    "transactionId" TEXT,
    "reference" VARCHAR(64) NOT NULL,
    "type" "WalletTransactionType" NOT NULL,
    "direction" "TransactionDirection" NOT NULL,
    "status" "TransactionStatus" NOT NULL DEFAULT 'CREATED',
    "amount" DECIMAL(30,8) NOT NULL,
    "currency" CHAR(3) NOT NULL,
    "balanceBefore" DECIMAL(30,8) NOT NULL,
    "balanceAfter" DECIMAL(30,8) NOT NULL,
    "description" VARCHAR(255),
    "metadata" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "WalletTransaction_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "WalletTopUp" (
    "id" TEXT NOT NULL,
    "publicId" UUID NOT NULL,
    "walletId" TEXT NOT NULL,
    "transactionId" TEXT,
    "paymentMethodId" TEXT,
    "reference" VARCHAR(64) NOT NULL,
    "amount" DECIMAL(30,8) NOT NULL,
    "currency" CHAR(3) NOT NULL,
    "fee" DECIMAL(30,8) NOT NULL DEFAULT 0,
    "status" "TransactionStatus" NOT NULL DEFAULT 'CREATED',
    "provider" VARCHAR(120),
    "providerReference" VARCHAR(160),
    "completedAt" TIMESTAMP(3),
    "failedAt" TIMESTAMP(3),
    "failureReason" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "WalletTopUp_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "WalletWithdrawal" (
    "id" TEXT NOT NULL,
    "publicId" UUID NOT NULL,
    "walletId" TEXT NOT NULL,
    "withdrawalId" TEXT,
    "reference" VARCHAR(64) NOT NULL,
    "amount" DECIMAL(30,8) NOT NULL,
    "currency" CHAR(3) NOT NULL,
    "fee" DECIMAL(30,8) NOT NULL DEFAULT 0,
    "status" "TransactionStatus" NOT NULL DEFAULT 'CREATED',
    "completedAt" TIMESTAMP(3),
    "failedAt" TIMESTAMP(3),
    "failureReason" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "WalletWithdrawal_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "WalletTransfer" (
    "id" TEXT NOT NULL,
    "publicId" UUID NOT NULL,
    "transactionId" TEXT,
    "fromWalletId" TEXT NOT NULL,
    "toWalletId" TEXT NOT NULL,
    "reference" VARCHAR(64) NOT NULL,
    "amount" DECIMAL(30,8) NOT NULL,
    "currency" CHAR(3) NOT NULL,
    "fee" DECIMAL(30,8) NOT NULL DEFAULT 0,
    "status" "TransactionStatus" NOT NULL DEFAULT 'CREATED',
    "completedAt" TIMESTAMP(3),
    "failedAt" TIMESTAMP(3),
    "failureReason" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "WalletTransfer_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "WalletHistoryEvent" (
    "id" TEXT NOT NULL,
    "walletId" TEXT NOT NULL,
    "eventType" VARCHAR(80) NOT NULL,
    "status" "TransactionStatus",
    "reference" VARCHAR(160),
    "description" TEXT,
    "metadata" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "WalletHistoryEvent_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "WalletLimit" (
    "id" TEXT NOT NULL,
    "walletId" TEXT NOT NULL,
    "limitType" VARCHAR(80) NOT NULL,
    "period" "LimitPeriod" NOT NULL,
    "amount" DECIMAL(30,8) NOT NULL,
    "currency" CHAR(3) NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "WalletLimit_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PaymentProvider" (
    "id" TEXT NOT NULL,
    "publicId" UUID NOT NULL,
    "code" VARCHAR(80) NOT NULL,
    "name" VARCHAR(160) NOT NULL,
    "environment" "ProviderEnvironment" NOT NULL DEFAULT 'SANDBOX',
    "status" "ProviderStatus" NOT NULL DEFAULT 'INACTIVE',
    "countries" TEXT[],
    "currencies" TEXT[],
    "priority" INTEGER NOT NULL DEFAULT 100,
    "healthStatus" "ProviderHealthStatus" NOT NULL DEFAULT 'UNKNOWN',
    "lastHealthCheckAt" TIMESTAMP(3),
    "configuration" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PaymentProvider_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PaymentMethod" (
    "id" TEXT NOT NULL,
    "publicId" UUID NOT NULL,
    "providerId" TEXT,
    "code" VARCHAR(80) NOT NULL,
    "type" "PaymentMethodType" NOT NULL,
    "logo" VARCHAR(512),
    "displayName" VARCHAR(160) NOT NULL,
    "provider" VARCHAR(120) NOT NULL,
    "countries" TEXT[],
    "currencies" TEXT[],
    "fixedFee" DECIMAL(30,8) NOT NULL DEFAULT 0,
    "percentageFee" DECIMAL(12,8) NOT NULL DEFAULT 0,
    "minimumAmount" DECIMAL(30,8),
    "maximumAmount" DECIMAL(30,8),
    "processingTimeMinutes" INTEGER,
    "processingTimeDescription" VARCHAR(120),
    "status" "PaymentMethodStatus" NOT NULL DEFAULT 'INACTIVE',
    "priority" INTEGER NOT NULL DEFAULT 100,
    "metadata" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PaymentMethod_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DepositProvider" (
    "id" TEXT NOT NULL,
    "publicId" UUID NOT NULL,
    "code" VARCHAR(80) NOT NULL,
    "name" VARCHAR(160) NOT NULL,
    "environment" "ProviderEnvironment" NOT NULL DEFAULT 'SANDBOX',
    "status" "ProviderStatus" NOT NULL DEFAULT 'INACTIVE',
    "countries" TEXT[],
    "currencies" TEXT[],
    "fixedFee" DECIMAL(30,8) NOT NULL DEFAULT 0,
    "percentageFee" DECIMAL(12,8) NOT NULL DEFAULT 0,
    "priority" INTEGER NOT NULL DEFAULT 100,
    "healthStatus" "ProviderHealthStatus" NOT NULL DEFAULT 'UNKNOWN',
    "lastHealthCheckAt" TIMESTAMP(3),
    "configuration" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "DepositProvider_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ProviderCredential" (
    "id" TEXT NOT NULL,
    "paymentProviderId" TEXT,
    "withdrawalProviderId" TEXT,
    "depositProviderId" TEXT,
    "updatedById" TEXT,
    "keyName" VARCHAR(120) NOT NULL,
    "encryptedValue" TEXT NOT NULL,
    "keyVersion" INTEGER NOT NULL DEFAULT 1,
    "environment" "ProviderEnvironment" NOT NULL,
    "lastRotatedAt" TIMESTAMP(3),
    "expiresAt" TIMESTAMP(3),
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ProviderCredential_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ProviderHealthCheck" (
    "id" TEXT NOT NULL,
    "paymentProviderId" TEXT,
    "withdrawalProviderId" TEXT,
    "depositProviderId" TEXT,
    "status" "ProviderHealthStatus" NOT NULL,
    "responseTimeMs" INTEGER,
    "statusCode" INTEGER,
    "message" TEXT,
    "checkedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ProviderHealthCheck_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Deposit" (
    "id" TEXT NOT NULL,
    "publicId" UUID NOT NULL,
    "reference" VARCHAR(64) NOT NULL,
    "userId" TEXT NOT NULL,
    "accountId" TEXT NOT NULL,
    "transactionId" TEXT,
    "providerId" TEXT,
    "paymentMethodId" TEXT,
    "amount" DECIMAL(30,8) NOT NULL,
    "currency" CHAR(3) NOT NULL,
    "fee" DECIMAL(30,8) NOT NULL DEFAULT 0,
    "status" "TransactionStatus" NOT NULL DEFAULT 'CREATED',
    "providerReference" VARCHAR(160),
    "failureReason" TEXT,
    "completedAt" TIMESTAMP(3),
    "failedAt" TIMESTAMP(3),
    "metadata" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Deposit_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CardTrackingEvent" (
    "id" TEXT NOT NULL,
    "physicalCardRequestId" TEXT NOT NULL,
    "status" "DeliveryStatus" NOT NULL,
    "title" VARCHAR(160) NOT NULL,
    "description" TEXT,
    "location" VARCHAR(160),
    "country" CHAR(2),
    "timestamp" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "carrier" VARCHAR(120),
    "trackingNumber" VARCHAR(160),
    "adminNotes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CardTrackingEvent_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "EmailTracking" (
    "id" TEXT NOT NULL,
    "userId" TEXT,
    "physicalCardRequestId" TEXT,
    "category" "EmailCategory" NOT NULL,
    "recipient" VARCHAR(320) NOT NULL,
    "subject" VARCHAR(255) NOT NULL,
    "provider" VARCHAR(80),
    "providerMessageId" VARCHAR(160),
    "status" "EmailDeliveryStatus" NOT NULL DEFAULT 'QUEUED',
    "opened" BOOLEAN NOT NULL DEFAULT false,
    "clicked" BOOLEAN NOT NULL DEFAULT false,
    "failed" BOOLEAN NOT NULL DEFAULT false,
    "retryCount" INTEGER NOT NULL DEFAULT 0,
    "requestedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "sentAt" TIMESTAMP(3),
    "deliveredAt" TIMESTAMP(3),
    "openedAt" TIMESTAMP(3),
    "clickedAt" TIMESTAMP(3),
    "failedAt" TIMESTAMP(3),
    "failureReason" TEXT,
    "metadata" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "EmailTracking_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "NotificationDelivery" (
    "id" TEXT NOT NULL,
    "notificationId" TEXT NOT NULL,
    "channel" "NotificationDeliveryChannel" NOT NULL,
    "status" "NotificationDeliveryStatus" NOT NULL DEFAULT 'QUEUED',
    "destination" VARCHAR(512),
    "provider" VARCHAR(80),
    "providerMessageId" VARCHAR(160),
    "attemptCount" INTEGER NOT NULL DEFAULT 0,
    "nextAttemptAt" TIMESTAMP(3),
    "sentAt" TIMESTAMP(3),
    "deliveredAt" TIMESTAMP(3),
    "failedAt" TIMESTAMP(3),
    "failureReason" TEXT,
    "metadata" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "NotificationDelivery_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "FraudEvent" (
    "id" TEXT NOT NULL,
    "publicId" UUID NOT NULL,
    "userId" TEXT,
    "accountId" TEXT,
    "transactionId" TEXT,
    "withdrawalId" TEXT,
    "eventType" VARCHAR(120) NOT NULL,
    "riskScore" INTEGER NOT NULL,
    "decision" "FraudDecision" NOT NULL,
    "machineLearningScore" DECIMAL(8,6),
    "manualReview" BOOLEAN NOT NULL DEFAULT false,
    "ruleTriggered" VARCHAR(160),
    "device" VARCHAR(255),
    "ipAddress" INET,
    "country" CHAR(2),
    "velocityData" JSONB,
    "locationMismatch" BOOLEAN NOT NULL DEFAULT false,
    "impossibleTravel" BOOLEAN NOT NULL DEFAULT false,
    "evidence" JSONB,
    "reviewedAt" TIMESTAMP(3),
    "resolvedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "FraudEvent_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ComplianceAssessment" (
    "id" TEXT NOT NULL,
    "publicId" UUID NOT NULL,
    "userId" TEXT,
    "accountId" TEXT,
    "transactionId" TEXT,
    "withdrawalId" TEXT,
    "type" "ComplianceAssessmentType" NOT NULL,
    "status" "ComplianceAssessmentStatus" NOT NULL DEFAULT 'PENDING',
    "riskLevel" "RiskLevel" NOT NULL DEFAULT 'LOW',
    "riskScore" INTEGER,
    "provider" VARCHAR(80),
    "providerReference" VARCHAR(160),
    "matched" BOOLEAN NOT NULL DEFAULT false,
    "sourceOfFunds" TEXT,
    "sourceOfWealth" TEXT,
    "manualReview" BOOLEAN NOT NULL DEFAULT false,
    "result" JSONB,
    "notes" TEXT,
    "reviewedById" TEXT,
    "reviewedAt" TIMESTAMP(3),
    "nextReviewAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ComplianceAssessment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AdminMetricSnapshot" (
    "id" TEXT NOT NULL,
    "createdById" TEXT,
    "periodStart" TIMESTAMP(3) NOT NULL,
    "periodEnd" TIMESTAMP(3) NOT NULL,
    "countryCode" CHAR(2),
    "currency" CHAR(3),
    "withdrawalsCount" BIGINT NOT NULL DEFAULT 0,
    "withdrawalsAmount" DECIMAL(30,8) NOT NULL DEFAULT 0,
    "depositsCount" BIGINT NOT NULL DEFAULT 0,
    "depositsAmount" DECIMAL(30,8) NOT NULL DEFAULT 0,
    "transfersCount" BIGINT NOT NULL DEFAULT 0,
    "transfersAmount" DECIMAL(30,8) NOT NULL DEFAULT 0,
    "cardsCount" BIGINT NOT NULL DEFAULT 0,
    "loansCount" BIGINT NOT NULL DEFAULT 0,
    "kycPendingCount" BIGINT NOT NULL DEFAULT 0,
    "revenueAmount" DECIMAL(30,8) NOT NULL DEFAULT 0,
    "feesAmount" DECIMAL(30,8) NOT NULL DEFAULT 0,
    "pendingApprovalsCount" BIGINT NOT NULL DEFAULT 0,
    "fraudAlertsCount" BIGINT NOT NULL DEFAULT 0,
    "complianceAlertsCount" BIGINT NOT NULL DEFAULT 0,
    "metadata" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AdminMetricSnapshot_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Country" (
    "id" TEXT NOT NULL,
    "code" CHAR(2) NOT NULL,
    "iso3Code" CHAR(3) NOT NULL,
    "name" VARCHAR(120) NOT NULL,
    "phoneCode" VARCHAR(8),
    "defaultCurrency" CHAR(3),
    "enabled" BOOLEAN NOT NULL DEFAULT true,
    "supportsKyc" BOOLEAN NOT NULL DEFAULT true,
    "supportsCards" BOOLEAN NOT NULL DEFAULT true,
    "supportsLoans" BOOLEAN NOT NULL DEFAULT false,
    "riskLevel" "RiskLevel" NOT NULL DEFAULT 'LOW',
    "metadata" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Country_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Currency" (
    "id" TEXT NOT NULL,
    "code" CHAR(3) NOT NULL,
    "name" VARCHAR(120) NOT NULL,
    "symbol" VARCHAR(16),
    "decimalPlaces" INTEGER NOT NULL DEFAULT 2,
    "enabled" BOOLEAN NOT NULL DEFAULT true,
    "isBaseCurrency" BOOLEAN NOT NULL DEFAULT false,
    "metadata" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Currency_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "FeeConfiguration" (
    "id" TEXT NOT NULL,
    "code" VARCHAR(80) NOT NULL,
    "name" VARCHAR(160) NOT NULL,
    "operationType" VARCHAR(80) NOT NULL,
    "countryId" TEXT,
    "currencyId" TEXT,
    "riskLevel" "RiskLevel",
    "feeType" "FeeType" NOT NULL,
    "fixedAmount" DECIMAL(30,8),
    "percentageRate" DECIMAL(12,8),
    "minimumFee" DECIMAL(30,8),
    "maximumFee" DECIMAL(30,8),
    "priority" INTEGER NOT NULL DEFAULT 100,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "validFrom" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "validUntil" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "FeeConfiguration_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "LimitConfiguration" (
    "id" TEXT NOT NULL,
    "code" VARCHAR(80) NOT NULL,
    "name" VARCHAR(160) NOT NULL,
    "operationType" VARCHAR(80) NOT NULL,
    "countryId" TEXT,
    "currencyId" TEXT,
    "riskLevel" "RiskLevel",
    "period" "LimitPeriod" NOT NULL,
    "amount" DECIMAL(30,8) NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "validFrom" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "validUntil" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "LimitConfiguration_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "FeatureFlag" (
    "id" TEXT NOT NULL,
    "key" VARCHAR(160) NOT NULL,
    "description" TEXT,
    "enabled" BOOLEAN NOT NULL DEFAULT false,
    "rollout" INTEGER NOT NULL DEFAULT 0,
    "countries" TEXT[],
    "userRoles" TEXT[],
    "conditions" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "FeatureFlag_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MaintenanceWindow" (
    "id" TEXT NOT NULL,
    "title" VARCHAR(160) NOT NULL,
    "description" TEXT,
    "status" "MaintenanceStatus" NOT NULL DEFAULT 'SCHEDULED',
    "startsAt" TIMESTAMP(3) NOT NULL,
    "endsAt" TIMESTAMP(3) NOT NULL,
    "services" TEXT[],
    "countries" TEXT[],
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "MaintenanceWindow_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "WithdrawalProvider_publicId_key" ON "WithdrawalProvider"("publicId");

-- CreateIndex
CREATE UNIQUE INDEX "WithdrawalProvider_code_key" ON "WithdrawalProvider"("code");

-- CreateIndex
CREATE INDEX "WithdrawalProvider_status_priority_idx" ON "WithdrawalProvider"("status", "priority");

-- CreateIndex
CREATE INDEX "WithdrawalProvider_healthStatus_idx" ON "WithdrawalProvider"("healthStatus");

-- CreateIndex
CREATE UNIQUE INDEX "WithdrawalMethod_publicId_key" ON "WithdrawalMethod"("publicId");

-- CreateIndex
CREATE UNIQUE INDEX "WithdrawalMethod_code_key" ON "WithdrawalMethod"("code");

-- CreateIndex
CREATE INDEX "WithdrawalMethod_enabled_priority_idx" ON "WithdrawalMethod"("enabled", "priority");

-- CreateIndex
CREATE INDEX "WithdrawalMethod_country_currency_idx" ON "WithdrawalMethod"("country", "currency");

-- CreateIndex
CREATE INDEX "WithdrawalMethod_providerId_idx" ON "WithdrawalMethod"("providerId");

-- CreateIndex
CREATE UNIQUE INDEX "WithdrawalMethod_provider_type_country_currency_key" ON "WithdrawalMethod"("provider", "type", "country", "currency");

-- CreateIndex
CREATE UNIQUE INDEX "Withdrawal_publicId_key" ON "Withdrawal"("publicId");

-- CreateIndex
CREATE UNIQUE INDEX "Withdrawal_reference_key" ON "Withdrawal"("reference");

-- CreateIndex
CREATE UNIQUE INDEX "Withdrawal_idempotencyKey_key" ON "Withdrawal"("idempotencyKey");

-- CreateIndex
CREATE UNIQUE INDEX "Withdrawal_providerReference_key" ON "Withdrawal"("providerReference");

-- CreateIndex
CREATE INDEX "Withdrawal_userId_createdAt_idx" ON "Withdrawal"("userId", "createdAt");

-- CreateIndex
CREATE INDEX "Withdrawal_accountId_createdAt_idx" ON "Withdrawal"("accountId", "createdAt");

-- CreateIndex
CREATE INDEX "Withdrawal_status_createdAt_idx" ON "Withdrawal"("status", "createdAt");

-- CreateIndex
CREATE INDEX "Withdrawal_methodId_status_idx" ON "Withdrawal"("methodId", "status");

-- CreateIndex
CREATE INDEX "Withdrawal_providerId_createdAt_idx" ON "Withdrawal"("providerId", "createdAt");

-- CreateIndex
CREATE INDEX "Withdrawal_complianceStatus_createdAt_idx" ON "Withdrawal"("complianceStatus", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "WithdrawalQuote_publicId_key" ON "WithdrawalQuote"("publicId");

-- CreateIndex
CREATE UNIQUE INDEX "WithdrawalQuote_quoteToken_key" ON "WithdrawalQuote"("quoteToken");

-- CreateIndex
CREATE INDEX "WithdrawalQuote_withdrawalId_idx" ON "WithdrawalQuote"("withdrawalId");

-- CreateIndex
CREATE INDEX "WithdrawalQuote_methodId_createdAt_idx" ON "WithdrawalQuote"("methodId", "createdAt");

-- CreateIndex
CREATE INDEX "WithdrawalQuote_expiresAt_usedAt_idx" ON "WithdrawalQuote"("expiresAt", "usedAt");

-- CreateIndex
CREATE INDEX "WithdrawalHistoryEvent_withdrawalId_createdAt_idx" ON "WithdrawalHistoryEvent"("withdrawalId", "createdAt");

-- CreateIndex
CREATE INDEX "WithdrawalHistoryEvent_status_createdAt_idx" ON "WithdrawalHistoryEvent"("status", "createdAt");

-- CreateIndex
CREATE INDEX "WithdrawalHistoryEvent_confirmationReference_idx" ON "WithdrawalHistoryEvent"("confirmationReference");

-- CreateIndex
CREATE INDEX "WithdrawalLimit_userId_isActive_idx" ON "WithdrawalLimit"("userId", "isActive");

-- CreateIndex
CREATE INDEX "WithdrawalLimit_accountId_isActive_idx" ON "WithdrawalLimit"("accountId", "isActive");

-- CreateIndex
CREATE INDEX "WithdrawalLimit_countryCode_riskLevel_period_idx" ON "WithdrawalLimit"("countryCode", "riskLevel", "period");

-- CreateIndex
CREATE INDEX "WithdrawalLimit_validFrom_validUntil_idx" ON "WithdrawalLimit"("validFrom", "validUntil");

-- CreateIndex
CREATE UNIQUE INDEX "WithdrawalLimit_userId_accountId_countryCode_riskLevel_peri_key" ON "WithdrawalLimit"("userId", "accountId", "countryCode", "riskLevel", "period", "currency");

-- CreateIndex
CREATE UNIQUE INDEX "Wallet_publicId_key" ON "Wallet"("publicId");

-- CreateIndex
CREATE INDEX "Wallet_userId_status_idx" ON "Wallet"("userId", "status");

-- CreateIndex
CREATE INDEX "Wallet_currency_status_idx" ON "Wallet"("currency", "status");

-- CreateIndex
CREATE UNIQUE INDEX "Wallet_userId_currency_key" ON "Wallet"("userId", "currency");

-- CreateIndex
CREATE UNIQUE INDEX "Wallet_accountId_key" ON "Wallet"("accountId");

-- CreateIndex
CREATE UNIQUE INDEX "WalletTransaction_publicId_key" ON "WalletTransaction"("publicId");

-- CreateIndex
CREATE UNIQUE INDEX "WalletTransaction_reference_key" ON "WalletTransaction"("reference");

-- CreateIndex
CREATE INDEX "WalletTransaction_walletId_createdAt_idx" ON "WalletTransaction"("walletId", "createdAt");

-- CreateIndex
CREATE INDEX "WalletTransaction_transactionId_idx" ON "WalletTransaction"("transactionId");

-- CreateIndex
CREATE INDEX "WalletTransaction_status_createdAt_idx" ON "WalletTransaction"("status", "createdAt");

-- CreateIndex
CREATE INDEX "WalletTransaction_type_createdAt_idx" ON "WalletTransaction"("type", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "WalletTopUp_publicId_key" ON "WalletTopUp"("publicId");

-- CreateIndex
CREATE UNIQUE INDEX "WalletTopUp_reference_key" ON "WalletTopUp"("reference");

-- CreateIndex
CREATE UNIQUE INDEX "WalletTopUp_providerReference_key" ON "WalletTopUp"("providerReference");

-- CreateIndex
CREATE INDEX "WalletTopUp_walletId_createdAt_idx" ON "WalletTopUp"("walletId", "createdAt");

-- CreateIndex
CREATE INDEX "WalletTopUp_status_createdAt_idx" ON "WalletTopUp"("status", "createdAt");

-- CreateIndex
CREATE INDEX "WalletTopUp_paymentMethodId_idx" ON "WalletTopUp"("paymentMethodId");

-- CreateIndex
CREATE UNIQUE INDEX "WalletWithdrawal_publicId_key" ON "WalletWithdrawal"("publicId");

-- CreateIndex
CREATE UNIQUE INDEX "WalletWithdrawal_withdrawalId_key" ON "WalletWithdrawal"("withdrawalId");

-- CreateIndex
CREATE UNIQUE INDEX "WalletWithdrawal_reference_key" ON "WalletWithdrawal"("reference");

-- CreateIndex
CREATE INDEX "WalletWithdrawal_walletId_createdAt_idx" ON "WalletWithdrawal"("walletId", "createdAt");

-- CreateIndex
CREATE INDEX "WalletWithdrawal_status_createdAt_idx" ON "WalletWithdrawal"("status", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "WalletTransfer_publicId_key" ON "WalletTransfer"("publicId");

-- CreateIndex
CREATE UNIQUE INDEX "WalletTransfer_reference_key" ON "WalletTransfer"("reference");

-- CreateIndex
CREATE INDEX "WalletTransfer_fromWalletId_createdAt_idx" ON "WalletTransfer"("fromWalletId", "createdAt");

-- CreateIndex
CREATE INDEX "WalletTransfer_toWalletId_createdAt_idx" ON "WalletTransfer"("toWalletId", "createdAt");

-- CreateIndex
CREATE INDEX "WalletTransfer_status_createdAt_idx" ON "WalletTransfer"("status", "createdAt");

-- CreateIndex
CREATE INDEX "WalletHistoryEvent_walletId_createdAt_idx" ON "WalletHistoryEvent"("walletId", "createdAt");

-- CreateIndex
CREATE INDEX "WalletHistoryEvent_eventType_createdAt_idx" ON "WalletHistoryEvent"("eventType", "createdAt");

-- CreateIndex
CREATE INDEX "WalletLimit_walletId_isActive_idx" ON "WalletLimit"("walletId", "isActive");

-- CreateIndex
CREATE UNIQUE INDEX "WalletLimit_walletId_limitType_period_currency_key" ON "WalletLimit"("walletId", "limitType", "period", "currency");

-- CreateIndex
CREATE UNIQUE INDEX "PaymentProvider_publicId_key" ON "PaymentProvider"("publicId");

-- CreateIndex
CREATE UNIQUE INDEX "PaymentProvider_code_key" ON "PaymentProvider"("code");

-- CreateIndex
CREATE INDEX "PaymentProvider_status_priority_idx" ON "PaymentProvider"("status", "priority");

-- CreateIndex
CREATE INDEX "PaymentProvider_healthStatus_idx" ON "PaymentProvider"("healthStatus");

-- CreateIndex
CREATE UNIQUE INDEX "PaymentMethod_publicId_key" ON "PaymentMethod"("publicId");

-- CreateIndex
CREATE UNIQUE INDEX "PaymentMethod_code_key" ON "PaymentMethod"("code");

-- CreateIndex
CREATE INDEX "PaymentMethod_status_priority_idx" ON "PaymentMethod"("status", "priority");

-- CreateIndex
CREATE INDEX "PaymentMethod_type_status_idx" ON "PaymentMethod"("type", "status");

-- CreateIndex
CREATE INDEX "PaymentMethod_providerId_idx" ON "PaymentMethod"("providerId");

-- CreateIndex
CREATE UNIQUE INDEX "DepositProvider_publicId_key" ON "DepositProvider"("publicId");

-- CreateIndex
CREATE UNIQUE INDEX "DepositProvider_code_key" ON "DepositProvider"("code");

-- CreateIndex
CREATE INDEX "DepositProvider_status_priority_idx" ON "DepositProvider"("status", "priority");

-- CreateIndex
CREATE INDEX "DepositProvider_healthStatus_idx" ON "DepositProvider"("healthStatus");

-- CreateIndex
CREATE INDEX "ProviderCredential_paymentProviderId_isActive_idx" ON "ProviderCredential"("paymentProviderId", "isActive");

-- CreateIndex
CREATE INDEX "ProviderCredential_withdrawalProviderId_isActive_idx" ON "ProviderCredential"("withdrawalProviderId", "isActive");

-- CreateIndex
CREATE INDEX "ProviderCredential_depositProviderId_isActive_idx" ON "ProviderCredential"("depositProviderId", "isActive");

-- CreateIndex
CREATE INDEX "ProviderCredential_expiresAt_idx" ON "ProviderCredential"("expiresAt");

-- CreateIndex
CREATE UNIQUE INDEX "ProviderCredential_paymentProviderId_withdrawalProviderId_d_key" ON "ProviderCredential"("paymentProviderId", "withdrawalProviderId", "depositProviderId", "keyName", "environment");

-- CreateIndex
CREATE INDEX "ProviderHealthCheck_paymentProviderId_checkedAt_idx" ON "ProviderHealthCheck"("paymentProviderId", "checkedAt");

-- CreateIndex
CREATE INDEX "ProviderHealthCheck_withdrawalProviderId_checkedAt_idx" ON "ProviderHealthCheck"("withdrawalProviderId", "checkedAt");

-- CreateIndex
CREATE INDEX "ProviderHealthCheck_depositProviderId_checkedAt_idx" ON "ProviderHealthCheck"("depositProviderId", "checkedAt");

-- CreateIndex
CREATE INDEX "ProviderHealthCheck_status_checkedAt_idx" ON "ProviderHealthCheck"("status", "checkedAt");

-- CreateIndex
CREATE UNIQUE INDEX "Deposit_publicId_key" ON "Deposit"("publicId");

-- CreateIndex
CREATE UNIQUE INDEX "Deposit_reference_key" ON "Deposit"("reference");

-- CreateIndex
CREATE UNIQUE INDEX "Deposit_providerReference_key" ON "Deposit"("providerReference");

-- CreateIndex
CREATE INDEX "Deposit_userId_createdAt_idx" ON "Deposit"("userId", "createdAt");

-- CreateIndex
CREATE INDEX "Deposit_accountId_createdAt_idx" ON "Deposit"("accountId", "createdAt");

-- CreateIndex
CREATE INDEX "Deposit_status_createdAt_idx" ON "Deposit"("status", "createdAt");

-- CreateIndex
CREATE INDEX "Deposit_providerId_createdAt_idx" ON "Deposit"("providerId", "createdAt");

-- CreateIndex
CREATE INDEX "Deposit_paymentMethodId_idx" ON "Deposit"("paymentMethodId");

-- CreateIndex
CREATE INDEX "CardTrackingEvent_physicalCardRequestId_timestamp_idx" ON "CardTrackingEvent"("physicalCardRequestId", "timestamp");

-- CreateIndex
CREATE INDEX "CardTrackingEvent_status_timestamp_idx" ON "CardTrackingEvent"("status", "timestamp");

-- CreateIndex
CREATE INDEX "CardTrackingEvent_trackingNumber_idx" ON "CardTrackingEvent"("trackingNumber");

-- CreateIndex
CREATE UNIQUE INDEX "EmailTracking_providerMessageId_key" ON "EmailTracking"("providerMessageId");

-- CreateIndex
CREATE INDEX "EmailTracking_userId_createdAt_idx" ON "EmailTracking"("userId", "createdAt");

-- CreateIndex
CREATE INDEX "EmailTracking_physicalCardRequestId_createdAt_idx" ON "EmailTracking"("physicalCardRequestId", "createdAt");

-- CreateIndex
CREATE INDEX "EmailTracking_status_createdAt_idx" ON "EmailTracking"("status", "createdAt");

-- CreateIndex
CREATE INDEX "EmailTracking_recipient_createdAt_idx" ON "EmailTracking"("recipient", "createdAt");

-- CreateIndex
CREATE INDEX "NotificationDelivery_status_nextAttemptAt_idx" ON "NotificationDelivery"("status", "nextAttemptAt");

-- CreateIndex
CREATE INDEX "NotificationDelivery_providerMessageId_idx" ON "NotificationDelivery"("providerMessageId");

-- CreateIndex
CREATE UNIQUE INDEX "NotificationDelivery_notificationId_channel_destination_key" ON "NotificationDelivery"("notificationId", "channel", "destination");

-- CreateIndex
CREATE UNIQUE INDEX "FraudEvent_publicId_key" ON "FraudEvent"("publicId");

-- CreateIndex
CREATE INDEX "FraudEvent_userId_createdAt_idx" ON "FraudEvent"("userId", "createdAt");

-- CreateIndex
CREATE INDEX "FraudEvent_accountId_createdAt_idx" ON "FraudEvent"("accountId", "createdAt");

-- CreateIndex
CREATE INDEX "FraudEvent_transactionId_idx" ON "FraudEvent"("transactionId");

-- CreateIndex
CREATE INDEX "FraudEvent_withdrawalId_idx" ON "FraudEvent"("withdrawalId");

-- CreateIndex
CREATE INDEX "FraudEvent_decision_riskScore_createdAt_idx" ON "FraudEvent"("decision", "riskScore", "createdAt");

-- CreateIndex
CREATE INDEX "FraudEvent_ipAddress_createdAt_idx" ON "FraudEvent"("ipAddress", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "ComplianceAssessment_publicId_key" ON "ComplianceAssessment"("publicId");

-- CreateIndex
CREATE INDEX "ComplianceAssessment_userId_type_createdAt_idx" ON "ComplianceAssessment"("userId", "type", "createdAt");

-- CreateIndex
CREATE INDEX "ComplianceAssessment_accountId_createdAt_idx" ON "ComplianceAssessment"("accountId", "createdAt");

-- CreateIndex
CREATE INDEX "ComplianceAssessment_transactionId_idx" ON "ComplianceAssessment"("transactionId");

-- CreateIndex
CREATE INDEX "ComplianceAssessment_withdrawalId_idx" ON "ComplianceAssessment"("withdrawalId");

-- CreateIndex
CREATE INDEX "ComplianceAssessment_status_riskLevel_createdAt_idx" ON "ComplianceAssessment"("status", "riskLevel", "createdAt");

-- CreateIndex
CREATE INDEX "ComplianceAssessment_nextReviewAt_idx" ON "ComplianceAssessment"("nextReviewAt");

-- CreateIndex
CREATE INDEX "AdminMetricSnapshot_periodEnd_idx" ON "AdminMetricSnapshot"("periodEnd");

-- CreateIndex
CREATE INDEX "AdminMetricSnapshot_countryCode_currency_periodEnd_idx" ON "AdminMetricSnapshot"("countryCode", "currency", "periodEnd");

-- CreateIndex
CREATE UNIQUE INDEX "AdminMetricSnapshot_periodStart_periodEnd_countryCode_curre_key" ON "AdminMetricSnapshot"("periodStart", "periodEnd", "countryCode", "currency");

-- CreateIndex
CREATE UNIQUE INDEX "Country_code_key" ON "Country"("code");

-- CreateIndex
CREATE UNIQUE INDEX "Country_iso3Code_key" ON "Country"("iso3Code");

-- CreateIndex
CREATE UNIQUE INDEX "Country_name_key" ON "Country"("name");

-- CreateIndex
CREATE INDEX "Country_enabled_name_idx" ON "Country"("enabled", "name");

-- CreateIndex
CREATE INDEX "Country_riskLevel_idx" ON "Country"("riskLevel");

-- CreateIndex
CREATE UNIQUE INDEX "Currency_code_key" ON "Currency"("code");

-- CreateIndex
CREATE INDEX "Currency_enabled_name_idx" ON "Currency"("enabled", "name");

-- CreateIndex
CREATE UNIQUE INDEX "FeeConfiguration_code_key" ON "FeeConfiguration"("code");

-- CreateIndex
CREATE INDEX "FeeConfiguration_operationType_isActive_priority_idx" ON "FeeConfiguration"("operationType", "isActive", "priority");

-- CreateIndex
CREATE INDEX "FeeConfiguration_countryId_currencyId_idx" ON "FeeConfiguration"("countryId", "currencyId");

-- CreateIndex
CREATE INDEX "FeeConfiguration_validFrom_validUntil_idx" ON "FeeConfiguration"("validFrom", "validUntil");

-- CreateIndex
CREATE UNIQUE INDEX "LimitConfiguration_code_key" ON "LimitConfiguration"("code");

-- CreateIndex
CREATE INDEX "LimitConfiguration_operationType_period_isActive_idx" ON "LimitConfiguration"("operationType", "period", "isActive");

-- CreateIndex
CREATE INDEX "LimitConfiguration_countryId_currencyId_riskLevel_idx" ON "LimitConfiguration"("countryId", "currencyId", "riskLevel");

-- CreateIndex
CREATE INDEX "LimitConfiguration_validFrom_validUntil_idx" ON "LimitConfiguration"("validFrom", "validUntil");

-- CreateIndex
CREATE UNIQUE INDEX "FeatureFlag_key_key" ON "FeatureFlag"("key");

-- CreateIndex
CREATE INDEX "FeatureFlag_enabled_key_idx" ON "FeatureFlag"("enabled", "key");

-- CreateIndex
CREATE INDEX "MaintenanceWindow_status_startsAt_idx" ON "MaintenanceWindow"("status", "startsAt");

-- CreateIndex
CREATE INDEX "MaintenanceWindow_startsAt_endsAt_idx" ON "MaintenanceWindow"("startsAt", "endsAt");

-- AddForeignKey
ALTER TABLE "WithdrawalMethod" ADD CONSTRAINT "WithdrawalMethod_providerId_fkey" FOREIGN KEY ("providerId") REFERENCES "WithdrawalProvider"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Withdrawal" ADD CONSTRAINT "Withdrawal_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Withdrawal" ADD CONSTRAINT "Withdrawal_accountId_fkey" FOREIGN KEY ("accountId") REFERENCES "Account"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Withdrawal" ADD CONSTRAINT "Withdrawal_methodId_fkey" FOREIGN KEY ("methodId") REFERENCES "WithdrawalMethod"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Withdrawal" ADD CONSTRAINT "Withdrawal_providerId_fkey" FOREIGN KEY ("providerId") REFERENCES "WithdrawalProvider"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WithdrawalQuote" ADD CONSTRAINT "WithdrawalQuote_withdrawalId_fkey" FOREIGN KEY ("withdrawalId") REFERENCES "Withdrawal"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WithdrawalQuote" ADD CONSTRAINT "WithdrawalQuote_methodId_fkey" FOREIGN KEY ("methodId") REFERENCES "WithdrawalMethod"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WithdrawalHistoryEvent" ADD CONSTRAINT "WithdrawalHistoryEvent_withdrawalId_fkey" FOREIGN KEY ("withdrawalId") REFERENCES "Withdrawal"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WithdrawalLimit" ADD CONSTRAINT "WithdrawalLimit_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WithdrawalLimit" ADD CONSTRAINT "WithdrawalLimit_accountId_fkey" FOREIGN KEY ("accountId") REFERENCES "Account"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Wallet" ADD CONSTRAINT "Wallet_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Wallet" ADD CONSTRAINT "Wallet_accountId_fkey" FOREIGN KEY ("accountId") REFERENCES "Account"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WalletTransaction" ADD CONSTRAINT "WalletTransaction_walletId_fkey" FOREIGN KEY ("walletId") REFERENCES "Wallet"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WalletTransaction" ADD CONSTRAINT "WalletTransaction_transactionId_fkey" FOREIGN KEY ("transactionId") REFERENCES "Transaction"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WalletTopUp" ADD CONSTRAINT "WalletTopUp_walletId_fkey" FOREIGN KEY ("walletId") REFERENCES "Wallet"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WalletTopUp" ADD CONSTRAINT "WalletTopUp_transactionId_fkey" FOREIGN KEY ("transactionId") REFERENCES "Transaction"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WalletTopUp" ADD CONSTRAINT "WalletTopUp_paymentMethodId_fkey" FOREIGN KEY ("paymentMethodId") REFERENCES "PaymentMethod"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WalletWithdrawal" ADD CONSTRAINT "WalletWithdrawal_walletId_fkey" FOREIGN KEY ("walletId") REFERENCES "Wallet"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WalletWithdrawal" ADD CONSTRAINT "WalletWithdrawal_withdrawalId_fkey" FOREIGN KEY ("withdrawalId") REFERENCES "Withdrawal"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WalletTransfer" ADD CONSTRAINT "WalletTransfer_transactionId_fkey" FOREIGN KEY ("transactionId") REFERENCES "Transaction"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WalletTransfer" ADD CONSTRAINT "WalletTransfer_fromWalletId_fkey" FOREIGN KEY ("fromWalletId") REFERENCES "Wallet"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WalletTransfer" ADD CONSTRAINT "WalletTransfer_toWalletId_fkey" FOREIGN KEY ("toWalletId") REFERENCES "Wallet"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WalletHistoryEvent" ADD CONSTRAINT "WalletHistoryEvent_walletId_fkey" FOREIGN KEY ("walletId") REFERENCES "Wallet"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WalletLimit" ADD CONSTRAINT "WalletLimit_walletId_fkey" FOREIGN KEY ("walletId") REFERENCES "Wallet"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PaymentMethod" ADD CONSTRAINT "PaymentMethod_providerId_fkey" FOREIGN KEY ("providerId") REFERENCES "PaymentProvider"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProviderCredential" ADD CONSTRAINT "ProviderCredential_paymentProviderId_fkey" FOREIGN KEY ("paymentProviderId") REFERENCES "PaymentProvider"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProviderCredential" ADD CONSTRAINT "ProviderCredential_withdrawalProviderId_fkey" FOREIGN KEY ("withdrawalProviderId") REFERENCES "WithdrawalProvider"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProviderCredential" ADD CONSTRAINT "ProviderCredential_depositProviderId_fkey" FOREIGN KEY ("depositProviderId") REFERENCES "DepositProvider"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProviderCredential" ADD CONSTRAINT "ProviderCredential_updatedById_fkey" FOREIGN KEY ("updatedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProviderHealthCheck" ADD CONSTRAINT "ProviderHealthCheck_paymentProviderId_fkey" FOREIGN KEY ("paymentProviderId") REFERENCES "PaymentProvider"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProviderHealthCheck" ADD CONSTRAINT "ProviderHealthCheck_withdrawalProviderId_fkey" FOREIGN KEY ("withdrawalProviderId") REFERENCES "WithdrawalProvider"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProviderHealthCheck" ADD CONSTRAINT "ProviderHealthCheck_depositProviderId_fkey" FOREIGN KEY ("depositProviderId") REFERENCES "DepositProvider"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Deposit" ADD CONSTRAINT "Deposit_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Deposit" ADD CONSTRAINT "Deposit_accountId_fkey" FOREIGN KEY ("accountId") REFERENCES "Account"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Deposit" ADD CONSTRAINT "Deposit_transactionId_fkey" FOREIGN KEY ("transactionId") REFERENCES "Transaction"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Deposit" ADD CONSTRAINT "Deposit_providerId_fkey" FOREIGN KEY ("providerId") REFERENCES "DepositProvider"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Deposit" ADD CONSTRAINT "Deposit_paymentMethodId_fkey" FOREIGN KEY ("paymentMethodId") REFERENCES "PaymentMethod"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CardTrackingEvent" ADD CONSTRAINT "CardTrackingEvent_physicalCardRequestId_fkey" FOREIGN KEY ("physicalCardRequestId") REFERENCES "PhysicalCardRequest"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EmailTracking" ADD CONSTRAINT "EmailTracking_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EmailTracking" ADD CONSTRAINT "EmailTracking_physicalCardRequestId_fkey" FOREIGN KEY ("physicalCardRequestId") REFERENCES "PhysicalCardRequest"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "NotificationDelivery" ADD CONSTRAINT "NotificationDelivery_notificationId_fkey" FOREIGN KEY ("notificationId") REFERENCES "Notification"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FraudEvent" ADD CONSTRAINT "FraudEvent_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FraudEvent" ADD CONSTRAINT "FraudEvent_accountId_fkey" FOREIGN KEY ("accountId") REFERENCES "Account"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FraudEvent" ADD CONSTRAINT "FraudEvent_transactionId_fkey" FOREIGN KEY ("transactionId") REFERENCES "Transaction"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FraudEvent" ADD CONSTRAINT "FraudEvent_withdrawalId_fkey" FOREIGN KEY ("withdrawalId") REFERENCES "Withdrawal"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ComplianceAssessment" ADD CONSTRAINT "ComplianceAssessment_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ComplianceAssessment" ADD CONSTRAINT "ComplianceAssessment_accountId_fkey" FOREIGN KEY ("accountId") REFERENCES "Account"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ComplianceAssessment" ADD CONSTRAINT "ComplianceAssessment_transactionId_fkey" FOREIGN KEY ("transactionId") REFERENCES "Transaction"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ComplianceAssessment" ADD CONSTRAINT "ComplianceAssessment_withdrawalId_fkey" FOREIGN KEY ("withdrawalId") REFERENCES "Withdrawal"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AdminMetricSnapshot" ADD CONSTRAINT "AdminMetricSnapshot_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FeeConfiguration" ADD CONSTRAINT "FeeConfiguration_countryId_fkey" FOREIGN KEY ("countryId") REFERENCES "Country"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FeeConfiguration" ADD CONSTRAINT "FeeConfiguration_currencyId_fkey" FOREIGN KEY ("currencyId") REFERENCES "Currency"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LimitConfiguration" ADD CONSTRAINT "LimitConfiguration_countryId_fkey" FOREIGN KEY ("countryId") REFERENCES "Country"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LimitConfiguration" ADD CONSTRAINT "LimitConfiguration_currencyId_fkey" FOREIGN KEY ("currencyId") REFERENCES "Currency"("id") ON DELETE SET NULL ON UPDATE CASCADE;
