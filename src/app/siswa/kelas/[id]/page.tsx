import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { ArrowLeft, BookOpen } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/access";
import { PageHeader } from "@/components/dashboard/page-header";
import { EmptyState } from "@/components/dashboard/empty-state";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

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
      class: { include: { teacher: { select: { name: true } } } },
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

      <EmptyState
        icon={BookOpen}
        title="Materi dan tugas belum tersedia"
        description="Materi akan tersedia pada CP-5 dan tugas pada CP-6."
      />
    </div>
  );
}
