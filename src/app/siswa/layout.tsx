import type { ReactNode } from "react";
import { requireRole } from "@/lib/access";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";

export default async function SiswaLayout({
  children,
}: {
  children: ReactNode;
}) {
  const session = await requireRole("SISWA");

  return (
    <DashboardShell
      role="SISWA"
      user={{ name: session.user.name ?? "", email: session.user.email ?? "" }}
    >
      {children}
    </DashboardShell>
  );
}
