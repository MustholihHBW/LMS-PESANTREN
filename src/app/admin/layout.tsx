import type { ReactNode } from "react";
import { requireRole } from "@/lib/access";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";

export default async function AdminLayout({
  children,
}: {
  children: ReactNode;
}) {
  const session = await requireRole("ADMIN");

  return (
    <DashboardShell
      role="ADMIN"
      user={{ name: session.user.name ?? "", email: session.user.email ?? "" }}
    >
      {children}
    </DashboardShell>
  );
}
