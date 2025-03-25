/*
  Warnings:

  - You are about to drop the column `bookedBy` on the `product` table. All the data in the column will be lost.
  - You are about to alter the column `productStatus` on the `product` table. The data in that column could be lost. The data in that column will be cast from `Enum(EnumId(0))` to `VarChar(191)`.
  - A unique constraint covering the columns `[link]` on the table `Page` will be added. If there are existing duplicate values, this will fail.
  - Made the column `link` on table `page` required. This step will fail if there are existing NULL values in that column.
  - Made the column `description` on table `product` required. This step will fail if there are existing NULL values in that column.

*/
-- DropForeignKey
ALTER TABLE `product` DROP FOREIGN KEY `Product_bookedBy_fkey`;

-- DropIndex
DROP INDEX `Product_bookedBy_fkey` ON `product`;

-- AlterTable
ALTER TABLE `page` MODIFY `link` VARCHAR(191) NOT NULL;

-- AlterTable
ALTER TABLE `product` DROP COLUMN `bookedBy`,
    MODIFY `description` LONGTEXT NOT NULL,
    MODIFY `productStatus` VARCHAR(191) NOT NULL;

-- AlterTable
ALTER TABLE `section` MODIFY `title` VARCHAR(191) NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX `Page_link_key` ON `Page`(`link`);
