CREATE TABLE "friend_messages" (
    "id" SERIAL NOT NULL,
    "friendship_id" INTEGER NOT NULL,
    "sender_id" INTEGER NOT NULL,
    "client_message_id" UUID NOT NULL,
    "text" VARCHAR(2000) NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "friend_messages_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "friend_messages_friendship_id_sender_id_client_message_id_key"
    ON "friend_messages"("friendship_id", "sender_id", "client_message_id");

CREATE INDEX "friend_messages_friendship_id_id_idx"
    ON "friend_messages"("friendship_id", "id");

CREATE INDEX "friend_messages_sender_id_idx" ON "friend_messages"("sender_id");

ALTER TABLE "friend_messages" ADD CONSTRAINT "friend_messages_friendship_id_fkey"
    FOREIGN KEY ("friendship_id") REFERENCES "friendships"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "friend_messages" ADD CONSTRAINT "friend_messages_sender_id_fkey"
    FOREIGN KEY ("sender_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
