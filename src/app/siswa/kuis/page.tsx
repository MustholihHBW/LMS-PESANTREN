import Link from "next/link";
import { connection } from "next/server";
import { Timer } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/access";
import { PageHeader } from "@/components/dashboard/page-header";
import { EmptyState } from "@/components/dashboard/empty-state";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { getQuizAccessState, QUIZ_STATE_LABEL } from "@/lib/quiz-rules";

export const instant = false;

export default async function SiswaKuisPage() {
  await connection();
  const session = await requireRole("SISWA");

  const enrollments = await prisma.enrollment.findMany({
    where: { studentId: session.user.id },
    select: { classId: true, class: { select: { name: true } } },
  });
  const classIds = enrollments.map((item) => item.classId);
  const classNames = new Map(
    enrollments.map((item) => [item.classId, item.class.name]),
  );

  const quizzes = await prisma.quiz.findMany({
    where: { classId: { in: classIds } },
    orderBy: { createdAt: "desc" },
    include: {
      _count: { select: { questions: true } },
      attempts: {
        where: { studentId: session.user.id },
        select: { submittedAt: true, score: true },
      },
    },
  });

  return (
    <div className="space-y-6">
      <PageHeader title="Kuis" description="Kuis dari kelas yang Anda ikuti." />

      {quizzes.length === 0 ? (
        <EmptyState
          icon={Timer}
          title="Belum ada kuis"
          description="Kuis akan muncul setelah guru menambahkannya."
        />
      ) : (
        <div className="rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Judul</TableHead>
                <TableHead>Kelas</TableHead>
                <TableHead>Durasi</TableHead>
                <TableHead>Soal</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Nilai</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {quizzes.map((quiz) => {
                const attempt = quiz.attempts[0];
                const submitted = Boolean(attempt?.submittedAt);
                const state = getQuizAccessState(quiz);
                return (
                  <TableRow key={quiz.id}>
                    <TableCell>
                      <Link
                        href={`/siswa/kuis/${quiz.id}`}
                        className="font-medium hover:underline"
                      >
                        {quiz.title}
                      </Link>
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {classNames.get(quiz.classId)}
                    </TableCell>
                    <TableCell>{quiz.durationMinutes} menit</TableCell>
                    <TableCell>
                      <Badge variant="secondary">
                        {quiz._count.questions} soal
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {submitted ? (
                        <Badge variant="secondary">Selesai</Badge>
                      ) : state === "TERBUKA" ? (
                        <Badge>Terbuka</Badge>
                      ) : (
                        <Badge variant="outline">
                          {QUIZ_STATE_LABEL[state]}
                        </Badge>
                      )}
                    </TableCell>
                    <TableCell className="font-semibold">
                      {submitted ? attempt?.score : "—"}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}
