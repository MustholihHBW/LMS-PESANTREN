"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { AssignmentForm } from "./assignment-form";
import {
  createAssignmentAction,
  updateAssignmentAction,
} from "@/app/actions/assignments";
import type { AssignmentActionResult } from "@/lib/validators/assignment";

type ClassOption = { id: string; name: string };

type AssignmentDialogProps = {
  classes: ClassOption[];
  fixedClassId?: string;
  compact?: boolean;
  defaults?: {
    id: string;
    title: string;
    description: string | null;
    dueDate: string;
  };
};

export function AssignmentDialog({
  classes,
  fixedClassId,
  compact,
  defaults,
}: AssignmentDialogProps) {
  const [open, setOpen] = useState(false);
  const editing = Boolean(defaults);

  const action = async (
    prev: AssignmentActionResult | undefined,
    formData: FormData,
  ) => {
    const result = editing
      ? await updateAssignmentAction(prev, formData)
      : await createAssignmentAction(prev, formData);
    if (result.ok) setOpen(false);
    return result;
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <Button
            size={compact ? "icon-sm" : "default"}
            variant={editing ? "ghost" : "default"}
          />
        }
      >
        {editing ? null : <Plus className="h-4 w-4" />}
        {editing ? (
          <>
            <span className="sr-only">Ubah tugas</span>
          </>
        ) : (
          "Tugas Baru"
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{editing ? "Ubah Tugas" : "Buat Tugas"}</DialogTitle>
          <DialogDescription>
            {editing
              ? "Perbarui detail tugas dan batas waktunya."
              : "Tentukan detail tugas, lampiran, dan batas waktu."}
          </DialogDescription>
        </DialogHeader>
        <AssignmentForm
          action={action}
          classes={classes}
          fixedClassId={fixedClassId}
          defaults={defaults}
          submitLabel={editing ? "Simpan Perubahan" : "Buat Tugas"}
        />
      </DialogContent>
    </Dialog>
  );
}
