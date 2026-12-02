"use client";

import { useActionState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import type { GradeActionResult } from "@/lib/validators/grade";

const initialState: GradeActionResult = { ok: false };

export function GradeForm({
  action,
  submissionId,
  defaults,
  submitLabel,
}: {
  action: (
    prev: GradeActionResult | undefined,
    formData: FormData,
  ) => Promise<GradeActionResult>;
  submissionId: string;
  defaults?: { score: number; feedback: string | null };
  submitLabel: string;
}) {
  const [state, formAction, pending] = useActionState(action, initialState);

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="submissionId" value={submissionId} />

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
        <Label htmlFor="score">Nilai (0–100)</Label>
        <Input
          id="score"
          name="score"
          type="number"
          min={0}
          max={100}
          step="0.01"
          defaultValue={defaults?.score}
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="feedback">Catatan untuk Siswa</Label>
        <Textarea
          id="feedback"
          name="feedback"
          defaultValue={defaults?.feedback ?? ""}
          placeholder="Umpan balik (opsional)"
          rows={3}
        />
      </div>

      <Button type="submit" className="w-full" disabled={pending}>
        {pending ? "Menyimpan..." : submitLabel}
      </Button>
    </form>
  );
}
