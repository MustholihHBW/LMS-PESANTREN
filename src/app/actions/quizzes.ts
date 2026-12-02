"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/access";
import {
  quizDetailSchema,
  quizSchema,
  submittedAnswersSchema,
  type QuizActionResult,
} from "@/lib/validators/quiz";
import { getQuizAccessState, quizDeadline } from "@/lib/quiz-rules";

function revalidateQuizPaths(classId: string, quizId?: string) {
  revalidatePath("/guru/kuis");
  revalidatePath("/siswa/kuis");
  revalidatePath("/siswa/nilai");
  revalidatePath(`/guru/kelas/${classId}`);
  revalidatePath(`/siswa/kelas/${classId}`);
  if (quizId) {
    revalidatePath(`/guru/kuis/${quizId}`);
    revalidatePath(`/siswa/kuis/${quizId}`);
  }
}

async function assertOwnsQuiz(quizId: string, teacherId: string) {
  const quiz = await prisma.quiz.findFirst({
    where: { id: quizId, class: { teacherId } },
    select: { id: true, classId: true },
  });
  return quiz;
}

export async function createQuizAction(
  _prev: QuizActionResult | undefined,
  formData: FormData,
): Promise<QuizActionResult> {
  const session = await requireRole("GURU");

  const parsed = quizSchema.safeParse({
    classId: formData.get("classId"),
    title: formData.get("title"),
    description: formData.get("description") || undefined,
    durationMinutes: formData.get("durationMinutes"),
    startAt: formData.get("startAt") || "",
    endAt: formData.get("endAt") || "",
  });

  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message };
  }

  const { classId, title, description, durationMinutes, startAt, endAt } =
    parsed.data;

  const owns = await prisma.class.findFirst({
    where: { id: classId, teacherId: session.user.id },
    select: { id: true },
  });
  if (!owns) return { ok: false, error: "Anda bukan pengampu kelas ini" };

  const start = startAt ? new Date(startAt) : null;
  const end = endAt ? new Date(endAt) : null;
  if (start && end && end <= start) {
    return { ok: false, error: "Waktu tutup harus setelah waktu buka" };
  }

  let quizId: string;
  try {
    const created = await prisma.quiz.create({
      data: {
        classId,
        title,
        description: description || null,
        durationMinutes,
        startAt: start,
        endAt: end,
      },
      select: { id: true },
    });
    quizId = created.id;
  } catch {
    return { ok: false, error: "Gagal menyimpan kuis" };
  }

  revalidateQuizPaths(classId, quizId);
  return { ok: true, message: "Kuis berhasil dibuat" };
}

export async function updateQuizAction(
  _prev: QuizActionResult | undefined,
  formData: FormData,
): Promise<QuizActionResult> {
  const session = await requireRole("GURU");

  const id = String(formData.get("id") ?? "");
  const parsed = quizSchema.safeParse({
    classId: formData.get("classId"),
    title: formData.get("title"),
    description: formData.get("description") || undefined,
    durationMinutes: formData.get("durationMinutes"),
    startAt: formData.get("startAt") || "",
    endAt: formData.get("endAt") || "",
  });

  if (!id) return { ok: false, error: "Kuis tidak ditemukan" };
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message };
  }

  const owned = await assertOwnsQuiz(id, session.user.id);
  if (!owned) return { ok: false, error: "Anda bukan pengampu kelas ini" };

  const start = parsed.data.startAt ? new Date(parsed.data.startAt) : null;
  const end = parsed.data.endAt ? new Date(parsed.data.endAt) : null;
  if (start && end && end <= start) {
    return { ok: false, error: "Waktu tutup harus setelah waktu buka" };
  }

  try {
    await prisma.quiz.update({
      where: { id },
      data: {
        title: parsed.data.title,
        description: parsed.data.description || null,
        durationMinutes: parsed.data.durationMinutes,
        startAt: start,
        endAt: end,
      },
    });
  } catch {
    return { ok: false, error: "Gagal memperbarui kuis" };
  }

  revalidateQuizPaths(owned.classId, id);
  return { ok: true, message: "Kuis berhasil diperbarui" };
}

export async function deleteQuizAction(formData: FormData) {
  const session = await requireRole("GURU");
  const id = String(formData.get("id") ?? "");
  if (!id) return;

  const owned = await assertOwnsQuiz(id, session.user.id);
  if (!owned) return;

  await prisma.quiz.delete({ where: { id } });
  revalidateQuizPaths(owned.classId, id);
}

export async function saveQuizQuestionsAction(
  _prev: QuizActionResult | undefined,
  formData: FormData,
): Promise<QuizActionResult> {
  const session = await requireRole("GURU");

  const quizId = String(formData.get("quizId") ?? "");
  const owned = await assertOwnsQuiz(quizId, session.user.id);
  if (!owned) return { ok: false, error: "Anda bukan pengampu kelas ini" };

  let rawQuestions: unknown;
  try {
    rawQuestions = JSON.parse(String(formData.get("questions") ?? "[]"));
  } catch {
    return { ok: false, error: "Format soal tidak valid" };
  }

  const parsed = quizDetailSchema.safeParse({ quizId, questions: rawQuestions });
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message };
  }

  try {
    await prisma.$transaction(async (tx) => {
      await tx.question.deleteMany({ where: { quizId } });
      for (const question of parsed.data.questions) {
        await tx.question.create({
          data: {
            quizId,
            text: question.text,
            points: question.points,
            options: {
              create: question.options.map((option) => ({
                text: option.text,
                isCorrect: option.isCorrect,
              })),
            },
          },
        });
      }
    });
  } catch {
    return { ok: false, error: "Gagal menyimpan soal" };
  }

  revalidateQuizPaths(owned.classId, quizId);
  return { ok: true, message: "Soal berhasil disimpan" };
}

export async function startQuizAttemptAction(formData: FormData) {
  const session = await requireRole("SISWA");
  const quizId = String(formData.get("quizId") ?? "");
  if (!quizId) return;

  const quiz = await prisma.quiz.findFirst({
    where: {
      id: quizId,
      class: { enrollments: { some: { studentId: session.user.id } } },
    },
    select: {
      id: true,
      startAt: true,
      endAt: true,
      durationMinutes: true,
      classId: true,
      _count: { select: { questions: true } },
      attempts: {
        where: { studentId: session.user.id },
        select: { id: true, submittedAt: true },
      },
    },
  });
  if (!quiz) return;
  if (quiz._count.questions === 0) return;
  if (getQuizAccessState(quiz) !== "TERBUKA") return;
  if (quiz.attempts.some((attempt) => attempt.submittedAt !== null)) return;

  if (!quiz.attempts[0]) {
    await prisma.quizAttempt.create({
      data: { quizId, studentId: session.user.id },
    });
  }

  revalidatePath(`/siswa/kuis/${quizId}`);
  revalidatePath("/siswa/kuis");
}

export async function submitQuizAttemptAction(
  _prev: QuizActionResult | undefined,
  formData: FormData,
): Promise<QuizActionResult> {
  const session = await requireRole("SISWA");
  const quizId = String(formData.get("quizId") ?? "");

  const quiz = await prisma.quiz.findFirst({
    where: {
      id: quizId,
      class: { enrollments: { some: { studentId: session.user.id } } },
    },
    select: {
      id: true,
      classId: true,
      startAt: true,
      endAt: true,
      durationMinutes: true,
      questions: {
        select: {
          id: true,
          points: true,
          options: { select: { id: true, isCorrect: true } },
        },
      },
      attempts: {
        where: { studentId: session.user.id },
        select: { id: true, startedAt: true, submittedAt: true },
      },
    },
  });

  if (!quiz) return { ok: false, error: "Kuis tidak ditemukan" };

  const attempt = quiz.attempts[0];
  if (!attempt) {
    return { ok: false, error: "Mulai kuis terlebih dahulu" };
  }
  if (attempt.submittedAt) {
    return { ok: false, error: "Kuis sudah dikumpulkan" };
  }

  const now = new Date();
  const deadline = quizDeadline(quiz, attempt.startedAt);
  const graceMs = 60 * 1000;
  if (now.getTime() > deadline.getTime() + graceMs) {
    return {
      ok: false,
      error: "Waktu pengerjaan telah habis. Jawaban tidak dapat dikirim.",
    };
  }

  let answers: Record<string, string | undefined>;
  try {
    answers = submittedAnswersSchema.parse(
      JSON.parse(String(formData.get("answers") ?? "{}")),
    );
  } catch {
    return { ok: false, error: "Format jawaban tidak valid" };
  }

  let earned = 0;
  let totalPoints = 0;
  const answerRows: { questionId: string; optionId: string | null; isCorrect: boolean }[] =
    [];

  for (const question of quiz.questions) {
    totalPoints += question.points;
    const chosenOptionId = answers[question.id] ?? null;
    const chosen = question.options.find((option) => option.id === chosenOptionId);
    const isCorrect = Boolean(chosen?.isCorrect);
    if (isCorrect) earned += question.points;
    answerRows.push({
      questionId: question.id,
      optionId: chosen?.id ?? null,
      isCorrect,
    });
  }

  const score =
    totalPoints > 0 ? Math.round((earned / totalPoints) * 100 * 100) / 100 : 0;

  try {
    await prisma.$transaction(async (tx) => {
      await tx.answer.deleteMany({ where: { attemptId: attempt.id } });
      for (const row of answerRows) {
        await tx.answer.create({
          data: {
            attemptId: attempt.id,
            questionId: row.questionId,
            optionId: row.optionId,
            isCorrect: row.isCorrect,
          },
        });
      }
      await tx.quizAttempt.update({
        where: { id: attempt.id },
        data: { submittedAt: now, score },
      });
      await tx.grade.upsert({
        where: { quizAttemptId: attempt.id },
        update: { score, gradedAt: now },
        create: {
          studentId: session.user.id,
          classId: quiz.classId,
          quizAttemptId: attempt.id,
          score,
          feedback: "Nilai otomatis dari kuis",
        },
      });
    });
  } catch {
    return { ok: false, error: "Gagal menyimpan jawaban" };
  }

  revalidateQuizPaths(quiz.classId, quizId);
  return { ok: true, message: `Kuis dikumpulkan. Nilai Anda ${score}.` };
}
