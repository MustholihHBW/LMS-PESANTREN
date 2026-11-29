import type { ReactNode } from "react";
import type { Role } from "@prisma/client";
import { NAV_ITEMS } from "@/lib/nav";
import { Sidebar } from "./sidebar";
import { MobileNav } from "./mobile-nav";
import { UserMenu } from "./user-menu";

const ROLE_LABEL: Record<Role, string> = {
  ADMIN: "Administrator",
  GURU: "Guru",
  SISWA: "Siswa",
};

type DashboardShellProps = {
  role: Role;
  user: { name: string; email: string };
  children: ReactNode;
};

export function DashboardShell({ role, user, children }: DashboardShellProps) {
  const items = NAV_ITEMS[role];

  return (
    <div className="flex min-h-screen">
      <Sidebar items={items} roleLabel={ROLE_LABEL[role]} />
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-16 items-center justify-between gap-2 border-b bg-card px-4">
          <div className="flex items-center gap-2">
            <MobileNav items={items} roleLabel={ROLE_LABEL[role]} />
            <span className="text-sm font-medium md:hidden">
              LMS Nuurussaadah
            </span>
          </div>
          <UserMenu name={user.name} email={user.email} role={ROLE_LABEL[role]} />
        </header>
        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
