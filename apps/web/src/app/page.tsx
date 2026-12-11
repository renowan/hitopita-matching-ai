import { AppShell } from "@/components/app-shell";
import { AuthGate } from "@/components/auth-gate";
import { Providers } from "@/components/providers";

export default function Home() {
  return (
    <Providers>
      <AuthGate>
        <AppShell />
      </AuthGate>
    </Providers>
  );
}
