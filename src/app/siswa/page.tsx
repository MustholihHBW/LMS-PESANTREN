import { connection } from "next/server";
import { BookOpen, ClipboardList, GraduationCap } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/access";
import { PageHeader } from "@/components/dashboard/page-header";
import { StatCard } from "@/components/dashboard/stat-card";

export const instant = false;

export default async function SiswaPage() {
  await connection();

  const session = await requireRole("SISWA");

  const enrollments = await prisma.enrollment.findMany({
    where: { studentId: session.user.id },
    select: { classId: true },
  });
  const classIds = enrollments.map((e) => e.classId);

  const [assignments, quizzes] = await Promise.all([
    prisma.assignment.count({ where: { classId: { in: classIds } } }),
    prisma.quiz.count({ where: { classId: { in: classIds } } }),
  ]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Dashboard Siswa"
        description="Ringkasan aktivitas belajar Anda."
      />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard label="Kelas Diikuti" value={classIds.length} icon={BookOpen} />
        <StatCard label="Tugas" value={assignments} icon={ClipboardList} />
        <StatCard label="Kuis" value={quizzes} icon={GraduationCap} />
      </div>
    </div>
  );
}
