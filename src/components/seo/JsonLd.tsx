interface JsonLdProps {
  data: Record<string, unknown>;
}

/**
 * Renders an XSS-safe JSON-LD structured data script tag.
 */
export function JsonLd({ data }: JsonLdProps) {
  const serialized = JSON.stringify(data).replace(/</g, "\\u003c");
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: serialized }}
    />
  );
}
