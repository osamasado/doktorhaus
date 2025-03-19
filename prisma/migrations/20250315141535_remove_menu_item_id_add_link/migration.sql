/*
  Warnings:

  - You are about to drop the column `menuItemId` on the `page` table. All the data in the column will be lost.

*/
-- DropForeignKey
ALTER TABLE `page` DROP FOREIGN KEY `Page_menuItemId_fkey`;

-- DropIndex
DROP INDEX `Page_menuItemId_key` ON `page`;

-- AlterTable
ALTER TABLE `page` DROP COLUMN `menuItemId`,
    ADD COLUMN `link` VARCHAR(191) NULL;
