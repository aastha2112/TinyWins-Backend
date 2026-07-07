/*
  Warnings:

  - You are about to drop the column `category` on the `wins` table. All the data in the column will be lost.
  - You are about to drop the column `isCelebrated` on the `wins` table. All the data in the column will be lost.
  - You are about to drop the column `title` on the `wins` table. All the data in the column will be lost.
  - You are about to drop the column `updatedAt` on the `wins` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[habitId,date]` on the table `wins` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `date` to the `wins` table without a default value. This is not possible if the table is not empty.
  - Added the required column `habitId` to the `wins` table without a default value. This is not possible if the table is not empty.

*/
-- DropIndex
DROP INDEX "wins_createdAt_idx";

-- AlterTable
ALTER TABLE "wins" DROP COLUMN "category",
DROP COLUMN "isCelebrated",
DROP COLUMN "title",
DROP COLUMN "updatedAt",
ADD COLUMN     "date" DATE NOT NULL,
ADD COLUMN     "habitId" TEXT NOT NULL;

-- CreateTable
CREATE TABLE "habits" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "icon" TEXT,
    "color" TEXT,
    "frequency" INTEGER[],
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "userId" TEXT NOT NULL,

    CONSTRAINT "habits_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "habits_userId_idx" ON "habits"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "wins_habitId_date_key" ON "wins"("habitId", "date");

-- AddForeignKey
ALTER TABLE "wins" ADD CONSTRAINT "wins_habitId_fkey" FOREIGN KEY ("habitId") REFERENCES "habits"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "habits" ADD CONSTRAINT "habits_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
