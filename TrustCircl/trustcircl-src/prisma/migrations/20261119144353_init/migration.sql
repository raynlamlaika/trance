-- CreateTable
CREATE TABLE "TrustCircles" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "members" TEXT[],
    "joincode" TEXT NOT NULL,
    "isClosed" BOOLEAN NOT NULL DEFAULT false,
    "StartDay" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "TrustCircles_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "TrustCircles_name_key" ON "TrustCircles"("name");

-- CreateIndex
CREATE UNIQUE INDEX "TrustCircles_joincode_key" ON "TrustCircles"("joincode");
