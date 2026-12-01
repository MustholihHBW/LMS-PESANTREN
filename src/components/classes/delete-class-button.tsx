"use client";

import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { deleteClassAction } from "@/app/actions/classes";

type DeleteClassButtonProps = {
  id: string;
  name: string;
};

export function DeleteClassButton({ id, name }: DeleteClassButtonProps) {
  return (
    <form
      action={deleteClassAction}
      onSubmit={(event) => {
        if (
          !confirm(
            `Hapus kelas "${name}"? Data materi, tugas, dan kuis terkait juga akan terhapus.`,
          )
        ) {
          event.preventDefault();
        }
      }}
    >
      <input type="hidden" name="id" value={id} />
      <Button variant="ghost" size="icon-sm" type="submit">
        <Trash2 className="h-4 w-4" />
        <span className="sr-only">Hapus kelas</span>
      </Button>
    </form>
  );
}
