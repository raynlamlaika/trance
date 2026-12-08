ALTER TABLE "users"
ADD COLUMN "status" TEXT NOT NULL DEFAULT 'active',
ADD COLUMN "deleted_at" TIMESTAMP(3);

CREATE TABLE "Prodcast" (
    "user_id" INTEGER NOT NULL,
    "pool" BOOLEAN NOT NULL DEFAULT false,
    "loan" BOOLEAN NOT NULL DEFAULT false,
    "tc_scheduler" BOOLEAN NOT NULL DEFAULT false,
    "notif" BOOLEAN NOT NULL DEFAULT false,
    "trustcircle" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Prodcast_pkey" PRIMARY KEY ("user_id")
);