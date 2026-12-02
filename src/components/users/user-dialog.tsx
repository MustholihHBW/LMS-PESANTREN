"use client";

import { useState } from "react";
import { Plus, Pencil } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { UserForm } from "./user-form";
import { createUserAction, updateUserAction } from "@/app/actions/users";
import type { UserActionResult } from "@/lib/validators/user";

type UserDialogProps = {
  defaults?: {
    id: string;
    name: string;
    email: string;
    role: "ADMIN" | "GURU" | "SISWA";
    isSelf: boolean;
  };
};

export function UserDialog({ defaults }: UserDialogProps) {
  const [open, setOpen] = useState(false);
  const editing = Boolean(defaults);

  const action = async (
    prev: UserActionResult | undefined,
    formData: FormData,
  ) => {
    const result = editing
      ? await updateUserAction(prev, formData)
      : await createUserAction(prev, formData);
    if (result.ok) setOpen(false);
    return result;
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <Button
            variant={editing ? "ghost" : "default"}
            size={editing ? "icon-sm" : "default"}
          />
        }
      >
        {editing ? (
          <>
            <Pencil className="h-4 w-4" />
            <span className="sr-only">Ubah pengguna</span>
          </>
        ) : (
          <>
            <Plus className="h-4 w-4" />
            Pengguna Baru
          </>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{editing ? "Ubah Pengguna" : "Buat Pengguna"}</DialogTitle>
          <DialogDescription>
            {editing
              ? "Perbarui data akun. Isi password hanya bila ingin menggantinya."
              : "Tambahkan akun admin, guru, atau siswa."}
          </DialogDescription>
        </DialogHeader>
        <UserForm
          action={action}
          defaults={defaults}
          submitLabel={editing ? "Simpan Perubahan" : "Buat Pengguna"}
        />
      </DialogContent>
    </Dialog>
  );
}
