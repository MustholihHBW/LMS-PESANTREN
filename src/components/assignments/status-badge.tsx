import { Badge } from "@/components/ui/badge";
import type { SubmissionStatus } from "@prisma/client";

const LABEL: Record<SubmissionStatus, string> = {
  BELUM: "Belum dikumpulkan",
  TERKUMPUL: "Terkumpul",
  TERLAMBAT: "Terlambat",
};

const VARIANT: Record<
  SubmissionStatus,
  "default" | "secondary" | "destructive" | "outline"
> = {
  BELUM: "outline",
  TERKUMPUL: "secondary",
  TERLAMBAT: "destructive",
};

export function StatusBadge({ status }: { status: SubmissionStatus }) {
  return <Badge variant={VARIANT[status]}>{LABEL[status]}</Badge>;
}

export function isOverdue(dueDate: Date) {
  return Date.now() > dueDate.getTime();
}
