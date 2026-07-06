// Shared helpers for emitting Mermaid safely and deterministically.

// A Mermaid-safe identifier fragment: only [A-Za-z0-9_], never empty.
export function slug(s) {
  return String(s).replace(/[^a-zA-Z0-9]+/g, '_').replace(/^_+|_+$/g, '') || 'x';
}

// A namespaced node id, e.g. nodeId('evt', 'cataloging', 'acquired')
// -> "evt_cataloging_acquired". Namespacing by bounded context keeps ids
// unique across BCs in larger models.
export function nodeId(kind, ...parts) {
  return [kind, ...parts.map(slug)].join('_');
}

// Make arbitrary text safe inside a double-quoted Mermaid label: collapse
// whitespace, drop quotes/backticks that would break the string, and strip
// the angle brackets Mermaid interprets as HTML.
export function esc(text) {
  if (text == null) return '';
  return String(text)
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/["`]/g, "'")
    .replace(/[<>]/g, '')
    .replace(/&/g, 'and');
}

// Escaped and length-capped, for node bodies that carry prose descriptions.
export function truncate(text, n = 80) {
  const t = esc(text);
  if (t.length <= n) return t;
  return t.slice(0, n - 1).trimEnd() + '…';
}

// kebab-case -> spaced words: "acquire-book" -> "acquire book".
export function humanize(name) {
  return String(name).replace(/-/g, ' ');
}

// "acquire-book" -> "Acquire Book".
export function titleCase(name) {
  return humanize(name).replace(/\b\w/g, (c) => c.toUpperCase());
}
