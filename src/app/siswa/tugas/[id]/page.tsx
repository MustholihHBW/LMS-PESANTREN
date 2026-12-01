import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { ArrowLeft, Clock } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/access";
import { PageHeader } from "@/components/dashboard/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { StatusBadge, isOverdue } from "@/components/assignments/status-badge";
import { SubmitAssignmentDialog } from "@/components/assignments/submit-assignment-dialog";

export const instant = false;

export default async function SiswaTugasDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await connection();
  const session = await requireRole("SISWA");
  const { id } = await params;

  const assignment = await prisma.assignment.findFirst({
    where: {
      id,
      class: { enrollments: { some: { studentId: session.user.id } } },
    },
    include: {
      class: { select: { name: true, teacher: { select: { name: true } } } },
      submissions: {
        where: { studentId: session.user.id },
      },
    },
  });

  if (!assignment) notFound();

  const submission = assignment.submissions[0];
  const overdue = isOverdue(assignment.dueDate);

  return (
    <div className="space-y-6">
      <Button variant="ghost" size="sm" render={<Link href="/siswa/tugas" />}>
        <ArrowLeft className="h-4 w-4" />
        Kembali
      </Button>

      <PageHeader
        title={assignment.title}
        description={assignment.description ?? "Tanpa deskripsi"}
        actions={<StatusBadge status={submission?.status ?? "BELUM"} />}
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-lg border p-4">
          <p className="text-xs text-muted-foreground">Kelas</p>
          <p className="font-medium">{assignment.class.name}</p>
          <p className="text-xs text-muted-foreground">
            Guru: {assignment.class.teacher.name}
          </p>
        </div>
        <div className="rounded-lg border p-4">
          <p className="text-xs text-muted-foreground">Batas Waktu</p>
          <p className="flex items-center gap-2 font-medium">
            <Clock className="h-4 w-4 text-muted-foreground" />
            {assignment.dueDate.toLocaleString("id-ID", {
              dateStyle: "full",
              timeStyle: "short",
            })}
          </p>
          {overdue ? (
            <Badge variant="destructive" className="mt-1">
              Pengumpulan terlambat
            </Badge>
          ) : null}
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

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold">Pengumpulan Anda</h2>
          <SubmitAssignmentDialog
            assignmentId={assignment.id}
            title={assignment.title}
            defaults={
              submission
                ? { content: submission.content, fileUrl: submission.fileUrl }
                : undefined
            }
          />
        </div>

        {submission ? (
          <div className="rounded-lg border p-4 text-sm">
            <p className="text-xs text-muted-foreground">
              Dikumpulkan{" "}
              {submission.submittedAt.toLocaleString("id-ID", {
                dateStyle: "medium",
                timeStyle: "short",
              })}
            </p>
            {submission.content ? (
              <p className="mt-2 whitespace-pre-wrap">{submission.content}</p>
            ) : null}
            {submission.fileUrl ? (
              <a
                href={submission.fileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 inline-block text-primary hover:underline"
              >
                Buka lampiran pengumpulan
              </a>
            ) : null}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">
            Anda belum mengumpulkan tugas ini.
          </p>
        )}
      </div>
    </div>
  );
}
