/*
  Warnings:

  - A unique constraint covering the columns `[normalizedIban]` on the table `Account` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "Account" ADD COLUMN     "bankCode" CHAR(8) NOT NULL DEFAULT '20220800',
ADD COLUMN     "normalizedIban" VARCHAR(34);

-- CreateIndex
CREATE UNIQUE INDEX "Account_normalizedIban_key" ON "Account"("normalizedIban");
