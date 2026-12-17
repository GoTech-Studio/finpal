import { ThemeReset } from "@/components/theme-reset";
import { AuthShell } from "@/components/auth-shell";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <ThemeReset />
      <AuthShell>{children}</AuthShell>
    </>
  );
}
