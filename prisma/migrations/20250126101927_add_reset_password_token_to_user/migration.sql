-- AlterTable
ALTER TABLE `user` ADD COLUMN `passwordResetToken` VARCHAR(191) NULL,
    ADD COLUMN `tokenExpiration` DATETIME(3) NULL;
