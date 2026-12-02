import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { ArrowLeft, Timer } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/access";
import { PageHeader } from "@/components/dashboard/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { QuizRunner } from "@/components/quizzes/quiz-runner";
import {
  getQuizAccessState,
  quizDeadline,
  QUIZ_STATE_LABEL,
} from "@/lib/quiz-rules";
import { startQuizAttemptAction } from "@/app/actions/quizzes";

export const instant = false;

export default async function SiswaKuisDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await connection();
  const session = await requireRole("SISWA");
  const { id } = await params;

  const quiz = await prisma.quiz.findFirst({
    where: {
      id,
      class: { enrollments: { some: { studentId: session.user.id } } },
    },
    include: {
      class: { select: { name: true, teacher: { select: { name: true } } } },
      questions: {
        orderBy: { id: "asc" },
        include: { options: { orderBy: { id: "asc" } } },
      },
      attempts: {
        where: { studentId: session.user.id },
        include: {
          answers: {
            include: { question: { select: { text: true } }, option: true },
          },
        },
      },
    },
  });

  if (!quiz) notFound();

  const state = getQuizAccessState(quiz);
  const attempt = quiz.attempts[0];
  const submitted = Boolean(attempt?.submittedAt);
  const notReady = quiz.questions.length === 0;

  return (
    <div className="space-y-6">
      <Button variant="ghost" size="sm" render={<Link href="/siswa/kuis" />}>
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
          <p className="text-xs text-muted-foreground">
            Guru: {quiz.class.teacher.name}
          </p>
        </div>
        <div className="rounded-lg border p-4">
          <p className="text-xs text-muted-foreground">Durasi</p>
          <p className="flex items-center gap-2 font-medium">
            <Timer className="h-4 w-4 text-muted-foreground" />
            {quiz.durationMinutes} menit
          </p>
        </div>
        <div className="rounded-lg border p-4">
          <p className="text-xs text-muted-foreground">Jumlah Soal</p>
          <p className="font-medium">{quiz.questions.length} soal</p>
        </div>
      </div>

      {submitted ? (
        <div className="space-y-4">
          <Alert>
            <AlertDescription>
              Kuis sudah dikumpulkan. Nilai Anda:{" "}
              <strong>{attempt?.score}</strong> ·{" "}
              {attempt?.submittedAt?.toLocaleString("id-ID", {
                dateStyle: "medium",
                timeStyle: "short",
              })}
            </AlertDescription>
          </Alert>

          <div className="rounded-lg border p-4">
            <h2 className="mb-2 text-sm font-semibold">Rincian Jawaban</h2>
            <ul className="space-y-2 text-sm">
              {attempt?.answers.map((answer) => (
                <li
                  key={answer.id}
                  className="flex items-start justify-between gap-3 border-b pb-2 last:border-0"
                >
                  <div>
                    <p>{answer.question.text}</p>
                    <p className="text-xs text-muted-foreground">
                      Jawaban Anda: {answer.option?.text ?? "Tidak dijawab"}
                    </p>
                  </div>
                  <Badge
                    variant={answer.isCorrect ? "default" : "destructive"}
                  >
                    {answer.isCorrect ? "Benar" : "Salah"}
                  </Badge>
                </li>
              ))}
            </ul>
          </div>
        </div>
      ) : notReady ? (
        <Alert>
          <AlertDescription>
            Kuis belum memiliki soal. Hubungi guru Anda.
          </AlertDescription>
        </Alert>
      ) : state !== "TERBUKA" ? (
        <Alert>
          <AlertDescription>
            Kuis {QUIZ_STATE_LABEL[state].toLowerCase()}. Silakan kembali pada
            waktu yang ditentukan.
          </AlertDescription>
        </Alert>
      ) : attempt ? (
        <QuizRunner
          quizId={quiz.id}
          questions={quiz.questions.map((question) => ({
            id: question.id,
            text: question.text,
            points: question.points,
            options: question.options.map((option) => ({
              id: option.id,
              text: option.text,
            })),
          }))}
          deadlineIso={quizDeadline(quiz, attempt.startedAt).toISOString()}
        />
      ) : (
        <form action={startQuizAttemptAction} className="space-y-3">
          <input type="hidden" name="quizId" value={quiz.id} />
          <Alert>
            <AlertDescription>
              Waktu akan mulai berjalan saat Anda menekan tombol mulai. Durasi{" "}
              {quiz.durationMinutes} menit.
            </AlertDescription>
          </Alert>
          <Button type="submit">Mulai Kuis</Button>
        </form>
      )}
    </div>
  );
}
