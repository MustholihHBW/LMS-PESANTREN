import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { ArrowLeft, Clock, Users } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/access";
import { PageHeader } from "@/components/dashboard/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { QuestionEditor } from "@/components/quizzes/question-editor";
import { getQuizAccessState, QUIZ_STATE_LABEL } from "@/lib/quiz-rules";

export const instant = false;

export default async function GuruKuisDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await connection();
  const session = await requireRole("GURU");
  const { id } = await params;

  const quiz = await prisma.quiz.findFirst({
    where: { id, class: { teacherId: session.user.id } },
    include: {
      class: {
        include: {
          enrollments: {
            include: { student: { select: { id: true, name: true } } },
          },
        },
      },
      questions: {
        orderBy: { id: "asc" },
        include: { options: { orderBy: { id: "asc" } } },
      },
      attempts: {
        include: { student: { select: { name: true } } },
      },
    },
  });

  if (!quiz) notFound();

  const state = getQuizAccessState(quiz);
  const attemptByStudent = new Map(
    quiz.attempts.map((attempt) => [attempt.studentId, attempt]),
  );
  const submitted = quiz.attempts.filter((attempt) => attempt.submittedAt);
  const average =
    submitted.length > 0
      ? submitted.reduce((total, item) => total + (item.score ?? 0), 0) /
        submitted.length
      : null;

  const initialQuestions = quiz.questions.map((question) => ({
    text: question.text,
    points: question.points,
    options: question.options.map((option) => ({
      text: option.text,
      isCorrect: option.isCorrect,
    })),
  }));

  return (
    <div className="space-y-6">
      <Button variant="ghost" size="sm" render={<Link href="/guru/kuis" />}>
        <ArrowLeft className="h-4 w-4" />
        Kembali
      </Button>

      <PageHeader
        title={quiz.title}
        description={quiz.description ?? "Tanpa deskripsi"}
        actions={
          <Badge variant={state === "TERBUKA" ? "default" : "outline"}>
            {QUIZ_STATE_LABEL[state]}
          </Badge>
        }
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-lg border p-4">
          <p className="text-xs text-muted-foreground">Kelas</p>
          <p className="font-medium">{quiz.class.name}</p>
        </div>
        <div className="rounded-lg border p-4">
          <p className="text-xs text-muted-foreground">Durasi</p>
          <p className="flex items-center gap-2 font-medium">
            <Clock className="h-4 w-4 text-muted-foreground" />
            {quiz.durationMinutes} menit
          </p>
        </div>
        <div className="rounded-lg border p-4">
          <p className="text-xs text-muted-foreground">Pengerjaan</p>
          <p className="flex items-center gap-2 font-medium">
            <Users className="h-4 w-4 text-muted-foreground" />
            {submitted.length}/{quiz.class.enrollments.length}
          </p>
        </div>
      </div>

      <div className="rounded-lg border p-4 text-sm">
        <p className="text-xs text-muted-foreground">Rentang Waktu</p>
        <p>
          {quiz.startAt
            ? quiz.startAt.toLocaleString("id-ID", {
                dateStyle: "medium",
                timeStyle: "short",
              })
            : "Kapan saja"}
          {" — "}
          {quiz.endAt
            ? quiz.endAt.toLocaleString("id-ID", {
                dateStyle: "medium",
                timeStyle: "short",
              })
            : "Tanpa batas akhir"}
        </p>
        {average !== null ? (
          <p className="mt-1 text-xs text-muted-foreground">
            Rata-rata nilai: {average.toFixed(2)}
          </p>
        ) : null}
      </div>

      <Separator />

      <div className="space-y-3">
        <h2 className="text-sm font-semibold">Soal</h2>
        <QuestionEditor quizId={quiz.id} initialQuestions={initialQuestions} />
      </div>

      <Separator />

      <div>
        <h2 className="mb-3 text-sm font-semibold">Hasil Siswa</h2>
        {quiz.class.enrollments.length === 0 ? (
          <div className="rounded-lg border p-8 text-center text-sm text-muted-foreground">
            Belum ada siswa terdaftar di kelas ini.
          </div>
        ) : (
          <div className="rounded-lg border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nama</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Nilai</TableHead>
                  <TableHead>Dikumpulkan</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {quiz.class.enrollments.map((enrollment) => {
                  const attempt = attemptByStudent.get(enrollment.student.id);
                  const done = Boolean(attempt?.submittedAt);
                  return (
                    <TableRow key={enrollment.id}>
                      <TableCell className="font-medium">
                        {enrollment.student.name}
                      </TableCell>
                      <TableCell>
                        {done ? (
                          <Badge variant="secondary">Selesai</Badge>
                        ) : attempt ? (
                          <Badge variant="outline">Sedang mengerjakan</Badge>
                        ) : (
                          <Badge variant="outline">Belum mulai</Badge>
                        )}
                      </TableCell>
                      <TableCell className="font-semibold">
                        {done ? attempt?.score : "—"}
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground">
                        {attempt?.submittedAt
                          ? attempt.submittedAt.toLocaleString("id-ID", {
                              dateStyle: "medium",
                              timeStyle: "short",
                            })
                          : "—"}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        )}
      </div>
    </div>
  );
}
