import { requireRole } from "@/lib/access";
import { logoutAction } from "@/app/actions/auth";
import { Button } from "@/components/ui/button";

export const instant = false;

export default async function SiswaPage() {
  const session = await requireRole("SISWA");

  return (
    <main className="mx-auto max-w-3xl space-y-6 p-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Dashboard Siswa</h1>
          <p className="text-muted-foreground">
            Selamat datang, {session.user.name}
          </p>
        </div>
        <form action={logoutAction}>
          <Button variant="outline" type="submit">
            Keluar
          </Button>
        </form>
      </div>
    </main>
  );
}
