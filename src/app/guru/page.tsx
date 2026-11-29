import { connection } from "next/server";
import { BookOpen, ClipboardList, FileText } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/access";
import { PageHeader } from "@/components/dashboard/page-header";
import { StatCard } from "@/components/dashboard/stat-card";

export const instant = false;

export default async function GuruPage() {
  await connection();

  const session = await requireRole("GURU");

  const [classes, materials, assignments] = await Promise.all([
    prisma.class.count({ where: { teacherId: session.user.id } }),
    prisma.material.count({
      where: { class: { teacherId: session.user.id } },
    }),
    prisma.assignment.count({
      where: { class: { teacherId: session.user.id } },
    }),
  ]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Dashboard Guru"
        description="Ringkasan kelas yang Anda ampu."
      />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard label="Kelas Diampu" value={classes} icon={BookOpen} />
        <StatCard label="Materi" value={materials} icon={FileText} />
        <StatCard label="Tugas" value={assignments} icon={ClipboardList} />
      </div>
    </div>
  );
}
