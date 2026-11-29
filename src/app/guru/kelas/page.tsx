import { BookOpen } from "lucide-react";
import { PageHeader } from "@/components/dashboard/page-header";
import { EmptyState } from "@/components/dashboard/empty-state";

export const instant = false;

export default function GuruKelasPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Kelas Diampu"
        description="Daftar kelas yang Anda ampu."
      />
      <EmptyState
        icon={BookOpen}
        title="Belum ada kelas"
        description="Modul kelas akan tersedia pada CP-4."
      />
    </div>
  );
}
