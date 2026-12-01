"use client";

import { useActionState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import type { AssignmentActionResult } from "@/lib/validators/assignment";

const initialState: AssignmentActionResult = { ok: false };

type SubmitAssignmentFormProps = {
  action: (
    prev: AssignmentActionResult | undefined,
    formData: FormData,
  ) => Promise<AssignmentActionResult>;
  assignmentId: string;
  defaults?: {
    content: string | null;
    fileUrl: string | null;
  };
  submitLabel: string;
};

export function SubmitAssignmentForm({
  action,
  assignmentId,
  defaults,
  submitLabel,
}: SubmitAssignmentFormProps) {
  const [state, formAction, pending] = useActionState(action, initialState);

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="assignmentId" value={assignmentId} />

      {state.error ? (
        <Alert variant="destructive">
          <AlertDescription>{state.error}</AlertDescription>
        </Alert>
      ) : null}

      {state.ok && state.message ? (
        <Alert>
          <AlertDescription>{state.message}</AlertDescription>
        </Alert>
      ) : null}

      <div className="space-y-2">
        <Label htmlFor="content">Jawaban Teks</Label>
        <Textarea
          id="content"
          name="content"
          defaultValue={defaults?.content ?? ""}
          placeholder="Tulis jawaban Anda di sini (opsional)"
          rows={4}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="file">Lampiran File</Label>
        <Input id="file" name="file" type="file" />
        <p className="text-xs text-muted-foreground">
          Maksimal 10MB
          {defaults?.fileUrl ? " — file saat ini akan diganti." : "."}
        </p>
      </div>

      <div className="space-y-2">
        <Label htmlFor="linkUrl">Atau Tautan</Label>
        <Input
          id="linkUrl"
          name="linkUrl"
          type="url"
          placeholder="https://drive.google.com/..."
        />
      </div>

      <Button type="submit" className="w-full" disabled={pending}>
        {pending ? "Mengirim..." : submitLabel}
      </Button>
    </form>
  );
}
