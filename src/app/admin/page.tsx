import { connection } from "next/server";
import { BookOpen, GraduationCap, Users } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { PageHeader } from "@/components/dashboard/page-header";
import { StatCard } from "@/components/dashboard/stat-card";

export const instant = false;

export default async function AdminPage() {
  await connection();

  const [users, classes, quizzes] = await Promise.all([
    prisma.user.count(),
    prisma.class.count(),
    prisma.quiz.count(),
  ]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Dashboard Admin"
        description="Ringkasan data LMS pesantren."
      />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard label="Total Pengguna" value={users} icon={Users} />
        <StatCard label="Total Kelas" value={classes} icon={BookOpen} />
        <StatCard label="Total Kuis" value={quizzes} icon={GraduationCap} />
      </div>
    </div>
  );
}
