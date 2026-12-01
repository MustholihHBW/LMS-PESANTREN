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
import { createMaterialAction } from "@/app/actions/materials";
import type { MaterialActionResult } from "@/lib/validators/material";

type ClassOption = { id: string; name: string };

const initialState: MaterialActionResult = { ok: false };

export function MaterialForm({
  classes,
  fixedClassId,
  action = createMaterialAction,
}: {
  classes: ClassOption[];
  fixedClassId?: string;
  action?: (
    prev: MaterialActionResult | undefined,
    formData: FormData,
  ) => Promise<MaterialActionResult>;
}) {
  const [state, formAction, pending] = useActionState(action, initialState);

  return (
    <form action={formAction} className="space-y-4">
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
        <Label htmlFor="title">Judul Materi</Label>
        <Input
          id="title"
          name="title"
          placeholder="Contoh: Pengantar Aljabar"
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">Deskripsi</Label>
        <Textarea
          id="description"
          name="description"
          placeholder="Ringkasan materi (opsional)"
          rows={3}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="file">File Materi</Label>
        <Input id="file" name="file" type="file" />
        <p className="text-xs text-muted-foreground">
          PDF, gambar, dokumen Office, atau ZIP. Maksimal 10MB.
        </p>
      </div>

      <div className="space-y-2">
        <Label htmlFor="linkUrl">Atau Tautan</Label>
        <Input
          id="linkUrl"
          name="linkUrl"
          type="url"
          placeholder="https://contoh.com/materi"
        />
        <p className="text-xs text-muted-foreground">
          Diabaikan jika file diunggah.
        </p>
      </div>

      <Button type="submit" className="w-full" disabled={pending}>
        {pending ? "Menyimpan..." : "Tambah Materi"}
      </Button>
    </form>
  );
}
