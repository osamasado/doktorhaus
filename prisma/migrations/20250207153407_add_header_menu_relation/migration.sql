-- AlterTable
ALTER TABLE `header` ADD COLUMN `menuId` INTEGER NULL;

-- AddForeignKey
ALTER TABLE `Header` ADD CONSTRAINT `Header_menuId_fkey` FOREIGN KEY (`menuId`) REFERENCES `Menu`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;
