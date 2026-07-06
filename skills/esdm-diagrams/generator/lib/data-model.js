// Data-model (ER) view — an entity-relationship picture of the *state* an
// implementation would persist, independent of event sourcing. It is derived
// from the kinds that describe durable data shapes:
//
//   aggregate     -> an entity, fields from its `state`
//   entity        -> an entity, fields from its `schema`
//   value-object  -> an entity, fields from its `schema`
//
// Read models and queries are deliberately excluded: they are denormalized
// projections of the above, not independent tables.
//
// Relationships are inferred, conservatively:
//   * reference — any field named `<base>-id` (at any nesting depth) whose
//     `<base>` resolves to exactly one entity (by exact name, or a `-<base>`
//     suffix, e.g. `event-id` -> `staffing-event`). Drawn many-to-one.
//   * embedding — a value-object whose full property set appears as a nested
//     object inside an entity's shape (e.g. an offer's `document` field
//     carrying every `rendered-document` field). Drawn one-to-zero-or-one.
//
// Both are best-effort heuristics over a static model; where a reference can't
// be resolved unambiguously, no edge is drawn rather than a wrong one.

import { esc } from './mermaid.js';

// kebab / snake / spaced -> PascalCase, a conventional ER entity name that is
// always a safe Mermaid identifier (no quoting needed).
function entityName(name) {
  return (
    String(name)
      .split(/[^a-zA-Z0-9]+/)
      .filter(Boolean)
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join('') || 'Entity'
  );
}

// A Mermaid-safe attribute name: alphanumerics and underscore only.
function attrName(name) {
  return String(name).replace(/[^a-zA-Z0-9]+/g, '_').replace(/^_+|_+$/g, '') || 'field';
}

// Collapse a JSON-schema property to a single ER type token.
function attrType(schema) {
  if (!schema || typeof schema !== 'object') return 'string';
  let t = schema.type;
  if (Array.isArray(t)) t = t.find((x) => x !== 'null') || t[0];
  switch (t) {
    case 'array':
      return 'list';
    case 'object':
      return 'object';
    case 'integer':
      return 'integer';
    case 'number':
      return 'number';
    case 'boolean':
      return 'boolean';
    case 'string':
      return schema.format === 'date-time' ? 'datetime' : 'string';
    default:
      return 'string';
  }
}

// Primary-key field name for an aggregate/entity, or null for value-objects.
function primaryKey(rec) {
  const idBy = rec.src.identifiedBy;
  if (idBy && idBy.source === 'state' && idBy.field) return idBy.field;
  if (idBy && idBy.source === 'schema' && idBy.field) return idBy.field;
  const props = rec.schema?.properties || {};
  if (props.id) return 'id';
  return null;
}

// Walk a schema (objects + array items) collecting every `<base>-id` /
// `<base>Id` reference at any depth, together with whether that occurrence is
// optional — i.e. not listed in its parent object's `required`.
function collectRefs(schema, acc) {
  if (!schema || typeof schema !== 'object') return;
  if (schema.properties) {
    const required = new Set(schema.required || []);
    for (const [key, sub] of Object.entries(schema.properties)) {
      const m = /^(.+)-id$/.exec(key) || /^(.+)Id$/.exec(key);
      if (m) acc.push({ base: m[1].toLowerCase(), optional: !required.has(key) });
      collectRefs(sub, acc);
    }
  }
  if (schema.items) collectRefs(schema.items, acc);
}

// Resolve a reference base to a single entity record, or null.
function resolveBase(base, entities, self) {
  const exact = entities.filter((e) => e.name.toLowerCase() === base);
  const suffix = entities.filter((e) => e.name.toLowerCase().endsWith('-' + base));
  const pick = exact.length === 1 ? exact[0] : suffix.length === 1 ? suffix[0] : null;
  if (!pick || pick === self) return null;
  return pick;
}

// Does `voProps` appear as a nested object anywhere in `schema`? Returns the
// carrying field name (for the edge label) or null.
function findEmbeddingField(schema, voProps) {
  if (!schema || typeof schema !== 'object' || !schema.properties) return null;
  for (const [key, sub] of Object.entries(schema.properties)) {
    if (sub && sub.type === 'object' && sub.properties) {
      const names = new Set(Object.keys(sub.properties));
      if (voProps.every((p) => names.has(p))) return key;
    }
    const nested = findEmbeddingField(sub, voProps);
    if (nested) return nested;
  }
  return null;
}

export function dataModel(model) {
  const { byKind } = model;

  const entities = [];
  for (const a of byKind['aggregate']) entities.push({ src: a, role: 'aggregate', name: a.name, schema: a.state });
  for (const e of byKind['entity']) entities.push({ src: e, role: 'entity', name: e.name, schema: e.schema });
  for (const v of byKind['value-object']) entities.push({ src: v, role: 'value-object', name: v.name, schema: v.schema });
  entities.sort((a, b) => entityName(a.name).localeCompare(entityName(b.name)));

  const lines = ['erDiagram'];

  // Reference edges: <base>-id -> resolved entity. Drawn many-to-one, with the
  // target end optional (zero-or-one) when every occurrence of the reference is
  // optional, mandatory (exactly-one) otherwise.
  const edges = [];
  for (const ent of entities) {
    if (ent.role === 'value-object') continue; // VOs have no identity to reference by
    const refs = [];
    collectRefs(ent.schema, refs);
    const byTarget = new Map();
    for (const { base, optional } of refs) {
      const target = resolveBase(base, entities, ent);
      if (!target) continue;
      const key = entityName(target.name);
      const cur = byTarget.get(key) || { base, optional: true };
      cur.optional = cur.optional && optional;
      byTarget.set(key, cur);
    }
    for (const [key, { base, optional }] of byTarget) {
      const conn = optional ? '}o--o|' : '}o--||';
      edges.push(`    ${entityName(ent.name)} ${conn} ${key} : "${esc(base)}"`);
    }
  }

  // Embedding edges: value-object nested inside an entity, one-to-zero-or-one.
  for (const vo of entities.filter((e) => e.role === 'value-object')) {
    const voProps = Object.keys(vo.schema?.properties || {});
    if (voProps.length < 2) continue;
    for (const host of entities) {
      if (host.role === 'value-object') continue;
      const field = findEmbeddingField(host.schema, voProps);
      if (field) edges.push(`    ${entityName(host.name)} ||--o| ${entityName(vo.name)} : "${esc(field)}"`);
    }
  }

  // Entity blocks. Every field becomes a typed attribute; the identifier is
  // marked PK, resolvable top-level `<base>-id` fields FK.
  for (const ent of entities) {
    const name = entityName(ent.name);
    const props = ent.schema?.properties || {};
    const pk = primaryKey(ent);
    lines.push(`    ${name} {`);
    for (const [field, sub] of Object.entries(props)) {
      let key = '';
      if (field === pk) key = 'PK';
      else {
        const m = /^(.+)-id$/.exec(field) || /^(.+)Id$/.exec(field);
        if (m && resolveBase(m[1].toLowerCase(), entities, ent)) key = 'FK';
      }
      lines.push(`        ${attrType(sub)} ${attrName(field)}${key ? ' ' + key : ''}`.trimEnd());
    }
    lines.push('    }');
  }

  lines.push(...edges.sort());
  return lines.join('\n');
}
