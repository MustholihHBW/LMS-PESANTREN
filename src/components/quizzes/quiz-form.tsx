"use client";

import { useActionState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { QuizActionResult } from "@/lib/validators/quiz";

type ClassOption = { id: string; name: string };

type QuizFormProps = {
  action: (
    prev: QuizActionResult | undefined,
    formData: FormData,
  ) => Promise<QuizActionResult>;
  classes: ClassOption[];
  fixedClassId?: string;
  defaults?: {
    id: string;
    title: string;
    description: string | null;
    durationMinutes: number;
    startAt: string | null;
    endAt: string | null;
  };
  submitLabel: string;
};

const initialState: QuizActionResult = { ok: false };

function toLocalInput(iso: string | null) {
  if (!iso) return "";
  const pad = (value: number) => String(value).padStart(2, "0");
  const date = new Date(iso);
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(
    date.getDate(),
  )}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function QuizForm({
  action,
  classes,
  fixedClassId,
  defaults,
  submitLabel,
}: QuizFormProps) {
  const [state, formAction, pending] = useActionState(action, initialState);

  return (
    <form action={formAction} className="space-y-4">
      {defaults ? <input type="hidden" name="id" value={defaults.id} /> : null}

      {state.error ? (
        <Alert variant="destructive">
          <AlertDescription>{state.error}</AlertDescription>
        </Alert>
      ) : null}

      {fixedClassId ? (
        <input type="hidden" name="classId" value={fixedClassId} />
      ) : (
        <div className="space-y-2">
          <Label htmlFor="classId">Kelas</Label>
          <Select name="classId" required>
            <SelectTrigger id="classId" className="w-full">
              <SelectValue placeholder="Pilih kelas" />
            </SelectTrigger>
            <SelectContent>
              {classes.map((kelas) => (
                <SelectItem key={kelas.id} value={kelas.id}>
                  {kelas.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}

      <div className="space-y-2">
        <Label htmlFor="title">Judul Kuis</Label>
        <Input
          id="title"
          name="title"
          defaultValue={defaults?.title}
          placeholder="Contoh: Kuis Aljabar Dasar"
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">Deskripsi</Label>
        <Textarea
          id="description"
          name="description"
          defaultValue={defaults?.description ?? ""}
          placeholder="Petunjuk kuis (opsional)"
          rows={2}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="durationMinutes">Durasi (menit)</Label>
        <Input
          id="durationMinutes"
          name="durationMinutes"
          type="number"
          min={1}
          max={600}
          defaultValue={defaults?.durationMinutes ?? 30}
          required
        />
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="startAt">Mulai Dibuka</Label>
          <Input
            id="startAt"
            name="startAt"
            type="datetime-local"
            defaultValue={toLocalInput(defaults?.startAt ?? null)}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="endAt">Ditutup</Label>
          <Input
            id="endAt"
            name="endAt"
            type="datetime-local"
            defaultValue={toLocalInput(defaults?.endAt ?? null)}
          />
        </div>
      </div>
      <p className="text-xs text-muted-foreground">
        Kosongkan jadwal bila kuis boleh dikerjakan kapan saja.
      </p>

      <Button type="submit" className="w-full" disabled={pending}>
        {pending ? "Menyimpan..." : submitLabel}
      </Button>
    </form>
  );
}
