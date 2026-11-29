import { BookOpen } from "lucide-react";
import { PageHeader } from "@/components/dashboard/page-header";
import { EmptyState } from "@/components/dashboard/empty-state";

export const instant = false;

export default function SiswaKelasPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Kelas Saya"
        description="Kelas yang Anda ikuti beserta materinya."
      />
      <EmptyState
        icon={BookOpen}
        title="Belum ada kelas"
        description="Modul kelas akan tersedia pada CP-4."
      />
    </div>
  );
}
