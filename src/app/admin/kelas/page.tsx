import Link from "next/link";
import { connection } from "next/server";
import { BookOpen, Users } from "lucide-react";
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
import { CreateClassDialog } from "@/components/classes/create-class-dialog";
import { EditClassDialog } from "@/components/classes/edit-class-dialog";
import { DeleteClassButton } from "@/components/classes/delete-class-button";

export const instant = false;

export default async function AdminKelasPage() {
  await connection();
  await requireRole("ADMIN");

  const [classes, teachers] = await Promise.all([
    prisma.class.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        teacher: { select: { name: true } },
        _count: { select: { enrollments: true } },
      },
    }),
    prisma.user.findMany({
      where: { role: "GURU" },
      orderBy: { name: "asc" },
      select: { id: true, name: true },
    }),
  ]);

  const teacherOptions = teachers.map((t) => ({ id: t.id, name: t.name }));

  return (
    <div className="space-y-6">
      <PageHeader
        title="Manajemen Kelas"
        description="Kelola kelas dan penugasan guru pengampu."
        actions={
          teacherOptions.length > 0 ? (
            <CreateClassDialog teachers={teacherOptions} />
          ) : null
        }
      />

      {teacherOptions.length === 0 ? (
        <EmptyState
          icon={Users}
          title="Belum ada guru"
          description="Tambahkan akun guru terlebih dahulu sebelum membuat kelas."
        />
      ) : classes.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="Belum ada kelas"
          description="Buat kelas pertama dengan tombol Kelas Baru."
        />
      ) : (
        <div className="rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nama Kelas</TableHead>
                <TableHead>Guru Pengampu</TableHead>
                <TableHead>Siswa</TableHead>
                <TableHead className="text-right">Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {classes.map((kelas) => (
                <TableRow key={kelas.id}>
                  <TableCell>
                    <Link
                      href={`/admin/kelas/${kelas.id}`}
                      className="font-medium hover:underline"
                    >
                      {kelas.name}
                    </Link>
                    {kelas.description ? (
                      <p className="text-xs text-muted-foreground">
                        {kelas.description}
                      </p>
                    ) : null}
                  </TableCell>
                  <TableCell>{kelas.teacher.name}</TableCell>
                  <TableCell>
                    <Badge variant="secondary">
                      {kelas._count.enrollments} siswa
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                      <EditClassDialog
                        teachers={teacherOptions}
                        classData={{
                          id: kelas.id,
                          name: kelas.name,
                          description: kelas.description,
                          teacherId: kelas.teacherId,
                        }}
                      />
                      <DeleteClassButton id={kelas.id} name={kelas.name} />
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}
