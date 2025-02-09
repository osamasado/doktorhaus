/*
  Warnings:

  - You are about to drop the column `adminLink` on the `product` table. All the data in the column will be lost.
  - You are about to drop the column `userLink` on the `product` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE `product` DROP COLUMN `adminLink`,
    DROP COLUMN `userLink`;
