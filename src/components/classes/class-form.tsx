"use client";

import { useActionState, useEffect } from "react";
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
import type { ActionResult } from "@/lib/validators/class";

type Teacher = { id: string; name: string };

type ClassFormProps = {
  action: (
    prev: ActionResult | undefined,
    formData: FormData,
  ) => Promise<ActionResult>;
  teachers: Teacher[];
  defaults?: {
    id: string;
    name: string;
    description: string | null;
    teacherId: string;
  };
  submitLabel: string;
  onSuccess?: () => void;
};

const initialState: ActionResult = { ok: false };

export function ClassForm({
  action,
  teachers,
  defaults,
  submitLabel,
  onSuccess,
}: ClassFormProps) {
  const [state, formAction, pending] = useActionState(action, initialState);

  useEffect(() => {
    if (state.ok) onSuccess?.();
  }, [state, onSuccess]);

  return (
    <form action={formAction} className="space-y-4">
      {defaults ? <input type="hidden" name="id" value={defaults.id} /> : null}

      {state.error ? (
        <Alert variant="destructive">
          <AlertDescription>{state.error}</AlertDescription>
        </Alert>
      ) : null}

      <div className="space-y-2">
        <Label htmlFor="name">Nama Kelas</Label>
        <Input
          id="name"
          name="name"
          defaultValue={defaults?.name}
          placeholder="Contoh: Matematika 7A"
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">Deskripsi</Label>
        <Textarea
          id="description"
          name="description"
          defaultValue={defaults?.description ?? ""}
          placeholder="Deskripsi singkat kelas (opsional)"
          rows={3}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="teacherId">Guru Pengampu</Label>
        <Select name="teacherId" defaultValue={defaults?.teacherId} required>
          <SelectTrigger id="teacherId" className="w-full">
            <SelectValue placeholder="Pilih guru" />
          </SelectTrigger>
          <SelectContent>
            {teachers.map((teacher) => (
              <SelectItem key={teacher.id} value={teacher.id}>
                {teacher.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <Button type="submit" className="w-full" disabled={pending}>
        {pending ? "Menyimpan..." : submitLabel}
      </Button>
    </form>
  );
}
