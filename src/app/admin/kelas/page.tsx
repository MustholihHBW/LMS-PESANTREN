import { BookOpen } from "lucide-react";
import { PageHeader } from "@/components/dashboard/page-header";
import { EmptyState } from "@/components/dashboard/empty-state";

export const instant = false;

export default function AdminKelasPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Manajemen Kelas"
        description="Kelola kelas dan penugasan guru."
      />
      <EmptyState
        icon={BookOpen}
        title="Belum ada kelas"
        description="Modul pengelolaan kelas akan tersedia pada CP-4."
      />
    </div>
  );
}
