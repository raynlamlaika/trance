ALTER TABLE "friend_messages" ADD COLUMN "notification_next_attempt_at" TIMESTAMP(3);

CREATE INDEX "friend_messages_notification_next_attempt_at_id_idx"
    ON "friend_messages"("notification_next_attempt_at", "id");
