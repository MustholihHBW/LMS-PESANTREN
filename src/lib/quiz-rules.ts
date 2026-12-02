export type QuizWindow = {
  startAt: Date | null;
  endAt: Date | null;
  durationMinutes: number;
};

export type QuizAccessState = "TERBUKA" | "BELUM_DIBUKA" | "DITUTUP";

export function getQuizAccessState(
  quiz: QuizWindow,
  now: Date = new Date(),
): QuizAccessState {
  if (quiz.startAt && now < quiz.startAt) return "BELUM_DIBUKA";
  if (quiz.endAt && now > quiz.endAt) return "DITUTUP";
  return "TERBUKA";
}

export function quizDeadline(
  quiz: QuizWindow,
  startedAt: Date,
): Date {
  const byDuration = new Date(
    startedAt.getTime() + quiz.durationMinutes * 60 * 1000,
  );
  if (quiz.endAt && quiz.endAt < byDuration) return quiz.endAt;
  return byDuration;
}

export const QUIZ_STATE_LABEL: Record<QuizAccessState, string> = {
  TERBUKA: "Terbuka",
  BELUM_DIBUKA: "Belum dibuka",
  DITUTUP: "Ditutup",
};
