-- CreateTable
CREATE TABLE "Rabbit" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "identifier" TEXT NOT NULL,
    "breed" TEXT,
    "gender" TEXT,
    "birthDate" DATETIME,
    "groupName" TEXT NOT NULL DEFAULT '默认组',
    "status" TEXT NOT NULL DEFAULT 'active',
    "notes" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "WeightRecord" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "rabbitId" TEXT NOT NULL,
    "weight" REAL NOT NULL,
    "recordDate" DATETIME NOT NULL,
    "notes" TEXT,
    "isAbnormal" BOOLEAN NOT NULL DEFAULT false,
    "abnormalReason" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "WeightRecord_rabbitId_fkey" FOREIGN KEY ("rabbitId") REFERENCES "Rabbit" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Medication" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "dosagePerKg" REAL NOT NULL,
    "unit" TEXT NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "notes" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "FeedInventory" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "quantity" REAL NOT NULL,
    "unit" TEXT NOT NULL,
    "minThreshold" REAL NOT NULL,
    "lastUpdated" DATETIME NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateIndex
CREATE UNIQUE INDEX "Rabbit_identifier_key" ON "Rabbit"("identifier");

-- CreateIndex
CREATE INDEX "Rabbit_groupName_idx" ON "Rabbit"("groupName");

-- CreateIndex
CREATE INDEX "Rabbit_status_idx" ON "Rabbit"("status");

-- CreateIndex
CREATE INDEX "WeightRecord_rabbitId_idx" ON "WeightRecord"("rabbitId");

-- CreateIndex
CREATE INDEX "WeightRecord_recordDate_idx" ON "WeightRecord"("recordDate");
