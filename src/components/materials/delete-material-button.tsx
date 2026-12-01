"use client";

import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { deleteMaterialAction } from "@/app/actions/materials";

export function DeleteMaterialButton({
  id,
  title,
}: {
  id: string;
  title: string;
}) {
  return (
    <form
      action={deleteMaterialAction}
      onSubmit={(event) => {
        if (!confirm(`Hapus materi "${title}"?`)) event.preventDefault();
      }}
    >
      <input type="hidden" name="id" value={id} />
      <Button variant="ghost" size="icon-sm" type="submit">
        <Trash2 className="h-4 w-4" />
        <span className="sr-only">Hapus materi</span>
      </Button>
    </form>
  );
}
