-- AlterTable
ALTER TABLE `booking` ADD COLUMN `withGarage` BOOLEAN NOT NULL DEFAULT false,
    ADD COLUMN `withPark` BOOLEAN NOT NULL DEFAULT false;

-- AlterTable
ALTER TABLE `product` ADD COLUMN `withGarage` BOOLEAN NOT NULL DEFAULT false,
    ADD COLUMN `withPark` BOOLEAN NOT NULL DEFAULT false;
