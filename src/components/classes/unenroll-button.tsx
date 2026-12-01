"use client";

import { UserMinus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { unenrollStudentAction } from "@/app/actions/classes";

export function UnenrollButton({
  enrollmentId,
  studentName,
}: {
  enrollmentId: string;
  studentName: string;
}) {
  return (
    <form
      action={unenrollStudentAction}
      onSubmit={(event) => {
        if (!confirm(`Keluarkan ${studentName} dari kelas ini?`)) {
          event.preventDefault();
        }
      }}
    >
      <input type="hidden" name="enrollmentId" value={enrollmentId} />
      <Button variant="ghost" size="icon-sm" type="submit">
        <UserMinus className="h-4 w-4" />
        <span className="sr-only">Keluarkan siswa</span>
      </Button>
    </form>
  );
}
