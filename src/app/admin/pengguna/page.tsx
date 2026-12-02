import { connection } from "next/server";
import { Users } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/access";
import { PageHeader } from "@/components/dashboard/page-header";
import { EmptyState } from "@/components/dashboard/empty-state";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { UserDialog } from "@/components/users/user-dialog";
import { DeleteUserButton } from "@/components/users/delete-user-button";

export const instant = false;

const ROLE_LABEL: Record<string, string> = {
  ADMIN: "Administrator",
  GURU: "Guru",
  SISWA: "Siswa",
};

const ROLE_VARIANT: Record<
  string,
  "default" | "secondary" | "outline" | "destructive"
> = {
  ADMIN: "default",
  GURU: "secondary",
  SISWA: "outline",
};

export default async function AdminPenggunaPage() {
  await connection();
  const session = await requireRole("ADMIN");

  const users = await prisma.user.findMany({
    orderBy: [{ role: "asc" }, { name: "asc" }],
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      createdAt: true,
      _count: { select: { taughtClasses: true, enrollments: true } },
    },
  });

  const counts = users.reduce<Record<string, number>>((acc, user) => {
    acc[user.role] = (acc[user.role] ?? 0) + 1;
    return acc;
  }, {});

  return (
    <div className="space-y-6">
      <PageHeader
        title="Manajemen Pengguna"
        description="Kelola akun admin, guru, dan siswa."
        actions={<UserDialog />}
      />

      <div className="flex flex-wrap gap-2">
        <Badge variant="default">
          {counts.ADMIN ?? 0} administrator
        </Badge>
        <Badge variant="secondary">{counts.GURU ?? 0} guru</Badge>
        <Badge variant="outline">{counts.SISWA ?? 0} siswa</Badge>
      </div>

      {users.length === 0 ? (
        <EmptyState
          icon={Users}
          title="Belum ada pengguna"
          description="Tambahkan pengguna pertama dengan tombol Pengguna Baru."
        />
      ) : (
        <div className="rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nama</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Keterangan</TableHead>
                <TableHead className="text-right">Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {users.map((user) => {
                const isSelf = user.id === session.user.id;
                const teachesClasses = user._count.taughtClasses > 0;
                const deleteBlocked = isSelf || teachesClasses;
                const deleteReason = isSelf
                  ? "Tidak dapat menghapus akun sendiri"
                  : "Guru masih mengampu kelas";

                return (
                  <TableRow key={user.id}>
                    <TableCell>
                      <p className="font-medium">
                        {user.name}
                        {isSelf ? (
                          <span className="ml-2 text-xs text-muted-foreground">
                            (Anda)
                          </span>
                        ) : null}
                      </p>
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {user.email}
                    </TableCell>
                    <TableCell>
                      <Badge variant={ROLE_VARIANT[user.role]}>
                        {ROLE_LABEL[user.role]}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground">
                      {user.role === "GURU"
                        ? `${user._count.taughtClasses} kelas diampu`
                        : user.role === "SISWA"
                          ? `${user._count.enrollments} kelas diikuti`
                          : "—"}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-1">
                        <UserDialog
                          defaults={{
                            id: user.id,
                            name: user.name,
                            email: user.email,
                            role: user.role,
                            isSelf,
                          }}
                        />
                        <DeleteUserButton
                          id={user.id}
                          name={user.name}
                          disabled={deleteBlocked}
                          disabledReason={deleteReason}
                        />
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}
