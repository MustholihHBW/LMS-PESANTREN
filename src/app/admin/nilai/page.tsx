import { connection } from "next/server";
import { GraduationCap } from "lucide-react";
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

export const instant = false;

export default async function AdminNilaiPage() {
  await connection();
  await requireRole("ADMIN");

  const classes = await prisma.class.findMany({
    orderBy: { name: "asc" },
    include: {
      teacher: { select: { name: true } },
      enrollments: { select: { studentId: true } },
      grades: {
        orderBy: { gradedAt: "desc" },
        include: {
          student: { select: { name: true } },
          assignment: { select: { title: true } },
          quizAttempt: { select: { quiz: { select: { title: true } } } },
        },
      },
    },
  });

  const filled = classes.filter((kelas) => kelas.grades.length > 0);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Rekap Nilai"
        description="Rekapitulasi nilai seluruh kelas."
      />

      {filled.length === 0 ? (
        <EmptyState
          icon={GraduationCap}
          title="Belum ada nilai"
          description="Rekap akan muncul setelah guru menilai tugas siswa."
        />
      ) : (
        <div className="space-y-6">
          {filled.map((kelas) => {
            const average =
              kelas.grades.reduce((total, item) => total + item.score, 0) /
              kelas.grades.length;

            return (
              <div key={kelas.id} className="space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-sm font-semibold">{kelas.name}</h2>
                  <Badge variant="secondary">Guru: {kelas.teacher.name}</Badge>
                  <Badge variant="outline">
                    {kelas.enrollments.length} siswa
                  </Badge>
                  <Badge variant="outline">{kelas.grades.length} nilai</Badge>
                  <Badge variant="outline">
                    Rata-rata {average.toFixed(2)}
                  </Badge>
                </div>

                <div className="rounded-lg border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Siswa</TableHead>
                        <TableHead>Komponen</TableHead>
                        <TableHead>Nilai</TableHead>
                        <TableHead>Tanggal</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {kelas.grades.map((grade) => (
                        <TableRow key={grade.id}>
                          <TableCell className="font-medium">
                            {grade.student.name}
                          </TableCell>
                          <TableCell className="text-muted-foreground">
                            {grade.assignment?.title ??
                              grade.quizAttempt?.quiz.title ??
                              "—"}
                          </TableCell>
                          <TableCell className="font-semibold">
                            {grade.score}
                          </TableCell>
                          <TableCell className="text-xs text-muted-foreground">
                            {grade.gradedAt.toLocaleDateString("id-ID")}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
