"use client";

import { useState } from "react";
import { Pencil } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { ClassForm } from "./class-form";
import { updateClassAction } from "@/app/actions/classes";
import type { ActionResult } from "@/lib/validators/class";

type Teacher = { id: string; name: string };

type EditClassDialogProps = {
  teachers: Teacher[];
  classData: {
    id: string;
    name: string;
    description: string | null;
    teacherId: string;
  };
};

export function EditClassDialog({ teachers, classData }: EditClassDialogProps) {
  const [open, setOpen] = useState(false);

  const action = async (
    prev: ActionResult | undefined,
    formData: FormData,
  ) => {
    const result = await updateClassAction(prev, formData);
    if (result.ok) setOpen(false);
    return result;
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button variant="ghost" size="icon-sm" />}>
        <Pencil className="h-4 w-4" />
        <span className="sr-only">Ubah kelas</span>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Ubah Kelas</DialogTitle>
          <DialogDescription>
            Perbarui informasi kelas dan guru pengampu.
          </DialogDescription>
        </DialogHeader>
        <ClassForm
          action={action}
          teachers={teachers}
          defaults={classData}
          submitLabel="Simpan Perubahan"
        />
      </DialogContent>
    </Dialog>
  );
}
