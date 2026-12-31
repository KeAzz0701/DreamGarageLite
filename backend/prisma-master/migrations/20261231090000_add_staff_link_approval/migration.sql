-- 社員の参加にお店の承認をはさむ。approvedAtが空の行は承認待ちとして扱う。
-- AlterTable
ALTER TABLE "LineStaffLink" ADD COLUMN "approvedAt" TIMESTAMP(3);

-- 既に連携済みの社員は、これまでどおり使えるよう承認済みとして扱う
UPDATE "LineStaffLink" SET "approvedAt" = "joinedAt" WHERE "approvedAt" IS NULL;
