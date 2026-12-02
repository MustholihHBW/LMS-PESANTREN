import { connection } from "next/server";
import { GraduationCap } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/access";
import { PageHeader } from "@/components/dashboard/page-header";
import { EmptyState } from "@/components/dashboard/empty-state";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export const instant = false;

export default async function SiswaNilaiPage() {
  await connection();
  const session = await requireRole("SISWA");

  const grades = await prisma.grade.findMany({
    where: { studentId: session.user.id },
    orderBy: { gradedAt: "desc" },
    include: {
      class: { select: { name: true } },
      assignment: { select: { title: true } },
      quizAttempt: { select: { quiz: { select: { title: true } } } },
    },
  });

  const average =
    grades.length > 0
      ? grades.reduce((total, item) => total + item.score, 0) / grades.length
      : 0;
  const highest = grades.length > 0 ? Math.max(...grades.map((g) => g.score)) : 0;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Nilai"
        description="Rekap nilai tugas dan kuis Anda."
      />

      {grades.length === 0 ? (
        <EmptyState
          icon={GraduationCap}
          title="Belum ada nilai"
          description="Nilai akan muncul setelah guru menilai tugas Anda."
        />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-3">
            <Card>
              <CardHeader>
                <CardTitle className="text-sm text-muted-foreground">
                  Rata-rata
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-semibold">{average.toFixed(2)}</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle className="text-sm text-muted-foreground">
                  Total Penilaian
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-semibold">{grades.length}</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle className="text-sm text-muted-foreground">
                  Nilai Tertinggi
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-semibold">{highest}</p>
              </CardContent>
            </Card>
          </div>

          <div className="rounded-lg border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Komponen</TableHead>
                  <TableHead>Kelas</TableHead>
                  <TableHead>Nilai</TableHead>
                  <TableHead>Catatan</TableHead>
                  <TableHead>Tanggal</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {grades.map((grade) => (
                  <TableRow key={grade.id}>
                    <TableCell>
                      <p className="font-medium">
                        {grade.assignment?.title ??
                          grade.quizAttempt?.quiz.title ??
                          "—"}
                      </p>
                      <Badge variant="outline">
                        {grade.assignment ? "Tugas" : "Kuis"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {grade.class.name}
                    </TableCell>
                    <TableCell className="font-semibold">
                      {grade.score}
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground">
                      {grade.feedback ?? "—"}
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground">
                      {grade.gradedAt.toLocaleDateString("id-ID")}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </>
      )}
    </div>
  );
}
