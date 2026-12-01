import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { ArrowLeft, Users } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/access";
import { PageHeader } from "@/components/dashboard/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { EnrollStudentDialog } from "@/components/classes/enroll-student-dialog";
import { UnenrollButton } from "@/components/classes/unenroll-button";

export const instant = false;

export default async function AdminKelasDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await connection();
  await requireRole("ADMIN");

  const { id } = await params;

  const kelas = await prisma.class.findUnique({
    where: { id },
    include: {
      teacher: { select: { name: true, email: true } },
      enrollments: {
        orderBy: { enrolledAt: "asc" },
        include: { student: { select: { name: true, email: true } } },
      },
    },
  });

  if (!kelas) notFound();

  const enrolledIds = kelas.enrollments.map((e) => e.studentId);
  const availableStudents = await prisma.user.findMany({
    where: { role: "SISWA", id: { notIn: enrolledIds } },
    orderBy: { name: "asc" },
    select: { id: true, name: true, email: true },
  });

  return (
    <div className="space-y-6">
      <Button variant="ghost" size="sm" render={<Link href="/admin/kelas" />}>
        <ArrowLeft className="h-4 w-4" />
        Kembali
      </Button>

      <PageHeader
        title={kelas.name}
        description={kelas.description ?? "Tanpa deskripsi"}
        actions={
          <EnrollStudentDialog classId={kelas.id} students={availableStudents} />
        }
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-lg border p-4">
          <p className="text-xs text-muted-foreground">Guru Pengampu</p>
          <p className="font-medium">{kelas.teacher.name}</p>
          <p className="text-xs text-muted-foreground">{kelas.teacher.email}</p>
        </div>
        <div className="rounded-lg border p-4">
          <p className="text-xs text-muted-foreground">Jumlah Siswa</p>
          <p className="font-medium">{kelas.enrollments.length} siswa</p>
        </div>
      </div>

      <Separator />

      <div>
        <h2 className="mb-3 text-sm font-semibold">Daftar Siswa</h2>
        {kelas.enrollments.length === 0 ? (
          <div className="rounded-lg border p-8 text-center">
            <Users className="mx-auto h-6 w-6 text-muted-foreground" />
            <p className="mt-2 text-sm text-muted-foreground">
              Belum ada siswa terdaftar.
            </p>
          </div>
        ) : (
          <div className="rounded-lg border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nama</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Terdaftar</TableHead>
                  <TableHead className="text-right">Aksi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {kelas.enrollments.map((enrollment) => (
                  <TableRow key={enrollment.id}>
                    <TableCell className="font-medium">
                      {enrollment.student.name}
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {enrollment.student.email}
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">
                        {enrollment.enrolledAt.toLocaleDateString("id-ID")}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <UnenrollButton
                        enrollmentId={enrollment.id}
                        studentName={enrollment.student.name}
                      />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </div>
    </div>
  );
}
