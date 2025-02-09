/*
  Warnings:

  - You are about to drop the column `headerId` on the `menu` table. All the data in the column will be lost.

*/
-- DropForeignKey
ALTER TABLE `menu` DROP FOREIGN KEY `Menu_headerId_fkey`;

-- DropIndex
DROP INDEX `Menu_headerId_key` ON `menu`;

-- AlterTable
ALTER TABLE `menu` DROP COLUMN `headerId`;
