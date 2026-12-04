-- AlterTable
ALTER TABLE "user_sessions" ALTER COLUMN "session_token" SET DATA TYPE TEXT;

-- AlterTable
ALTER TABLE "users" ALTER COLUMN "password_hash" DROP NOT NULL;
