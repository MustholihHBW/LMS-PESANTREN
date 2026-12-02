import Link from "next/link";
import { connection } from "next/server";
import { GraduationCap } from "lucide-react";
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
import { QuizDialog } from "@/components/quizzes/quiz-dialog";
import { DeleteQuizButton } from "@/components/quizzes/delete-quiz-button";
import { getQuizAccessState, QUIZ_STATE_LABEL } from "@/lib/quiz-rules";

export const instant = false;

export default async function GuruKuisPage() {
  await connection();
  const session = await requireRole("GURU");

  const [classes, quizzes] = await Promise.all([
    prisma.class.findMany({
      where: { teacherId: session.user.id },
      orderBy: { name: "asc" },
      select: { id: true, name: true },
    }),
    prisma.quiz.findMany({
      where: { class: { teacherId: session.user.id } },
      orderBy: { createdAt: "desc" },
      include: {
        class: { select: { name: true } },
        _count: { select: { questions: true, attempts: true } },
      },
    }),
  ]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Kuis / UTS"
        description="Kelola kuis pilihan ganda dan hasilnya."
        actions={classes.length > 0 ? <QuizDialog classes={classes} /> : null}
      />

      {classes.length === 0 ? (
        <EmptyState
          icon={GraduationCap}
          title="Belum ada kelas"
          description="Kuis hanya bisa dibuat untuk kelas yang Anda ampu."
        />
      ) : quizzes.length === 0 ? (
        <EmptyState
          icon={GraduationCap}
          title="Belum ada kuis"
          description="Buat kuis pertama, lalu tambahkan soal pilihan ganda."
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
                <TableHead className="text-right">Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {quizzes.map((quiz) => {
                const state = getQuizAccessState(quiz);
                return (
                  <TableRow key={quiz.id}>
                    <TableCell>
                      <Link
                        href={`/guru/kuis/${quiz.id}`}
                        className="font-medium hover:underline"
                      >
                        {quiz.title}
                      </Link>
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {quiz.class.name}
                    </TableCell>
                    <TableCell>{quiz.durationMinutes} menit</TableCell>
                    <TableCell>
                      <Badge variant="secondary">
                        {quiz._count.questions} soal
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={state === "TERBUKA" ? "default" : "outline"}
                      >
                        {QUIZ_STATE_LABEL[state]}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-1">
                        <QuizDialog
                          classes={classes}
                          defaults={{
                            id: quiz.id,
                            title: quiz.title,
                            description: quiz.description,
                            durationMinutes: quiz.durationMinutes,
                            startAt: quiz.startAt
                              ? quiz.startAt.toISOString()
                              : null,
                            endAt: quiz.endAt ? quiz.endAt.toISOString() : null,
                          }}
                        />
                        <DeleteQuizButton id={quiz.id} title={quiz.title} />
                      </div>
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
