import { Users } from "lucide-react";
import { PageHeader } from "@/components/dashboard/page-header";
import { EmptyState } from "@/components/dashboard/empty-state";

export const instant = false;

export default function AdminPenggunaPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Manajemen Pengguna"
        description="Kelola akun admin, guru, dan siswa."
      />
      <EmptyState
        icon={Users}
        title="Belum ada data pengguna"
        description="Modul pengelolaan pengguna akan tersedia setelah CP-2 dilanjutkan ke CRUD."
      />
    </div>
  );
}
