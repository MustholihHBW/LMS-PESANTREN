import Link from "next/link";
import { connection } from "next/server";
import { ClipboardList } from "lucide-react";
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
import { AssignmentDialog } from "@/components/assignments/assignment-dialog";
import { DeleteAssignmentButton } from "@/components/assignments/delete-assignment-button";
import { isOverdue } from "@/components/assignments/status-badge";

export const instant = false;

export default async function GuruTugasPage() {
  await connection();
  const session = await requireRole("GURU");

  const [classes, assignments] = await Promise.all([
    prisma.class.findMany({
      where: { teacherId: session.user.id },
      orderBy: { name: "asc" },
      select: { id: true, name: true },
    }),
    prisma.assignment.findMany({
      where: { class: { teacherId: session.user.id } },
      orderBy: { dueDate: "desc" },
      include: {
        class: {
          select: { name: true, _count: { select: { enrollments: true } } },
        },
        _count: { select: { submissions: true } },
      },
    }),
  ]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Tugas"
        description="Buat tugas dan tinjau pengumpulan siswa."
        actions={
          classes.length > 0 ? <AssignmentDialog classes={classes} /> : null
        }
      />

      {classes.length === 0 ? (
        <EmptyState
          icon={ClipboardList}
          title="Belum ada kelas"
          description="Tugas hanya bisa dibuat untuk kelas yang Anda ampu."
        />
      ) : assignments.length === 0 ? (
        <EmptyState
          icon={ClipboardList}
          title="Belum ada tugas"
          description="Buat tugas pertama untuk kelas Anda."
        />
      ) : (
        <div className="rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Judul</TableHead>
                <TableHead>Kelas</TableHead>
                <TableHead>Batas Waktu</TableHead>
                <TableHead>Pengumpulan</TableHead>
                <TableHead className="text-right">Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {assignments.map((assignment) => (
                <TableRow key={assignment.id}>
                  <TableCell>
                    <Link
                      href={`/guru/tugas/${assignment.id}`}
                      className="font-medium hover:underline"
                    >
                      {assignment.title}
                    </Link>
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {assignment.class.name}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <span className="text-sm">
                        {assignment.dueDate.toLocaleString("id-ID", {
                          dateStyle: "medium",
                          timeStyle: "short",
                        })}
                      </span>
                      {isOverdue(assignment.dueDate) ? (
                        <Badge variant="destructive">Lewat</Badge>
                      ) : null}
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="secondary">
                      {assignment._count.submissions}/
                      {assignment.class._count.enrollments}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                      <AssignmentDialog
                        classes={classes}
                        compact
                        defaults={{
                          id: assignment.id,
                          title: assignment.title,
                          description: assignment.description,
                          dueDate: assignment.dueDate.toISOString(),
                        }}
                      />
                      <DeleteAssignmentButton
                        id={assignment.id}
                        title={assignment.title}
                      />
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
