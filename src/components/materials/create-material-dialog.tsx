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
import { MaterialForm } from "./material-form";
import { createMaterialAction } from "@/app/actions/materials";
import type { MaterialActionResult } from "@/lib/validators/material";

type ClassOption = { id: string; name: string };

export function CreateMaterialDialog({
  classes,
  fixedClassId,
  label = "Tambah Materi",
}: {
  classes: ClassOption[];
  fixedClassId?: string;
  label?: string;
}) {
  const [open, setOpen] = useState(false);

  const action = async (
    prev: MaterialActionResult | undefined,
    formData: FormData,
  ) => {
    const result = await createMaterialAction(prev, formData);
    if (result.ok) setOpen(false);
    return result;
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button size={fixedClassId ? "sm" : "default"} />}>
        <Plus className="h-4 w-4" />
        {label}
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Tambah Materi</DialogTitle>
          <DialogDescription>
            Unggah file atau tautkan materi untuk kelas.
          </DialogDescription>
        </DialogHeader>
        <MaterialForm
          classes={classes}
          fixedClassId={fixedClassId}
          action={action}
        />
      </DialogContent>
    </Dialog>
  );
}
