import { redirect } from "next/navigation";
import { desc } from "drizzle-orm";
import { db } from "@/db";
import { contactMessages, type ContactMessage } from "@/db/schema";
import { getAdminSession } from "@/lib/auth";
import { AdminShell } from "@/components/admin/AdminShell";

export const dynamic = "force-dynamic";

export default async function AdminMessagesPage() {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");

  let messages: ContactMessage[] = [];
  try {
    messages = await db
      .select()
      .from(contactMessages)
      .orderBy(desc(contactMessages.createdAt));
  } catch {
    messages = [];
  }

  return (
    <AdminShell adminEmail={session.email} adminName={session.name}>
      <div className="space-y-6">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-zinc-400">
            Inbox
          </p>
          <h1 className="mt-1 text-2xl font-medium tracking-[-0.025em] text-zinc-950">
            Customer Messages ({messages.length})
          </h1>
        </div>

        {messages.length === 0 ? (
          <div className="rounded-2xl border border-zinc-200/80 bg-white p-10 text-center text-xs text-zinc-500">
            No contact inquiries received yet.
          </div>
        ) : (
          <div className="space-y-4">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className="rounded-2xl border border-zinc-200/80 bg-white p-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-100 pb-3">
                  <div>
                    <p className="text-sm font-semibold text-zinc-950">
                      {msg.subject}
                    </p>
                    <p className="text-xs text-zinc-500">
                      {msg.name} ·{" "}
                      <a
                        href={`mailto:${msg.email}`}
                        className="underline hover:text-zinc-950"
                      >
                        {msg.email}
                      </a>
                    </p>
                  </div>
                  <time className="font-mono text-[11px] text-zinc-400">
                    {new Date(msg.createdAt).toLocaleString("en-IN")}
                  </time>
                </div>
                <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-zinc-700">
                  {msg.message}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </AdminShell>
  );
}
