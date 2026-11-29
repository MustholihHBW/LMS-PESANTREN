import { ClipboardList } from "lucide-react";
import { PageHeader } from "@/components/dashboard/page-header";
import { EmptyState } from "@/components/dashboard/empty-state";

export const instant = false;

export default function SiswaTugasPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Tugas"
        description="Daftar tugas dan pengumpulannya."
      />
      <EmptyState
        icon={ClipboardList}
        title="Belum ada tugas"
        description="Modul tugas akan tersedia pada CP-6."
      />
    </div>
  );
}
