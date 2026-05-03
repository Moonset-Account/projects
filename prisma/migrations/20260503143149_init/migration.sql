-- CreateTable
CREATE TABLE "coffee_beans" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "origin" TEXT NOT NULL,
    "variety" TEXT,
    "process" TEXT,
    "altitude" TEXT,
    "flavorProfile" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "roast_batches" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "batchNumber" TEXT NOT NULL,
    "beanId" TEXT NOT NULL,
    "greenWeight" REAL NOT NULL,
    "roastedWeight" REAL,
    "weightLossPercent" REAL,
    "roastDate" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "roasterName" TEXT,
    "ambientTemp" REAL,
    "humidity" REAL,
    "notes" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "roast_batches_beanId_fkey" FOREIGN KEY ("beanId") REFERENCES "coffee_beans" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "curve_points" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "batchId" TEXT NOT NULL,
    "timeSeconds" INTEGER NOT NULL,
    "temperature" REAL NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "curve_points_batchId_fkey" FOREIGN KEY ("batchId") REFERENCES "roast_batches" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "key_nodes" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "batchId" TEXT NOT NULL,
    "nodeType" TEXT NOT NULL,
    "timeSeconds" INTEGER NOT NULL,
    "temperature" REAL NOT NULL,
    "notes" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "key_nodes_batchId_fkey" FOREIGN KEY ("batchId") REFERENCES "roast_batches" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "cupping_scores" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "batchId" TEXT NOT NULL,
    "cuppingDate" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "cupperName" TEXT,
    "aroma" REAL NOT NULL DEFAULT 0,
    "flavor" REAL NOT NULL DEFAULT 0,
    "aftertaste" REAL NOT NULL DEFAULT 0,
    "acidity" REAL NOT NULL DEFAULT 0,
    "body" REAL NOT NULL DEFAULT 0,
    "uniformity" REAL NOT NULL DEFAULT 0,
    "cleanCup" REAL NOT NULL DEFAULT 0,
    "sweetness" REAL NOT NULL DEFAULT 0,
    "overall" REAL NOT NULL DEFAULT 0,
    "defects" REAL NOT NULL DEFAULT 0,
    "totalScore" REAL NOT NULL DEFAULT 0,
    "notes" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "cupping_scores_batchId_fkey" FOREIGN KEY ("batchId") REFERENCES "roast_batches" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "flavor_tags" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "cuppingScoreId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "category" TEXT,
    "intensity" INTEGER,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "flavor_tags_cuppingScoreId_fkey" FOREIGN KEY ("cuppingScoreId") REFERENCES "cupping_scores" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "inventory" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "batchId" TEXT NOT NULL,
    "currentWeight" REAL NOT NULL,
    "reservedWeight" REAL NOT NULL DEFAULT 0,
    "availableWeight" REAL,
    "status" TEXT NOT NULL DEFAULT 'available',
    "location" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "inventory_batchId_fkey" FOREIGN KEY ("batchId") REFERENCES "roast_batches" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "orders" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "orderNumber" TEXT NOT NULL,
    "customerName" TEXT,
    "orderDate" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "status" TEXT NOT NULL DEFAULT 'pending',
    "totalAmount" REAL,
    "notes" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "order_items" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "orderId" TEXT NOT NULL,
    "inventoryId" TEXT NOT NULL,
    "quantity" REAL NOT NULL,
    "unitPrice" REAL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "order_items_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "orders" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "order_items_inventoryId_fkey" FOREIGN KEY ("inventoryId") REFERENCES "inventory" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "re_roast_suggestions" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "cuppingScoreId" TEXT NOT NULL,
    "suggestedAction" TEXT,
    "reason" TEXT,
    "targetProfile" TEXT,
    "priority" TEXT NOT NULL DEFAULT 'medium',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "re_roast_suggestions_cuppingScoreId_fkey" FOREIGN KEY ("cuppingScoreId") REFERENCES "cupping_scores" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "roast_batches_batchNumber_key" ON "roast_batches"("batchNumber");

-- CreateIndex
CREATE UNIQUE INDEX "inventory_batchId_key" ON "inventory"("batchId");

-- CreateIndex
CREATE UNIQUE INDEX "orders_orderNumber_key" ON "orders"("orderNumber");

-- CreateIndex
CREATE UNIQUE INDEX "re_roast_suggestions_cuppingScoreId_key" ON "re_roast_suggestions"("cuppingScoreId");
