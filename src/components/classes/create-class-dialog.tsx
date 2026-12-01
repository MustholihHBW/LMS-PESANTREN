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
import { ClassForm } from "./class-form";
import { createClassAction } from "@/app/actions/classes";
import type { ActionResult } from "@/lib/validators/class";

type Teacher = { id: string; name: string };

export function CreateClassDialog({ teachers }: { teachers: Teacher[] }) {
  const [open, setOpen] = useState(false);

  const action = async (
    prev: ActionResult | undefined,
    formData: FormData,
  ) => {
    const result = await createClassAction(prev, formData);
    if (result.ok) setOpen(false);
    return result;
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button />}>
        <Plus className="h-4 w-4" />
        Kelas Baru
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Buat Kelas</DialogTitle>
          <DialogDescription>
            Tambahkan kelas baru dan tentukan guru pengampu.
          </DialogDescription>
        </DialogHeader>
        <ClassForm
          action={action}
          teachers={teachers}
          submitLabel="Buat Kelas"
        />
      </DialogContent>
    </Dialog>
  );
}
