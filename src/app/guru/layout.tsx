import type { ReactNode } from "react";
import { requireRole } from "@/lib/access";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";

export default async function GuruLayout({
  children,
}: {
  children: ReactNode;
}) {
  const session = await requireRole("GURU");

  return (
    <DashboardShell
      role="GURU"
      user={{ name: session.user.name ?? "", email: session.user.email ?? "" }}
    >
      {children}
    </DashboardShell>
  );
}
