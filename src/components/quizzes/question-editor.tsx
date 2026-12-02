"use client";

import { useActionState, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { saveQuizQuestionsAction } from "@/app/actions/quizzes";
import type { QuizActionResult } from "@/lib/validators/quiz";

type OptionDraft = { text: string; isCorrect: boolean };
type QuestionDraft = { text: string; points: number; options: OptionDraft[] };

const initialState: QuizActionResult = { ok: false };

const emptyQuestion = (): QuestionDraft => ({
  text: "",
  points: 1,
  options: [
    { text: "", isCorrect: true },
    { text: "", isCorrect: false },
  ],
});

export function QuestionEditor({
  quizId,
  initialQuestions,
}: {
  quizId: string;
  initialQuestions: QuestionDraft[];
}) {
  const [questions, setQuestions] = useState<QuestionDraft[]>(
    initialQuestions.length > 0 ? initialQuestions : [emptyQuestion()],
  );
  const [state, formAction, pending] = useActionState(
    saveQuizQuestionsAction,
    initialState,
  );

  const totalPoints = questions.reduce(
    (total, question) => total + question.points,
    0,
  );

  function updateQuestion(index: number, patch: Partial<QuestionDraft>) {
    setQuestions((current) =>
      current.map((question, position) =>
        position === index ? { ...question, ...patch } : question,
      ),
    );
  }

  function updateOption(
    questionIndex: number,
    optionIndex: number,
    patch: Partial<OptionDraft>,
  ) {
    setQuestions((current) =>
      current.map((question, position) =>
        position === questionIndex
          ? {
              ...question,
              options: question.options.map((option, optionPosition) =>
                optionPosition === optionIndex
                  ? { ...option, ...patch }
                  : option,
              ),
            }
          : question,
      ),
    );
  }

  function markCorrect(questionIndex: number, optionIndex: number) {
    setQuestions((current) =>
      current.map((question, position) =>
        position === questionIndex
          ? {
              ...question,
              options: question.options.map((option, optionPosition) => ({
                ...option,
                isCorrect: optionPosition === optionIndex,
              })),
            }
          : question,
      ),
    );
  }

  function addOption(questionIndex: number) {
    setQuestions((current) =>
      current.map((question, position) =>
        position === questionIndex
          ? {
              ...question,
              options: [...question.options, { text: "", isCorrect: false }],
            }
          : question,
      ),
    );
  }

  function removeOption(questionIndex: number, optionIndex: number) {
    setQuestions((current) =>
      current.map((question, position) =>
        position === questionIndex
          ? {
              ...question,
              options: question.options.filter(
                (_, optionPosition) => optionPosition !== optionIndex,
              ),
            }
          : question,
      ),
    );
  }

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="quizId" value={quizId} />
      <input type="hidden" name="questions" value={JSON.stringify(questions)} />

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

      <p className="text-sm text-muted-foreground">
        {questions.length} soal · total {totalPoints} poin
      </p>

      {questions.map((question, questionIndex) => (
        <Card key={questionIndex}>
          <CardHeader className="flex flex-row items-center justify-between gap-2">
            <CardTitle className="text-sm">Soal {questionIndex + 1}</CardTitle>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              onClick={() =>
                setQuestions((current) =>
                  current.filter((_, position) => position !== questionIndex),
                )
              }
              disabled={questions.length === 1}
            >
              <Trash2 className="h-4 w-4" />
              <span className="sr-only">Hapus soal</span>
            </Button>
          </CardHeader>
          <CardContent className="space-y-3">
            <Textarea
              value={question.text}
              onChange={(event) =>
                updateQuestion(questionIndex, { text: event.target.value })
              }
              placeholder="Tulis pertanyaan..."
              rows={2}
            />

            <div className="space-y-1">
              <Label className="text-xs">Poin</Label>
              <Input
                type="number"
                min={1}
                max={100}
                value={question.points}
                onChange={(event) =>
                  updateQuestion(questionIndex, {
                    points: Number(event.target.value),
                  })
                }
                className="w-24"
              />
            </div>

            <div className="space-y-2">
              <Label className="text-xs">
                Pilihan jawaban (klik radio untuk jawaban benar)
              </Label>
              {question.options.map((option, optionIndex) => (
                <div
                  key={optionIndex}
                  className="flex items-center gap-2"
                >
                  <input
                    type="radio"
                    name={`correct-${questionIndex}`}
                    checked={option.isCorrect}
                    onChange={() => markCorrect(questionIndex, optionIndex)}
                    className="h-4 w-4 accent-primary"
                  />
                  <Input
                    value={option.text}
                    onChange={(event) =>
                      updateOption(questionIndex, optionIndex, {
                        text: event.target.value,
                      })
                    }
                    placeholder={`Pilihan ${optionIndex + 1}`}
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    onClick={() => removeOption(questionIndex, optionIndex)}
                    disabled={question.options.length <= 2}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              ))}
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => addOption(questionIndex)}
                disabled={question.options.length >= 6}
              >
                <Plus className="h-4 w-4" />
                Tambah pilihan
              </Button>
            </div>
          </CardContent>
        </Card>
      ))}

      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          variant="outline"
          onClick={() =>
            setQuestions((current) => [...current, emptyQuestion()])
          }
        >
          <Plus className="h-4 w-4" />
          Tambah Soal
        </Button>
        <Button type="submit" disabled={pending}>
          {pending ? "Menyimpan..." : "Simpan Soal"}
        </Button>
      </div>
    </form>
  );
}
