"use client";

import { useState } from "react";
import { Upload } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { SubmitAssignmentForm } from "./submit-assignment-form";
import { submitAssignmentAction } from "@/app/actions/assignments";

export function SubmitAssignmentDialog({
  assignmentId,
  title,
  defaults,
}: {
  assignmentId: string;
  title: string;
  defaults?: { content: string | null; fileUrl: string | null };
}) {
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button size="sm" />}>
        <Upload className="h-4 w-4" />
        {defaults ? "Perbarui" : "Kumpulkan"}
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Kumpulkan Tugas</DialogTitle>
          <DialogDescription>{title}</DialogDescription>
        </DialogHeader>
        <SubmitAssignmentForm
          action={submitAssignmentAction}
          assignmentId={assignmentId}
          defaults={defaults}
          submitLabel={defaults ? "Perbarui Pengumpulan" : "Kumpulkan"}
        />
      </DialogContent>
    </Dialog>
  );
}
