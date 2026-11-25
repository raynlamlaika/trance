-- CreateTable
CREATE TABLE "requestJoinCircle" (
    "id" SERIAL NOT NULL,
    "circleId" INTEGER NOT NULL,
    "userId" INTEGER NOT NULL,
    "requestedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "requestJoinCircle_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "requestJoinCircle_circleId_userId_key" ON "requestJoinCircle"("circleId", "userId");

-- AddForeignKey
ALTER TABLE "requestJoinCircle" ADD CONSTRAINT "requestJoinCircle_circleId_fkey" FOREIGN KEY ("circleId") REFERENCES "TrustCircle"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
