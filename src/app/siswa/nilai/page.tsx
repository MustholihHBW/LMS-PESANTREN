import { GraduationCap } from "lucide-react";
import { PageHeader } from "@/components/dashboard/page-header";
import { EmptyState } from "@/components/dashboard/empty-state";

export const instant = false;

export default function SiswaNilaiPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Nilai"
        description="Rekap nilai tugas dan kuis Anda."
      />
      <EmptyState
        icon={GraduationCap}
        title="Belum ada nilai"
        description="Modul nilai akan tersedia pada CP-7."
      />
    </div>
  );
}
