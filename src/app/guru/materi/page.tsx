import Link from "next/link";
import { connection } from "next/server";
import { FileText } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/access";
import { PageHeader } from "@/components/dashboard/page-header";
import { EmptyState } from "@/components/dashboard/empty-state";
import { Badge } from "@/components/ui/badge";
import { CreateMaterialDialog } from "@/components/materials/create-material-dialog";
import { MaterialList } from "@/components/materials/material-list";
import { DeleteMaterialButton } from "@/components/materials/delete-material-button";

export const instant = false;

export default async function GuruMateriPage() {
  await connection();
  const session = await requireRole("GURU");

  const classes = await prisma.class.findMany({
    where: { teacherId: session.user.id },
    orderBy: { name: "asc" },
    select: { id: true, name: true },
  });

  const materials = await prisma.material.findMany({
    where: { class: { teacherId: session.user.id } },
    orderBy: { createdAt: "desc" },
    include: { class: { select: { name: true } } },
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Materi"
        description="Kelola materi pembelajaran kelas yang Anda ampu."
        actions={
          classes.length > 0 ? <CreateMaterialDialog classes={classes} /> : null
        }
      />

      {classes.length === 0 ? (
        <EmptyState
          icon={FileText}
          title="Belum ada kelas"
          description="Anda belum mengampu kelas. Materi hanya bisa ditambahkan setelah ada kelas."
        />
      ) : materials.length === 0 ? (
        <EmptyState
          icon={FileText}
          title="Belum ada materi"
          description="Tambahkan materi pertama untuk kelas Anda."
        />
      ) : (
        <div className="space-y-3">
          {materials.map((material) => (
            <div key={material.id} className="space-y-1">
              <Badge variant="outline">{material.class.name}</Badge>
              <MaterialList
                materials={[material]}
                renderActions={(item) => (
                  <DeleteMaterialButton id={item.id} title={item.title} />
                )}
              />
            </div>
          ))}
        </div>
      )}

      {classes.length > 0 && materials.length > 0 ? (
        <p className="text-xs text-muted-foreground">
          Tips: materi juga dapat ditambahkan langsung dari{" "}
          <Link href="/guru/kelas" className="text-primary hover:underline">
            detail kelas
          </Link>
          .
        </p>
      ) : null}
    </div>
  );
}
