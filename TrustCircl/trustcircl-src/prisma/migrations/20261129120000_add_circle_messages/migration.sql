CREATE TABLE "CircleMessage" (
    "id" SERIAL NOT NULL,
    "circleId" INTEGER NOT NULL,
    "senderId" INTEGER NOT NULL,
    "senderName" TEXT NOT NULL,
    "text" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "CircleMessage_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "CircleMessage_circleId_fkey" FOREIGN KEY ("circleId")
        REFERENCES "TrustCircle"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE INDEX "CircleMessage_circleId_id_idx" ON "CircleMessage"("circleId", "id");
