import { GraduationCap } from "lucide-react";
import { PageHeader } from "@/components/dashboard/page-header";
import { EmptyState } from "@/components/dashboard/empty-state";

export const instant = false;

export default function GuruKuisPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Kuis / UTS"
        description="Kelola kuis pilihan ganda dan hasilnya."
      />
      <EmptyState
        icon={GraduationCap}
        title="Belum ada kuis"
        description="Modul kuis akan tersedia pada CP-8."
      />
    </div>
  );
}
