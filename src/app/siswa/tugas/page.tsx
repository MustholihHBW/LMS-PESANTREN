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
import { StatusBadge, isOverdue } from "@/components/assignments/status-badge";

export const instant = false;

export default async function SiswaTugasPage() {
  await connection();
  const session = await requireRole("SISWA");

  const enrollments = await prisma.enrollment.findMany({
    where: { studentId: session.user.id },
    select: { classId: true, class: { select: { name: true } } },
  });
  const classIds = enrollments.map((item) => item.classId);
  const classNames = new Map(
    enrollments.map((item) => [item.classId, item.class.name]),
  );

  const assignments = await prisma.assignment.findMany({
    where: { classId: { in: classIds } },
    orderBy: { dueDate: "asc" },
    include: {
      submissions: {
        where: { studentId: session.user.id },
        select: { status: true },
      },
    },
  });

  return (
    <div className="space-y-6">
      <PageHeader title="Tugas" description="Daftar tugas dari kelas Anda." />

      {assignments.length === 0 ? (
        <EmptyState
          icon={ClipboardList}
          title="Belum ada tugas"
          description="Tugas akan muncul setelah guru menambahkannya."
        />
      ) : (
        <div className="rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Judul</TableHead>
                <TableHead>Kelas</TableHead>
                <TableHead>Batas Waktu</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {assignments.map((assignment) => {
                const submission = assignment.submissions[0];
                return (
                  <TableRow key={assignment.id}>
                    <TableCell>
                      <Link
                        href={`/siswa/tugas/${assignment.id}`}
                        className="font-medium hover:underline"
                      >
                        {assignment.title}
                      </Link>
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {classNames.get(assignment.classId)}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <span className="text-sm">
                          {assignment.dueDate.toLocaleString("id-ID", {
                            dateStyle: "medium",
                            timeStyle: "short",
                          })}
                        </span>
                        {isOverdue(assignment.dueDate) &&
                        submission?.status !== "TERKUMPUL" ? (
                          <Badge variant="destructive">Lewat</Badge>
                        ) : null}
                      </div>
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={submission?.status ?? "BELUM"} />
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
