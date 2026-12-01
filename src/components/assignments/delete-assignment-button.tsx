"use client";

import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { deleteAssignmentAction } from "@/app/actions/assignments";

export function DeleteAssignmentButton({
  id,
  title,
}: {
  id: string;
  title: string;
}) {
  return (
    <form
      action={deleteAssignmentAction}
      onSubmit={(event) => {
        if (
          !confirm(
            `Hapus tugas "${title}"? Semua pengumpulan siswa akan terhapus.`,
          )
        ) {
          event.preventDefault();
        }
      }}
    >
      <input type="hidden" name="id" value={id} />
      <Button variant="ghost" size="icon-sm" type="submit">
        <Trash2 className="h-4 w-4" />
        <span className="sr-only">Hapus tugas</span>
      </Button>
    </form>
  );
}
