/*
  Warnings:

  - Added the required column `label` to the `Menu` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE `menu` ADD COLUMN `label` VARCHAR(191) NOT NULL;
