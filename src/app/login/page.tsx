import { redirect } from "next/navigation";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { auth } from "@/lib/auth";
import { ROLE_HOME } from "@/lib/access";
import { LoginForm } from "./login-form";

export const instant = false;

export default async function LoginPage() {
  const session = await auth();
  if (session?.user) {
    redirect(ROLE_HOME[session.user.role]);
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-muted/40 p-4">
      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle>Masuk LMS</CardTitle>
          <CardDescription>
            Gunakan akun yang diberikan pengelola pesantren.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <LoginForm />
        </CardContent>
      </Card>
    </main>
  );
}
