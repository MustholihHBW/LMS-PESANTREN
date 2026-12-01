import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { ArrowLeft, ClipboardList, FileText, Users } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/access";
import { PageHeader } from "@/components/dashboard/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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
import { CreateMaterialDialog } from "@/components/materials/create-material-dialog";
import { MaterialList } from "@/components/materials/material-list";
import { DeleteMaterialButton } from "@/components/materials/delete-material-button";
import { AssignmentDialog } from "@/components/assignments/assignment-dialog";
import { isOverdue } from "@/components/assignments/status-badge";

export const instant = false;

export default async function GuruKelasDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await connection();
  const session = await requireRole("GURU");
  const { id } = await params;

  const kelas = await prisma.class.findFirst({
    where: { id, teacherId: session.user.id },
    include: {
      enrollments: {
        orderBy: { enrolledAt: "asc" },
        include: { student: { select: { name: true, email: true } } },
      },
      materials: { orderBy: { createdAt: "desc" } },
      assignments: {
        orderBy: { dueDate: "desc" },
        include: { _count: { select: { submissions: true } } },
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
      <Button variant="ghost" size="sm" render={<Link href="/guru/kelas" />}>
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

      <div>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-semibold">
            Tugas ({kelas.assignments.length})
          </h2>
          <AssignmentDialog
            classes={[{ id: kelas.id, name: kelas.name }]}
            fixedClassId={kelas.id}
          />
        </div>
        {kelas.assignments.length === 0 ? (
          <div className="rounded-lg border p-8 text-center">
            <ClipboardList className="mx-auto h-6 w-6 text-muted-foreground" />
            <p className="mt-2 text-sm text-muted-foreground">
              Belum ada tugas untuk kelas ini.
            </p>
          </div>
        ) : (
          <ul className="divide-y rounded-lg border">
            {kelas.assignments.map((assignment) => (
              <li
                key={assignment.id}
                className="flex items-center justify-between gap-3 p-4"
              >
                <div>
                  <Link
                    href={`/guru/tugas/${assignment.id}`}
                    className="text-sm font-medium hover:underline"
                  >
                    {assignment.title}
                  </Link>
                  <p className="text-xs text-muted-foreground">
                    Batas:{" "}
                    {assignment.dueDate.toLocaleString("id-ID", {
                      dateStyle: "medium",
                      timeStyle: "short",
                    })}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {isOverdue(assignment.dueDate) ? (
                    <Badge variant="destructive">Lewat</Badge>
                  ) : null}
                  <Badge variant="secondary">
                    {assignment._count.submissions}/
                    {kelas.enrollments.length}
                  </Badge>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-semibold">
            Materi ({kelas.materials.length})
          </h2>
          <CreateMaterialDialog
            classes={[{ id: kelas.id, name: kelas.name }]}
            fixedClassId={kelas.id}
            label="Tambah"
          />
        </div>
        {kelas.materials.length === 0 ? (
          <div className="rounded-lg border p-8 text-center">
            <FileText className="mx-auto h-6 w-6 text-muted-foreground" />
            <p className="mt-2 text-sm text-muted-foreground">
              Belum ada materi untuk kelas ini.
            </p>
          </div>
        ) : (
          <MaterialList
            materials={kelas.materials}
            renderActions={(material) => (
              <DeleteMaterialButton id={material.id} title={material.title} />
            )}
          />
        )}
      </div>

      <div>
        <h2 className="mb-3 text-sm font-semibold">
          Daftar Siswa ({kelas.enrollments.length})
        </h2>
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
