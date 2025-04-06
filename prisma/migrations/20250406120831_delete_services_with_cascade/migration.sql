-- DropForeignKey
ALTER TABLE `service` DROP FOREIGN KEY `Service_sectionId_fkey`;

-- DropIndex
DROP INDEX `Service_sectionId_fkey` ON `service`;

-- AddForeignKey
ALTER TABLE `Service` ADD CONSTRAINT `Service_sectionId_fkey` FOREIGN KEY (`sectionId`) REFERENCES `Section`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
