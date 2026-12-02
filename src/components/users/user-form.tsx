"use client";

import { useActionState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { UserActionResult } from "@/lib/validators/user";

type UserFormProps = {
  action: (
    prev: UserActionResult | undefined,
    formData: FormData,
  ) => Promise<UserActionResult>;
  defaults?: {
    id: string;
    name: string;
    email: string;
    role: "ADMIN" | "GURU" | "SISWA";
    isSelf: boolean;
  };
  submitLabel: string;
};

const initialState: UserActionResult = { ok: false };

const ROLE_LABEL: Record<string, string> = {
  ADMIN: "Administrator",
  GURU: "Guru",
  SISWA: "Siswa",
};

export function UserForm({ action, defaults, submitLabel }: UserFormProps) {
  const [state, formAction, pending] = useActionState(action, initialState);
  const editing = Boolean(defaults);

  return (
    <form action={formAction} className="space-y-4">
      {defaults ? <input type="hidden" name="id" value={defaults.id} /> : null}

      {state.error ? (
        <Alert variant="destructive">
          <AlertDescription>{state.error}</AlertDescription>
        </Alert>
      ) : null}

      <div className="space-y-2">
        <Label htmlFor="name">Nama</Label>
        <Input
          id="name"
          name="name"
          defaultValue={defaults?.name}
          placeholder="Nama lengkap"
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="email">Email</Label>
        <Input
          id="email"
          name="email"
          type="email"
          defaultValue={defaults?.email}
          placeholder="nama@lms.test"
          autoComplete="email"
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="role">Role</Label>
        <Select name="role" defaultValue={defaults?.role ?? "SISWA"} required>
          <SelectTrigger id="role" className="w-full">
            <SelectValue placeholder="Pilih role" />
          </SelectTrigger>
          <SelectContent>
            {Object.entries(ROLE_LABEL).map(([value, label]) => (
              <SelectItem
                key={value}
                value={value}
                disabled={defaults?.isSelf && value !== "ADMIN"}
              >
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {defaults?.isSelf ? (
          <p className="text-xs text-muted-foreground">
            Role akun Anda sendiri tidak dapat diubah.
          </p>
        ) : null}
      </div>

      <div className="space-y-2">
        <Label htmlFor="password">
          {editing ? "Password Baru (opsional)" : "Password"}
        </Label>
        <Input
          id="password"
          name="password"
          type="password"
          placeholder={editing ? "Kosongkan bila tidak diubah" : "Minimal 8 karakter"}
          autoComplete="new-password"
          required={!editing}
          minLength={editing ? undefined : 8}
        />
      </div>

      <Button type="submit" className="w-full" disabled={pending}>
        {pending ? "Menyimpan..." : submitLabel}
      </Button>
    </form>
  );
}
