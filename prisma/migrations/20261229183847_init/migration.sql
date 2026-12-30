-- CreateTable
CREATE TABLE "Order" (
    "reference" TEXT NOT NULL PRIMARY KEY,
    "customerName" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "service" TEXT NOT NULL,
    "receivedOn" TEXT NOT NULL,
    "stage" TEXT NOT NULL,
    "stageSince" TEXT NOT NULL,
    "neededBy" TEXT,
    "heldFrom" TEXT,
    "holdReason" TEXT
);

-- CreateTable
CREATE TABLE "OrderChange" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "orderReference" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "fromStage" TEXT NOT NULL,
    "toStage" TEXT NOT NULL,
    "reason" TEXT,
    "changedBy" TEXT NOT NULL,
    "changedAt" DATETIME NOT NULL,
    CONSTRAINT "OrderChange_orderReference_fkey" FOREIGN KEY ("orderReference") REFERENCES "Order" ("reference") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE INDEX "OrderChange_orderReference_idx" ON "OrderChange"("orderReference");
