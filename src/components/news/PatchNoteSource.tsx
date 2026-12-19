import { ExternalLink } from "lucide-react";

export interface SafeSourceLink {
  href: string;
  label: string;
}

/**
 * Validate an external source URL for display on a patch-note detail page.
 * Rejects blank strings and non-HTTP(S) schemes so untrusted data never renders a dangerous href.
 */
export function parseSafeSourceUrl(source: string | undefined): SafeSourceLink | null {
  const trimmed = source?.trim();
  if (!trimmed) return null;
  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return null;
  }
  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") return null;
  const host = parsed.hostname.replace(/^www\./, "");
  const pathname = parsed.pathname.replace(/\/+$/, "");
  const label = pathname && pathname !== "/" ? `${host}${pathname}` : host;
  return { href: parsed.href, label };
}

interface PatchNoteSourceProps {
  source?: string;
}

/** Renders a short attribution line linking to the external source when the note has one (#85, #92). */
export function PatchNoteSource({ source }: PatchNoteSourceProps) {
  const link = parseSafeSourceUrl(source);
  if (!link) return null;
  return (
    <p className="mt-8 text-sm text-foreground/60 not-prose">
      Source:{" "}
      <a
        href={link.href}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1 text-primary hover:text-primary/80 underline underline-offset-4"
      >
        <span>{link.label}</span>
        <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      </a>
    </p>
  );
}
