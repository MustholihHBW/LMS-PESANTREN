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
import type { AssignmentActionResult } from "@/lib/validators/assignment";

type ClassOption = { id: string; name: string };

type AssignmentAction = (
  prev: AssignmentActionResult | undefined,
  formData: FormData,
) => Promise<AssignmentActionResult>;

type AssignmentFormProps = {
  action: AssignmentAction;
  classes: ClassOption[];
  fixedClassId?: string;
  defaults?: {
    id: string;
    title: string;
    description: string | null;
    dueDate: string;
  };
  submitLabel: string;
};

const initialState: AssignmentActionResult = { ok: false };

function toLocalInputValue(iso: string) {
  const date = new Date(iso);
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(
    date.getDate(),
  )}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function AssignmentForm({
  action,
  classes,
  fixedClassId,
  defaults,
  submitLabel,
}: AssignmentFormProps) {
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
          <Select
            name="classId"
            defaultValue={defaults ? undefined : undefined}
            required
          >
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
        <Label htmlFor="title">Judul Tugas</Label>
        <Input
          id="title"
          name="title"
          defaultValue={defaults?.title}
          placeholder="Contoh: Latihan Aljabar 1"
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">Deskripsi</Label>
        <Textarea
          id="description"
          name="description"
          defaultValue={defaults?.description ?? ""}
          placeholder="Instruksi tugas (opsional)"
          rows={3}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="dueDate">Batas Waktu</Label>
        <Input
          id="dueDate"
          name="dueDate"
          type="datetime-local"
          defaultValue={defaults ? toLocalInputValue(defaults.dueDate) : ""}
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="file">Lampiran Tugas</Label>
        <Input id="file" name="file" type="file" />
        <p className="text-xs text-muted-foreground">
          Maksimal 10MB. File lama diganti bila file baru diunggah.
        </p>
      </div>

      <div className="space-y-2">
        <Label htmlFor="linkUrl">Atau Tautan</Label>
        <Input
          id="linkUrl"
          name="linkUrl"
          type="url"
          placeholder="https://contoh.com/tugas"
        />
      </div>

      <Button type="submit" className="w-full" disabled={pending}>
        {pending ? "Menyimpan..." : submitLabel}
      </Button>
    </form>
  );
}
