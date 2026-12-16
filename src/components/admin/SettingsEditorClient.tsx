"use client";

import { useState } from "react";
import { CheckCircle2 } from "lucide-react";
import type { SiteSettings } from "@/db/schema";
import { ImageUploaderField } from "./ImageUploaderField";

interface SettingsEditorClientProps {
  initialSettings: SiteSettings;
}

export function SettingsEditorClient({
  initialSettings,
}: SettingsEditorClientProps) {
  const [brandName, setBrandName] = useState(initialSettings.brandName);
  const [logo, setLogo] = useState(initialSettings.logo);
  const [aboutIntro, setAboutIntro] = useState(initialSettings.aboutIntro);
  const [mission, setMission] = useState(initialSettings.mission);
  const [vision, setVision] = useState(initialSettings.vision);
  const [philosophy, setPhilosophy] = useState(initialSettings.philosophy);
  const [contactEmail, setContactEmail] = useState(initialSettings.contactEmail);
  const [contactPhone, setContactPhone] = useState(initialSettings.contactPhone);
  const [contactAddress, setContactAddress] = useState(
    initialSettings.contactAddress
  );
  const [instagram, setInstagram] = useState(
    initialSettings.socialLinks?.instagram ?? ""
  );
  const [youtube, setYoutube] = useState(
    initialSettings.socialLinks?.youtube ?? ""
  );
  const [facebook, setFacebook] = useState(
    initialSettings.socialLinks?.facebook ?? ""
  );
  const [x, setX] = useState(initialSettings.socialLinks?.x ?? "");
  const [linkedin, setLinkedin] = useState(
    initialSettings.socialLinks?.linkedin ?? ""
  );
  const [footerText, setFooterText] = useState(initialSettings.footerText);

  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<{ type: "ok" | "err"; text: string } | null>(
    null
  );

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setStatus(null);

    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          brandName,
          logo,
          aboutIntro,
          mission,
          vision,
          philosophy,
          contactEmail,
          contactPhone,
          contactAddress,
          socialLinks: { instagram, youtube, facebook, x, linkedin },
          footerText,
        }),
      });

      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setStatus({
          type: "err",
          text: data.error ?? "Failed to update settings.",
        });
        return;
      }

      setStatus({
        type: "ok",
        text: "Brand settings saved and live across the storefront.",
      });
    } catch {
      setStatus({ type: "err", text: "Network error while saving." });
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-zinc-400">
            Identity &amp; Footer
          </p>
          <h1 className="mt-1 text-2xl font-medium tracking-[-0.025em] text-zinc-950">
            Brand Settings
          </h1>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="rounded-full bg-zinc-950 px-6 py-3 text-xs font-medium uppercase tracking-[0.12em] text-white hover:bg-zinc-800 disabled:opacity-50"
        >
          {saving ? "Saving..." : "Save Brand Settings"}
        </button>
      </div>

      {status && (
        <div
          role="status"
          className={`flex items-center gap-2 rounded-2xl px-5 py-3.5 text-xs font-medium ${
            status.type === "ok"
              ? "border border-emerald-200 bg-emerald-50 text-emerald-900"
              : "border border-red-200 bg-red-50 text-red-900"
          }`}
        >
          {status.type === "ok" && <CheckCircle2 className="h-4 w-4 shrink-0" />}
          <span>{status.text}</span>
        </div>
      )}

      <div className="space-y-5 rounded-2xl border border-zinc-200/80 bg-white p-6">
        <h2 className="text-sm font-semibold text-zinc-950">
          Logo &amp; Brand Identity
        </h2>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-zinc-700">
              Brand Name
            </label>
            <input
              type="text"
              required
              value={brandName}
              onChange={(e) => setBrandName(e.target.value)}
              className="w-full rounded-xl border border-zinc-200 px-3.5 py-2.5 text-sm"
            />
          </div>

          <ImageUploaderField
            label="Custom Logo"
            value={logo}
            onChange={setLogo}
            hint="Upload a PNG/JPG/WebP logo to replace the default mark across navbar & footer."
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-zinc-700">
            Brand Introduction (Homepage Statement &amp; About)
          </label>
          <textarea
            rows={2}
            required
            value={aboutIntro}
            onChange={(e) => setAboutIntro(e.target.value)}
            className="w-full rounded-xl border border-zinc-200 px-3.5 py-2.5 text-sm"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-zinc-700">
              Mission
            </label>
            <textarea
              rows={3}
              required
              value={mission}
              onChange={(e) => setMission(e.target.value)}
              className="w-full rounded-xl border border-zinc-200 px-3.5 py-2.5 text-xs"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-zinc-700">
              Vision
            </label>
            <textarea
              rows={3}
              required
              value={vision}
              onChange={(e) => setVision(e.target.value)}
              className="w-full rounded-xl border border-zinc-200 px-3.5 py-2.5 text-xs"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-zinc-700">
              Brand Philosophy
            </label>
            <textarea
              rows={3}
              required
              value={philosophy}
              onChange={(e) => setPhilosophy(e.target.value)}
              className="w-full rounded-xl border border-zinc-200 px-3.5 py-2.5 text-xs"
            />
          </div>
        </div>
      </div>

      <div className="space-y-5 rounded-2xl border border-zinc-200/80 bg-white p-6">
        <h2 className="text-sm font-semibold text-zinc-950">
          Contact Details, Social Links &amp; Footer
        </h2>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-zinc-700">
              Contact Email
            </label>
            <input
              type="email"
              required
              value={contactEmail}
              onChange={(e) => setContactEmail(e.target.value)}
              className="w-full rounded-xl border border-zinc-200 px-3.5 py-2.5 text-xs"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-zinc-700">
              Contact Phone
            </label>
            <input
              type="text"
              value={contactPhone}
              onChange={(e) => setContactPhone(e.target.value)}
              className="w-full rounded-xl border border-zinc-200 px-3.5 py-2.5 text-xs"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-zinc-700">
              Address / Location
            </label>
            <input
              type="text"
              value={contactAddress}
              onChange={(e) => setContactAddress(e.target.value)}
              className="w-full rounded-xl border border-zinc-200 px-3.5 py-2.5 text-xs"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {[
            { label: "Instagram URL", val: instagram, set: setInstagram },
            { label: "YouTube URL", val: youtube, set: setYoutube },
            { label: "Facebook URL", val: facebook, set: setFacebook },
            { label: "X / Twitter URL", val: x, set: setX },
            { label: "LinkedIn URL", val: linkedin, set: setLinkedin },
          ].map((item) => (
            <div key={item.label}>
              <label className="mb-1 block text-xs font-medium text-zinc-700">
                {item.label}
              </label>
              <input
                type="url"
                value={item.val}
                onChange={(e) => item.set(e.target.value)}
                placeholder="https://..."
                className="w-full rounded-xl border border-zinc-200 px-3 py-2 text-xs"
              />
            </div>
          ))}
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-zinc-700">
            Footer Copyright Text
          </label>
          <input
            type="text"
            required
            value={footerText}
            onChange={(e) => setFooterText(e.target.value)}
            className="w-full rounded-xl border border-zinc-200 px-3.5 py-2.5 text-xs"
          />
        </div>
      </div>
    </form>
  );
}
