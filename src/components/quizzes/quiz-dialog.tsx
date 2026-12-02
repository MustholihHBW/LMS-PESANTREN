"use client";

import { useState } from "react";
import { Pencil, Plus } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { QuizForm } from "./quiz-form";
import { createQuizAction, updateQuizAction } from "@/app/actions/quizzes";
import type { QuizActionResult } from "@/lib/validators/quiz";

type ClassOption = { id: string; name: string };

type QuizDialogProps = {
  classes: ClassOption[];
  fixedClassId?: string;
  defaults?: {
    id: string;
    title: string;
    description: string | null;
    durationMinutes: number;
    startAt: string | null;
    endAt: string | null;
  };
};

export function QuizDialog({ classes, fixedClassId, defaults }: QuizDialogProps) {
  const [open, setOpen] = useState(false);
  const editing = Boolean(defaults);

  const action = async (
    prev: QuizActionResult | undefined,
    formData: FormData,
  ) => {
    const result = editing
      ? await updateQuizAction(prev, formData)
      : await createQuizAction(prev, formData);
    if (result.ok) setOpen(false);
    return result;
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <Button variant={editing ? "ghost" : "default"} size={editing ? "icon-sm" : "default"} />
        }
      >
        {editing ? (
          <>
            <Pencil className="h-4 w-4" />
            <span className="sr-only">Ubah kuis</span>
          </>
        ) : (
          <>
            <Plus className="h-4 w-4" />
            Kuis Baru
          </>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{editing ? "Ubah Kuis" : "Buat Kuis"}</DialogTitle>
          <DialogDescription>
            Atur durasi dan rentang waktu pengerjaan.
          </DialogDescription>
        </DialogHeader>
        <QuizForm
          action={action}
          classes={classes}
          fixedClassId={fixedClassId}
          defaults={defaults}
          submitLabel={editing ? "Simpan Perubahan" : "Buat Kuis"}
        />
      </DialogContent>
    </Dialog>
  );
}
