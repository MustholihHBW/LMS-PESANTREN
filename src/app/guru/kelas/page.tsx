import Link from "next/link";
import { connection } from "next/server";
import { BookOpen } from "lucide-react";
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

export default async function GuruKelasPage() {
  await connection();
  const session = await requireRole("GURU");

  const classes = await prisma.class.findMany({
    where: { teacherId: session.user.id },
    orderBy: { createdAt: "desc" },
    include: { _count: { select: { enrollments: true } } },
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Kelas Diampu"
        description="Daftar kelas yang Anda ampu."
      />

      {classes.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="Belum ada kelas"
          description="Admin belum menugaskan Anda ke kelas mana pun."
        />
      ) : (
        <div className="rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nama Kelas</TableHead>
                <TableHead>Siswa</TableHead>
                <TableHead className="text-right">Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {classes.map((kelas) => (
                <TableRow key={kelas.id}>
                  <TableCell>
                    <Link
                      href={`/guru/kelas/${kelas.id}`}
                      className="font-medium hover:underline"
                    >
                      {kelas.name}
                    </Link>
                    {kelas.description ? (
                      <p className="text-xs text-muted-foreground">
                        {kelas.description}
                      </p>
                    ) : null}
                  </TableCell>
                  <TableCell>
                    <Badge variant="secondary">
                      {kelas._count.enrollments} siswa
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <Link
                      href={`/guru/kelas/${kelas.id}`}
                      className="text-sm text-primary hover:underline"
                    >
                      Kelola
                    </Link>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}
