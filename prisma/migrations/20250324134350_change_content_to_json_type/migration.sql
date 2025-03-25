/*
  Warnings:

  - You are about to alter the column `content` on the `section` table. The data in that column could be lost. The data in that column will be cast from `Text` to `Json`.

*/
-- AlterTable
ALTER TABLE `section` MODIFY `content` JSON NOT NULL;
