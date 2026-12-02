import { AppChrome } from "@/components/shell/app-chrome";
import { requireSession } from "@/lib/session";

export const dynamic = "force-dynamic";

export default async function MainLayout({ children }: LayoutProps<"/">) {
  const session = await requireSession();
  return <AppChrome role={session.role}>{children}</AppChrome>;
}
