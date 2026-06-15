ALTER TABLE "winner" DROP CONSTRAINT "winner_prize_id_fkey";
ALTER TABLE "winner" ALTER COLUMN "prize_id" DROP NOT NULL;
ALTER TABLE "winner" ADD CONSTRAINT "winner_prize_id_fkey" FOREIGN KEY ("prize_id") REFERENCES "prize"("id") ON DELETE SET NULL ON UPDATE CASCADE;
