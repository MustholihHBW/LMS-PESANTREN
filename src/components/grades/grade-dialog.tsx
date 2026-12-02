"use client";

import { useState } from "react";
import { Star } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { GradeForm } from "./grade-form";
import { gradeSubmissionAction } from "@/app/actions/grades";
import type { GradeActionResult } from "@/lib/validators/grade";

export function GradeDialog({
  submissionId,
  studentName,
  defaults,
}: {
  submissionId: string;
  studentName: string;
  defaults?: { score: number; feedback: string | null };
}) {
  const [open, setOpen] = useState(false);

  const action = async (
    prev: GradeActionResult | undefined,
    formData: FormData,
  ) => {
    const result = await gradeSubmissionAction(prev, formData);
    if (result.ok) setOpen(false);
    return result;
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <Button variant={defaults ? "ghost" : "outline"} size="sm" />
        }
      >
        <Star className="h-4 w-4" />
        {defaults ? "Ubah Nilai" : "Beri Nilai"}
      </DialogTrigger>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>{defaults ? "Ubah Nilai" : "Beri Nilai"}</DialogTitle>
          <DialogDescription>{studentName}</DialogDescription>
        </DialogHeader>
        <GradeForm
          action={action}
          submissionId={submissionId}
          defaults={defaults}
          submitLabel={defaults ? "Simpan Perubahan" : "Simpan Nilai"}
        />
      </DialogContent>
    </Dialog>
  );
}
