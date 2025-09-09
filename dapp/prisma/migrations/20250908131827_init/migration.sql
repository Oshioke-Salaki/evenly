-- CreateEnum
CREATE TYPE "public"."TransactionType" AS ENUM ('ADD_BILL', 'SETTLE_BILL');

-- CreateTable
CREATE TABLE "public"."transaction_history" (
    "id" TEXT NOT NULL,
    "amount" DOUBLE PRECISION NOT NULL,
    "name" TEXT NOT NULL,
    "paidBy" TEXT NOT NULL,
    "date" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "type" "public"."TransactionType" NOT NULL,
    "groupId" TEXT NOT NULL,
    "userAddress" TEXT NOT NULL,

    CONSTRAINT "transaction_history_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "transaction_history_groupId_idx" ON "public"."transaction_history"("groupId");

-- CreateIndex
CREATE INDEX "transaction_history_userAddress_idx" ON "public"."transaction_history"("userAddress");

-- CreateIndex
CREATE INDEX "transaction_history_date_idx" ON "public"."transaction_history"("date");
