-- DropForeignKey
ALTER TABLE "WithdrawalDestination" DROP CONSTRAINT "WithdrawalDestination_userId_fkey";

-- AddForeignKey
ALTER TABLE "WithdrawalDestination" ADD CONSTRAINT "WithdrawalDestination_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
