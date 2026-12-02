"use client";

import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { deleteQuizAction } from "@/app/actions/quizzes";

export function DeleteQuizButton({ id, title }: { id: string; title: string }) {
  return (
    <form
      action={deleteQuizAction}
      onSubmit={(event) => {
        if (
          !confirm(
            `Hapus kuis "${title}"? Soal dan jawaban siswa akan terhapus.`,
          )
        ) {
          event.preventDefault();
        }
      }}
    >
      <input type="hidden" name="id" value={id} />
      <Button variant="ghost" size="icon-sm" type="submit">
        <Trash2 className="h-4 w-4" />
        <span className="sr-only">Hapus kuis</span>
      </Button>
    </form>
  );
}
