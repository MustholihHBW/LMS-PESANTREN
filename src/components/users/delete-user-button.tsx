"use client";

import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { deleteUserAction } from "@/app/actions/users";

export function DeleteUserButton({
  id,
  name,
  disabled,
  disabledReason,
}: {
  id: string;
  name: string;
  disabled?: boolean;
  disabledReason?: string;
}) {
  return (
    <form
      action={deleteUserAction}
      onSubmit={(event) => {
        if (
          !confirm(
            `Hapus akun "${name}"? Data enrollment, submission, nilai, dan percobaan kuis milik pengguna ini akan ikut terhapus.`,
          )
        ) {
          event.preventDefault();
        }
      }}
    >
      <input type="hidden" name="id" value={id} />
      <Button
        variant="ghost"
        size="icon-sm"
        type="submit"
        disabled={disabled}
        title={disabled ? disabledReason : undefined}
      >
        <Trash2 className="h-4 w-4" />
        <span className="sr-only">Hapus pengguna</span>
      </Button>
    </form>
  );
}
