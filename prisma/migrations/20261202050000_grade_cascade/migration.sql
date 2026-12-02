-- Grade yang komponennya sudah dihapus tidak boleh tertinggal sebagai nilai yatim
DELETE FROM `grade` WHERE `assignmentId` IS NULL AND `quizAttemptId` IS NULL;

-- DropForeignKey
ALTER TABLE `grade` DROP FOREIGN KEY `Grade_assignmentId_fkey`;

-- DropForeignKey
ALTER TABLE `grade` DROP FOREIGN KEY `Grade_quizAttemptId_fkey`;

-- AddForeignKey
ALTER TABLE `grade` ADD CONSTRAINT `Grade_assignmentId_fkey` FOREIGN KEY (`assignmentId`) REFERENCES `Assignment`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `grade` ADD CONSTRAINT `Grade_quizAttemptId_fkey` FOREIGN KEY (`quizAttemptId`) REFERENCES `QuizAttempt`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
