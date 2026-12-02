import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { ArrowLeft, Clock, Users } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/access";
import { PageHeader } from "@/components/dashboard/page-header";
import { StatusBadge, isOverdue } from "@/components/assignments/status-badge";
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
import { GradeDialog } from "@/components/grades/grade-dialog";
import { DeleteGradeButton } from "@/components/grades/delete-grade-button";

export const instant = false;

export default async function GuruTugasDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await connection();
  const session = await requireRole("GURU");
  const { id } = await params;

  const assignment = await prisma.assignment.findFirst({
    where: { id, class: { teacherId: session.user.id } },
    include: {
      class: {
        include: {
          enrollments: {
            include: { student: { select: { id: true, name: true, email: true } } },
          },
        },
      },
      submissions: {
        include: { student: { select: { name: true, email: true } } },
      },
      grades: true,
    },
  });

  if (!assignment) notFound();

  const submissionByStudent = new Map(
    assignment.submissions.map((item) => [item.studentId, item]),
  );
  const gradeByStudent = new Map(
    assignment.grades.map((item) => [item.studentId, item]),
  );
  const overdue = isOverdue(assignment.dueDate);

  return (
    <div className="space-y-6">
      <Button variant="ghost" size="sm" render={<Link href="/guru/tugas" />}>
        <ArrowLeft className="h-4 w-4" />
        Kembali
      </Button>

      <PageHeader
        title={assignment.title}
        description={assignment.description ?? "Tanpa deskripsi"}
        actions={
          <Badge variant={overdue ? "destructive" : "secondary"}>
            {overdue ? "Lewat batas waktu" : "Masih terbuka"}
          </Badge>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-lg border p-4">
          <p className="text-xs text-muted-foreground">Batas Waktu</p>
          <p className="flex items-center gap-2 font-medium">
            <Clock className="h-4 w-4 text-muted-foreground" />
            {assignment.dueDate.toLocaleString("id-ID", {
              dateStyle: "full",
              timeStyle: "short",
            })}
          </p>
        </div>
        <div className="rounded-lg border p-4">
          <p className="text-xs text-muted-foreground">Pengumpulan</p>
          <p className="flex items-center gap-2 font-medium">
            <Users className="h-4 w-4 text-muted-foreground" />
            {assignment.submissions.length}/{assignment.class.enrollments.length}
          </p>
        </div>
      </div>

      {assignment.fileUrl ? (
        <a
          href={assignment.fileUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="text-sm text-primary hover:underline"
        >
          Buka lampiran tugas
        </a>
      ) : null}

      <Separator />

      <div>
        <h2 className="mb-3 text-sm font-semibold">Status Siswa</h2>
        {assignment.class.enrollments.length === 0 ? (
          <div className="rounded-lg border p-8 text-center text-sm text-muted-foreground">
            Belum ada siswa terdaftar di kelas ini.
          </div>
        ) : (
          <div className="rounded-lg border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nama</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Dikumpulkan</TableHead>
                  <TableHead>Lampiran</TableHead>
                  <TableHead>Nilai</TableHead>
                  <TableHead className="text-right">Aksi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {assignment.class.enrollments.map((enrollment) => {
                  const submission = submissionByStudent.get(
                    enrollment.student.id,
                  );
                  const grade = gradeByStudent.get(enrollment.student.id);
                  return (
                    <TableRow key={enrollment.id}>
                      <TableCell>
                        <p className="font-medium">{enrollment.student.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {enrollment.student.email}
                        </p>
                      </TableCell>
                      <TableCell>
                        <StatusBadge status={submission?.status ?? "BELUM"} />
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {submission
                          ? submission.submittedAt.toLocaleString("id-ID", {
                              dateStyle: "medium",
                              timeStyle: "short",
                            })
                          : "—"}
                      </TableCell>
                      <TableCell>
                        {submission?.fileUrl ? (
                          <a
                            href={submission.fileUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-sm text-primary hover:underline"
                          >
                            Buka
                          </a>
                        ) : submission?.content ? (
                          <span className="text-xs text-muted-foreground">
                            Jawaban teks
                          </span>
                        ) : (
                          <span className="text-xs text-muted-foreground">—</span>
                        )}
                      </TableCell>
                      <TableCell>
                        {grade ? (
                          <div>
                            <p className="text-sm font-medium">
                              {grade.score}
                            </p>
                            {grade.feedback ? (
                              <p className="text-xs text-muted-foreground">
                                {grade.feedback}
                              </p>
                            ) : null}
                          </div>
                        ) : (
                          <span className="text-xs text-muted-foreground">
                            Belum dinilai
                          </span>
                        )}
                      </TableCell>
                      <TableCell className="text-right">
                        {submission ? (
                          <div className="flex items-center justify-end gap-1">
                            <GradeDialog
                              submissionId={submission.id}
                              studentName={enrollment.student.name}
                              defaults={
                                grade
                                  ? {
                                      score: grade.score,
                                      feedback: grade.feedback,
                                    }
                                  : undefined
                              }
                            />
                            {grade ? (
                              <DeleteGradeButton
                                gradeId={grade.id}
                                studentName={enrollment.student.name}
                              />
                            ) : null}
                          </div>
                        ) : (
                          <span className="text-xs text-muted-foreground">
                            —
                          </span>
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        )}
      </div>
    </div>
  );
}
