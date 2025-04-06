-- AlterTable
ALTER TABLE `booking` MODIFY `notes` LONGTEXT NULL;

-- AlterTable
ALTER TABLE `page` MODIFY `description` LONGTEXT NULL;

-- AlterTable
ALTER TABLE `product` MODIFY `shortDescription` LONGTEXT NULL;

-- AlterTable
ALTER TABLE `unit` MODIFY `description` LONGTEXT NULL;

-- CreateTable
CREATE TABLE `Service` (
    `id` VARCHAR(191) NOT NULL,
    `title` VARCHAR(191) NOT NULL,
    `shortDescription` LONGTEXT NULL,
    `longDescription` LONGTEXT NULL,
    `imageUrl` VARCHAR(191) NULL,
    `imageAltText` VARCHAR(191) NULL,
    `sectionId` INTEGER NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `Service` ADD CONSTRAINT `Service_sectionId_fkey` FOREIGN KEY (`sectionId`) REFERENCES `Section`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
