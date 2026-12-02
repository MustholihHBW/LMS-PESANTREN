"use client";

import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { deleteGradeAction } from "@/app/actions/grades";

export function DeleteGradeButton({
  gradeId,
  studentName,
}: {
  gradeId: string;
  studentName: string;
}) {
  return (
    <form
      action={deleteGradeAction}
      onSubmit={(event) => {
        if (!confirm(`Hapus nilai ${studentName}?`)) event.preventDefault();
      }}
    >
      <input type="hidden" name="id" value={gradeId} />
      <Button variant="ghost" size="icon-sm" type="submit">
        <Trash2 className="h-4 w-4" />
        <span className="sr-only">Hapus nilai</span>
      </Button>
    </form>
  );
}
