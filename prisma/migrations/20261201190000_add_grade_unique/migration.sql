-- CreateIndex
CREATE UNIQUE INDEX `Grade_studentId_assignmentId_key` ON `Grade`(`studentId`, `assignmentId`);
