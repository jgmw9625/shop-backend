/*
  Warnings:

  - The values [Enabled,Disabled] on the enum `events_status` will be removed. If these variants are still used in the database, this will fail.

*/
-- AlterTable
ALTER TABLE `events` MODIFY `status` ENUM('UNEXPLAINED', 'ENABLED', 'DISABLED') NOT NULL DEFAULT 'UNEXPLAINED';
