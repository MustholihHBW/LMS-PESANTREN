import type { Role } from "@prisma/client";

export const ROLE_HOME: Record<Role, string> = {
  ADMIN: "/admin",
  GURU: "/guru",
  SISWA: "/siswa",
};

export const PROTECTED_PREFIXES: { prefix: string; role: Role }[] = [
  { prefix: "/admin", role: "ADMIN" },
  { prefix: "/guru", role: "GURU" },
  { prefix: "/siswa", role: "SISWA" },
];
