import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth";
import { getSiteSettingsSafe } from "@/lib/data";
import { AdminShell } from "@/components/admin/AdminShell";
import { SettingsEditorClient } from "@/components/admin/SettingsEditorClient";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");

  const settings = await getSiteSettingsSafe();

  return (
    <AdminShell adminEmail={session.email} adminName={session.name}>
      <SettingsEditorClient initialSettings={settings} />
    </AdminShell>
  );
}
