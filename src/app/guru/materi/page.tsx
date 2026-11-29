import { FileText } from "lucide-react";
import { PageHeader } from "@/components/dashboard/page-header";
import { EmptyState } from "@/components/dashboard/empty-state";

export const instant = false;

export default function GuruMateriPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Materi"
        description="Kelola materi pembelajaran per kelas."
      />
      <EmptyState
        icon={FileText}
        title="Belum ada materi"
        description="Modul materi akan tersedia pada CP-5."
      />
    </div>
  );
}
