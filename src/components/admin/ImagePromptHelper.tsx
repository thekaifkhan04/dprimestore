"use client";

import { useMemo, useState } from "react";
import { Check, ChevronDown, Copy, Sparkles } from "lucide-react";

interface ImagePromptHelperProps {
  productName?: string;
  collapsible?: boolean;
  defaultOpen?: boolean;
}

export function ImagePromptHelper({
  productName = "D PRIME Automatic Wireless Water Dispenser Pump",
  collapsible = false,
  defaultOpen = true,
}: ImagePromptHelperProps) {
  const [open, setOpen] = useState(defaultOpen);
  const [customName, setCustomName] = useState("");
  const [visualNotes, setVisualNotes] = useState(
    "matte white cylindrical upper body, vertical matte black side accent strip, black base collar, brushed 304 stainless steel spout, top glowing blue LED touch power ring, crisp black DPrime logo"
  );
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const effectiveName = (customName.trim() || productName).trim();

  const prompts = useMemo(
    () => [
      {
        id: "hero-white",
        title: "1. Hero Pure-White Studio Cutout (3:4)",
        usage: "Best for the Hero centerpiece & primary product slot",
        prompt: `Generate an ultra-clean, high-resolution commercial studio product photograph of the ${effectiveName} matching the exact physical product design in the attached reference image (${visualNotes}).

CRITICAL BACKGROUND & COMPOSITION REQUIREMENTS (Bang & Olufsen / Dieter Rams hero photography):
- Background MUST be 100% pure, uniform, flat solid white (#FFFFFF) from edge to edge with NO grey gradient, NO horizon line, and NO studio vignette.
- Vertical 3:4 portrait framing: center the product upright in the middle of the frame with generous clean negative space around it.
- Crisp studio lighting, sharp metallic and matte textures, ZERO text overlays, ZERO icons, ZERO promotional badges.`,
      },
      {
        id: "exploded",
        title: "2. Exploded Hardware Architecture (16:9)",
        usage: "Best for Precision Engineering / internal anatomy sections",
        prompt: `Generate an ultra-clean, minimalist industrial-design exploded-view studio photograph of the ${effectiveName} based on the attached reference (${visualNotes}).

CRITICAL COMPOSITION & BACKGROUND REQUIREMENTS:
- Background MUST be 100% pure, uniform, flat solid white (#FFFFFF) from edge to edge.
- Horizontal 16:9 studio arrangement showing the disassembled precision components floating in a balanced horizontal/axial exploded layout.
- Crisp neutral studio lighting, realistic metallic/ABS reflections, subtle drop alignment.
- ZERO text, ZERO labels, ZERO dashed lines, ZERO arrows, ZERO icons.`,
      },
      {
        id: "macro-card",
        title: "3. Macro Detail Highlight Shot (4:3)",
        usage: "Best for Featured Card #1 (Product Highlights) & zoom gallery",
        prompt: `Generate a sleek, minimalist luxury macro studio photograph for a product highlight feature based on the ${effectiveName} in the attached reference (${visualNotes}).

Composition:
- Dramatic three-quarter close-up angle focusing on the primary control interface, brushed metal hardware, and tactile matte surface finish.
- Soft neutral studio grey-white backdrop (#EFEFF1), subtle architectural shadows.
- NO text, NO logos overlaid, NO badges, NO infographic callouts. Horizontal 4:3 framing.`,
      },
      {
        id: "lifestyle",
        title: "4. Architectural Interior Lifestyle Banner (16:9)",
        usage: "Best for the full-bleed Living Space showcase & Card #2",
        prompt: `Generate a wide 16:9 luxury architectural interior lifestyle photograph featuring the ${effectiveName} from the attached reference (${visualNotes}).

Composition:
- Place the product naturally on a warm travertine / walnut kitchen counter or minimalist interior table in the center-right of the frame.
- Warm architectural interior with natural afternoon sunlight, soft plaster wall, and clean negative space on the upper-left side of the frame (for white editorial typography).
- Architectural Digest / Bang & Olufsen photography style. ZERO overlaid text or graphics.`,
      },
      {
        id: "flatlay",
        title: "5. Monochrome Accessories Flat-Lay (4:3)",
        usage: "Best for box contents / Featured Card #3 (Latest Updates)",
        prompt: `Generate a clean, minimalist monochrome industrial-design studio composition featuring the ${effectiveName} from the attached reference (${visualNotes}).

Composition:
- On a smooth light architectural stone surface (#EAECEF), display the main product beside its detached accessories and neatly coiled USB Type-C cable arranged with geometric precision.
- Clean studio lighting, crisp soft shadows, Apple / Dieter Rams hardware photography aesthetic.
- NO promotional text overlays, NO price tags, NO badges. Horizontal 4:3 framing.`,
      },
    ],
    [effectiveName, visualNotes]
  );

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => {
        setCopiedId((current) => (current === id ? null : current));
      }, 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div className="rounded-2xl border border-zinc-200/80 bg-white">
      <div className="flex items-center justify-between gap-4 px-6 py-4">
        <div className="flex items-center gap-3">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-zinc-950 text-white">
            <Sparkles className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <h2 className="text-sm font-semibold text-zinc-950">
              AI Image Generation Prompts
            </h2>
            <p className="text-xs text-zinc-500">
              Copy-paste any prompt with your product photo into an image
              generator, then upload the result below.
            </p>
          </div>
        </div>

        {collapsible && (
          <button
            type="button"
            onClick={() => setOpen((prev) => !prev)}
            aria-expanded={open}
            className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200 px-3.5 py-1.5 text-xs font-medium text-zinc-700 hover:border-zinc-950 hover:text-zinc-950"
          >
            <span>{open ? "Hide Prompts" : "Show Prompts"}</span>
            <ChevronDown
              className={`h-3.5 w-3.5 transition-transform ${
                open ? "rotate-180" : ""
              }`}
            />
          </button>
        )}
      </div>

      {open && (
        <div className="space-y-5 border-t border-zinc-100 p-6">
          {/* Customizer Inputs */}
          <div className="grid grid-cols-1 gap-4 rounded-xl border border-zinc-200/80 bg-[#FAFAFB] p-4 md:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-700">
                Product Name in Prompt
              </label>
              <input
                type="text"
                value={customName}
                onChange={(e) => setCustomName(e.target.value)}
                placeholder={productName}
                className="w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2 text-xs text-zinc-950 focus:border-zinc-950 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-700">
                Physical Colors, Materials &amp; Logo Details
              </label>
              <input
                type="text"
                value={visualNotes}
                onChange={(e) => setVisualNotes(e.target.value)}
                className="w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2 text-xs text-zinc-950 focus:border-zinc-950 focus:outline-none"
              />
            </div>
          </div>

          {/* Prompt Cards */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {prompts.map((item) => {
              const isCopied = copiedId === item.id;
              return (
                <div
                  key={item.id}
                  className="flex flex-col justify-between rounded-xl border border-zinc-200/80 bg-[#FAFAFB] p-4"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="text-xs font-semibold text-zinc-950">
                          {item.title}
                        </h3>
                        <p className="mt-0.5 text-[11px] text-zinc-500">
                          {item.usage}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleCopy(item.id, item.prompt)}
                        className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-medium transition-colors ${
                          isCopied
                            ? "bg-emerald-600 text-white"
                            : "bg-zinc-950 text-white hover:bg-zinc-800"
                        }`}
                      >
                        {isCopied ? (
                          <>
                            <Check className="h-3 w-3" aria-hidden="true" />
                            <span>Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3 w-3" aria-hidden="true" />
                            <span>Copy Prompt</span>
                          </>
                        )}
                      </button>
                    </div>

                    <pre className="mt-3 max-h-44 overflow-y-auto whitespace-pre-wrap rounded-lg border border-zinc-200/80 bg-white p-3 font-mono text-[11px] leading-relaxed text-zinc-700">
                      {item.prompt}
                    </pre>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
