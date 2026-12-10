CREATE TABLE "AppRecord" (
    "collection" TEXT NOT NULL,
    "id" TEXT NOT NULL,
    "data" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "AppRecord_pkey" PRIMARY KEY ("collection", "id")
);

CREATE INDEX "AppRecord_collection_updatedAt_idx" ON "AppRecord"("collection", "updatedAt");
