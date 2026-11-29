import { GraduationCap } from "lucide-react";
import { PageHeader } from "@/components/dashboard/page-header";
import { EmptyState } from "@/components/dashboard/empty-state";

export const instant = false;

export default function AdminNilaiPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Rekap Nilai"
        description="Rekapitulasi nilai seluruh kelas."
      />
      <EmptyState
        icon={GraduationCap}
        title="Belum ada nilai"
        description="Rekap nilai akan tersedia setelah modul tugas dan kuis berjalan (CP-7)."
      />
    </div>
  );
}
