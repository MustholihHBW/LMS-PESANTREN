"use client";

import { useActionState, useEffect, useMemo, useState } from "react";
import { AlertTriangle, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { submitQuizAttemptAction } from "@/app/actions/quizzes";
import type { QuizActionResult } from "@/lib/validators/quiz";

type QuizQuestion = {
  id: string;
  text: string;
  points: number;
  options: { id: string; text: string }[];
};

const initialState: QuizActionResult = { ok: false };

function formatRemaining(ms: number) {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

export function QuizRunner({
  quizId,
  questions,
  deadlineIso,
}: {
  quizId: string;
  questions: QuizQuestion[];
  deadlineIso: string;
}) {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [remaining, setRemaining] = useState(
    () => new Date(deadlineIso).getTime() - Date.now(),
  );
  const [state, formAction, pending] = useActionState(
    submitQuizAttemptAction,
    initialState,
  );

  const expired = remaining <= 0;
  const answeredCount = Object.values(answers).filter(Boolean).length;

  useEffect(() => {
    const timer = setInterval(() => {
      setRemaining(new Date(deadlineIso).getTime() - Date.now());
    }, 1000);
    return () => clearInterval(timer);
  }, [deadlineIso]);

  const payload = useMemo(() => JSON.stringify(answers), [answers]);
  const finalize = formAction;

  useEffect(() => {
    if (!expired || state.ok) return;
    const formData = new FormData();
    formData.set("quizId", quizId);
    formData.set("answers", payload);
    finalize(formData);
    // finalize/payload sengaja tidak masuk deps agar submit otomatis hanya sekali saat expired
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [expired]);

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="quizId" value={quizId} />
      <input type="hidden" name="answers" value={payload} />

      <div
        className={`sticky top-0 z-10 flex items-center justify-between rounded-lg border p-3 ${
          expired ? "border-destructive/50 bg-destructive/5" : "bg-card"
        }`}
      >
        <p className="text-sm">
          Terjawab {answeredCount}/{questions.length}
        </p>
        <p
          className={`flex items-center gap-2 font-mono text-lg font-semibold ${
            expired ? "text-destructive" : ""
          }`}
        >
          <Clock className="h-4 w-4" />
          {formatRemaining(remaining)}
        </p>
      </div>

      {state.error ? (
        <Alert variant="destructive">
          <AlertDescription>{state.error}</AlertDescription>
        </Alert>
      ) : null}
      {state.ok && state.message ? (
        <Alert>
          <AlertDescription>{state.message}</AlertDescription>
        </Alert>
      ) : null}

      {expired && !state.ok ? (
        <Alert variant="destructive">
          <AlertDescription className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4" />
            Waktu habis. Jawaban sedang dikirim otomatis.
          </AlertDescription>
        </Alert>
      ) : null}

      <ol className="space-y-4">
        {questions.map((question, index) => (
          <li key={question.id} className="rounded-lg border p-4">
            <p className="text-sm font-medium">
              {index + 1}. {question.text}
            </p>
            <p className="mb-2 text-xs text-muted-foreground">
              {question.points} poin
            </p>
            <div className="space-y-2">
              {question.options.map((option) => (
                <label
                  key={option.id}
                  className="flex cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-sm hover:bg-muted"
                >
                  <input
                    type="radio"
                    name={`q-${question.id}`}
                    value={option.id}
                    checked={answers[question.id] === option.id}
                    onChange={() =>
                      setAnswers((current) => ({
                        ...current,
                        [question.id]: option.id,
                      }))
                    }
                    disabled={expired}
                    className="h-4 w-4 accent-primary"
                  />
                  {option.text}
                </label>
              ))}
            </div>
          </li>
        ))}
      </ol>

      <Button
        type="submit"
        className="w-full"
        disabled={pending || expired || state.ok}
      >
        {pending ? "Mengirim..." : "Kumpulkan Jawaban"}
      </Button>
    </form>
  );
}
