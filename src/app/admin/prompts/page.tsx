import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth";
import { getFeaturedProductSafe } from "@/lib/data";
import { AdminShell } from "@/components/admin/AdminShell";
import { ImagePromptHelper } from "@/components/admin/ImagePromptHelper";

export const dynamic = "force-dynamic";

export default async function AdminPromptsPage() {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");

  const featuredProduct = await getFeaturedProductSafe();

  return (
    <AdminShell adminEmail={session.email} adminName={session.name}>
      <div className="space-y-6">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-zinc-400">
            Studio Photography
          </p>
          <h1 className="mt-1 text-2xl font-medium tracking-[-0.025em] text-zinc-950">
            Product Image Generation Prompts
          </h1>
          <p className="mt-1 text-xs text-zinc-500">
            Copy any prompt below, attach your raw product photo in an AI image
            tool, and upload the clean studio result in Products or Homepage.
          </p>
        </div>

        <ImagePromptHelper
          productName={
            featuredProduct?.name ??
            "D PRIME Automatic Wireless Water Dispenser Pump"
          }
          defaultOpen
        />
      </div>
    </AdminShell>
  );
}
