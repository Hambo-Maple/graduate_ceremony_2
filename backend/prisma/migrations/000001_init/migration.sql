CREATE TYPE "ActivityStatus" AS ENUM ('draft', 'active', 'ended', 'disabled');
CREATE TYPE "BarrageStatus" AS ENUM ('pending', 'approved', 'rejected', 'deleted');
CREATE TYPE "PrizeStatus" AS ENUM ('active', 'disabled');
CREATE TYPE "WinnerRecordStatus" AS ENUM ('valid', 'voided');
CREATE TYPE "ClaimStatus" AS ENUM ('unclaimed', 'claimed');

CREATE TABLE "admin_user" (
  "id" TEXT NOT NULL,
  "username" TEXT NOT NULL,
  "passwordHash" TEXT NOT NULL,
  "role" TEXT NOT NULL DEFAULT 'admin',
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "admin_user_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "activity" (
  "id" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "status" "ActivityStatus" NOT NULL DEFAULT 'active',
  "theme_config" JSONB,
  "start_time" TIMESTAMP(3),
  "end_time" TIMESTAMP(3),
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "activity_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "participant" (
  "id" TEXT NOT NULL,
  "activity_id" TEXT NOT NULL,
  "nickname" TEXT NOT NULL,
  "phone" TEXT,
  "unique_key" TEXT NOT NULL,
  "avatar_url" TEXT,
  "extra_info" JSONB,
  "is_blocked" BOOLEAN NOT NULL DEFAULT false,
  "joined_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "participant_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "barrage" (
  "id" TEXT NOT NULL,
  "activity_id" TEXT NOT NULL,
  "participant_id" TEXT NOT NULL,
  "content" TEXT NOT NULL,
  "status" "BarrageStatus" NOT NULL DEFAULT 'approved',
  "displayed_at" TIMESTAMP(3),
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "barrage_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "prize" (
  "id" TEXT NOT NULL,
  "activity_id" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "level" TEXT,
  "image_url" TEXT,
  "winner_count" INTEGER NOT NULL,
  "drawn_count" INTEGER NOT NULL DEFAULT 0,
  "sort_order" INTEGER NOT NULL DEFAULT 0,
  "status" "PrizeStatus" NOT NULL DEFAULT 'active',
  CONSTRAINT "prize_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "winner" (
  "id" TEXT NOT NULL,
  "activity_id" TEXT NOT NULL,
  "prize_id" TEXT NOT NULL,
  "participant_id" TEXT NOT NULL,
  "draw_time" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "operator_id" TEXT,
  "claim_status" "ClaimStatus" NOT NULL DEFAULT 'unclaimed',
  "record_status" "WinnerRecordStatus" NOT NULL DEFAULT 'valid',
  CONSTRAINT "winner_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "operation_log" (
  "id" TEXT NOT NULL,
  "type" TEXT NOT NULL,
  "actor_id" TEXT,
  "activity_id" TEXT,
  "payload" JSONB,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "operation_log_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "admin_user_username_key" ON "admin_user"("username");
CREATE UNIQUE INDEX "participant_activity_id_unique_key_key" ON "participant"("activity_id", "unique_key");
CREATE INDEX "participant_activity_id_idx" ON "participant"("activity_id");
CREATE INDEX "barrage_activity_id_created_at_idx" ON "barrage"("activity_id", "created_at");
CREATE INDEX "prize_activity_id_sort_order_idx" ON "prize"("activity_id", "sort_order");
CREATE INDEX "winner_activity_id_idx" ON "winner"("activity_id");
CREATE INDEX "winner_prize_id_idx" ON "winner"("prize_id");
CREATE UNIQUE INDEX "uniq_valid_winner_per_activity" ON "winner"("activity_id", "participant_id") WHERE "record_status" = 'valid';
CREATE INDEX "operation_log_activity_id_created_at_idx" ON "operation_log"("activity_id", "created_at");

ALTER TABLE "participant" ADD CONSTRAINT "participant_activity_id_fkey" FOREIGN KEY ("activity_id") REFERENCES "activity"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "barrage" ADD CONSTRAINT "barrage_activity_id_fkey" FOREIGN KEY ("activity_id") REFERENCES "activity"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "barrage" ADD CONSTRAINT "barrage_participant_id_fkey" FOREIGN KEY ("participant_id") REFERENCES "participant"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "prize" ADD CONSTRAINT "prize_activity_id_fkey" FOREIGN KEY ("activity_id") REFERENCES "activity"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "winner" ADD CONSTRAINT "winner_activity_id_fkey" FOREIGN KEY ("activity_id") REFERENCES "activity"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "winner" ADD CONSTRAINT "winner_prize_id_fkey" FOREIGN KEY ("prize_id") REFERENCES "prize"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "winner" ADD CONSTRAINT "winner_participant_id_fkey" FOREIGN KEY ("participant_id") REFERENCES "participant"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
