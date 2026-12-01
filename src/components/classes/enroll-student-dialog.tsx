"use client";

import { useActionState, useState } from "react";
import { UserPlus } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { enrollStudentAction } from "@/app/actions/classes";
import type { ActionResult } from "@/lib/validators/class";

type Student = { id: string; name: string; email: string };

const initialState: ActionResult = { ok: false };

export function EnrollStudentDialog({
  classId,
  students,
}: {
  classId: string;
  students: Student[];
}) {
  const [open, setOpen] = useState(false);

  const action = async (
    prev: ActionResult | undefined,
    formData: FormData,
  ) => {
    const result = await enrollStudentAction(prev, formData);
    if (result.ok) setOpen(false);
    return result;
  };

  const [state, formAction, pending] = useActionState(action, initialState);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button variant="outline" size="sm" />}>
        <UserPlus className="h-4 w-4" />
        Tambah Siswa
      </DialogTrigger>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>Tambah Siswa ke Kelas</DialogTitle>
          <DialogDescription>
            Pilih siswa yang akan didaftarkan ke kelas ini.
          </DialogDescription>
        </DialogHeader>
        <form action={formAction} className="space-y-4">
          <input type="hidden" name="classId" value={classId} />

          {state.error ? (
            <Alert variant="destructive">
              <AlertDescription>{state.error}</AlertDescription>
            </Alert>
          ) : null}

          <div className="space-y-2">
            <Label htmlFor="studentId">Siswa</Label>
            {students.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                Semua siswa sudah terdaftar di kelas ini.
              </p>
            ) : (
              <Select name="studentId" required>
                <SelectTrigger id="studentId" className="w-full">
                  <SelectValue placeholder="Pilih siswa" />
                </SelectTrigger>
                <SelectContent>
                  {students.map((student) => (
                    <SelectItem key={student.id} value={student.id}>
                      {student.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </div>

          <Button
            type="submit"
            className="w-full"
            disabled={pending || students.length === 0}
          >
            {pending ? "Menyimpan..." : "Daftarkan"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
