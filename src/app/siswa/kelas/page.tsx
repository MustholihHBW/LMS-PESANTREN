import Link from "next/link";
import { connection } from "next/server";
import { BookOpen } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/access";
import { PageHeader } from "@/components/dashboard/page-header";
import { EmptyState } from "@/components/dashboard/empty-state";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export const instant = false;

export default async function SiswaKelasPage() {
  await connection();
  const session = await requireRole("SISWA");

  const enrollments = await prisma.enrollment.findMany({
    where: { studentId: session.user.id },
    orderBy: { enrolledAt: "desc" },
    include: {
      class: {
        include: {
          teacher: { select: { name: true } },
          _count: { select: { materials: true, assignments: true } },
        },
      },
    },
  });

  return (
    <div className="space-y-6">
      <PageHeader title="Kelas Saya" description="Kelas yang Anda ikuti." />

      {enrollments.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="Belum terdaftar di kelas"
          description="Anda belum didaftarkan ke kelas mana pun. Hubungi guru atau admin."
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {enrollments.map((enrollment) => (
            <Link
              key={enrollment.id}
              href={`/siswa/kelas/${enrollment.classId}`}
            >
              <Card className="h-full transition-colors hover:border-primary/50">
                <CardHeader>
                  <CardTitle className="text-base">
                    {enrollment.class.name}
                  </CardTitle>
                  <CardDescription>
                    {enrollment.class.description ?? "Tanpa deskripsi"}
                  </CardDescription>
                </CardHeader>
                <CardContent className="flex flex-wrap items-center gap-2">
                  <Badge variant="secondary">
                    {enrollment.class.teacher.name}
                  </Badge>
                  <Badge variant="outline">
                    {enrollment.class._count.materials} materi
                  </Badge>
                  <Badge variant="outline">
                    {enrollment.class._count.assignments} tugas
                  </Badge>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
