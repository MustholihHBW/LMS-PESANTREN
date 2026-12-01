import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { ArrowLeft, ClipboardList, FileText } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/access";
import { PageHeader } from "@/components/dashboard/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MaterialList } from "@/components/materials/material-list";
import { StatusBadge, isOverdue } from "@/components/assignments/status-badge";

export const instant = false;

export default async function SiswaKelasDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await connection();
  const session = await requireRole("SISWA");
  const { id } = await params;

  const enrollment = await prisma.enrollment.findFirst({
    where: { classId: id, studentId: session.user.id },
    include: {
      class: {
        include: {
          teacher: { select: { name: true } },
          materials: { orderBy: { createdAt: "desc" } },
          assignments: {
            orderBy: { dueDate: "asc" },
            include: {
              submissions: {
                where: { studentId: session.user.id },
                select: { status: true },
              },
            },
          },
        },
      },
    },
  });

  if (!enrollment) notFound();

  const kelas = enrollment.class;

  return (
    <div className="space-y-6">
      <Button variant="ghost" size="sm" render={<Link href="/siswa/kelas" />}>
        <ArrowLeft className="h-4 w-4" />
        Kembali
      </Button>

      <PageHeader
        title={kelas.name}
        description={kelas.description ?? "Tanpa deskripsi"}
        actions={<Badge variant="secondary">Guru: {kelas.teacher.name}</Badge>}
      />

      <div>
        <h2 className="mb-3 text-sm font-semibold">
          Tugas ({kelas.assignments.length})
        </h2>
        {kelas.assignments.length === 0 ? (
          <div className="rounded-lg border p-8 text-center">
            <ClipboardList className="mx-auto h-6 w-6 text-muted-foreground" />
            <p className="mt-2 text-sm text-muted-foreground">
              Belum ada tugas dari guru.
            </p>
          </div>
        ) : (
          <ul className="divide-y rounded-lg border">
            {kelas.assignments.map((assignment) => {
              const submission = assignment.submissions[0];
              return (
                <li
                  key={assignment.id}
                  className="flex items-center justify-between gap-3 p-4"
                >
                  <div>
                    <Link
                      href={`/siswa/tugas/${assignment.id}`}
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
                      {isOverdue(assignment.dueDate) ? " (lewat)" : ""}
                    </p>
                  </div>
                  <StatusBadge status={submission?.status ?? "BELUM"} />
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <div>
        <h2 className="mb-3 text-sm font-semibold">
          Materi ({kelas.materials.length})
        </h2>
        {kelas.materials.length === 0 ? (
          <div className="rounded-lg border p-8 text-center">
            <FileText className="mx-auto h-6 w-6 text-muted-foreground" />
            <p className="mt-2 text-sm text-muted-foreground">
              Belum ada materi dari guru.
            </p>
          </div>
        ) : (
          <MaterialList materials={kelas.materials} />
        )}
      </div>
    </div>
  );
}
