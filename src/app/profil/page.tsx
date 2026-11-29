import { requireUser } from "@/lib/access";
import { logoutAction } from "@/app/actions/auth";
import { PageHeader } from "@/components/dashboard/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";

export const instant = false;

export default async function ProfilPage() {
  const session = await requireUser();

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <PageHeader
        title="Profil"
        description="Informasi akun yang sedang digunakan."
      />
      <Card>
        <CardHeader>
          <CardTitle>Detail Akun</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Nama</span>
            <span className="text-sm font-medium">{session.user.name}</span>
          </div>
          <Separator />
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Email</span>
            <span className="text-sm font-medium">{session.user.email}</span>
          </div>
          <Separator />
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Role</span>
            <Badge variant="secondary">{session.user.role}</Badge>
          </div>
          <Separator />
          <form action={logoutAction}>
            <Button variant="outline" type="submit">
              Keluar
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
