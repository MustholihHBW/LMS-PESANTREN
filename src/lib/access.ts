import { redirect } from "next/navigation";
import type { Role } from "@prisma/client";
import { auth } from "@/lib/auth";

export const ROLE_HOME: Record<Role, string> = {
  ADMIN: "/admin",
  GURU: "/guru",
  SISWA: "/siswa",
};

export async function getSession() {
  return auth();
}

export async function requireUser() {
  const session = await auth();
  if (!session?.user) {
    redirect("/login");
  }
  return session;
}

export async function requireRole(...roles: Role[]) {
  const session = await requireUser();
  if (!roles.includes(session.user.role)) {
    redirect(ROLE_HOME[session.user.role]);
  }
  return session;
}
