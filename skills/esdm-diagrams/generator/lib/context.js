// Context map view — the zoomed-out landscape: domains contain bounded
// contexts (grouped by subdomain where declared), actors attach to the BC
// they act in, external systems appear as dependencies, and context-mappings
// connect endpoints with their DDD relationship type. For a single-BC model
// this is small by design; it earns its keep as the domain grows.

import { nodeId, esc, slug } from './mermaid.js';

const CLASS_DEFS = [
  'classDef actor fill:#e8f0fe,stroke:#4285f4,color:#202124;',
  'classDef external fill:#eceff1,stroke:#607d8b,color:#202124;',
];

export function contextMap(model) {
  const { byKind } = model;
  const lines = ['flowchart TB'];

  const bcNode = (name) => nodeId('bc', name);
  const extNode = (name) => nodeId('ext', name);

  // Domains as subgraphs; subdomains nested inside; BCs placed under their
  // subdomain, or directly under the domain if unclassified.
  for (const d of byKind['domain']) {
    lines.push(`    subgraph dom_${slug(d.name)}["${esc(d.name)} · domain"]`);
    const domSubs = byKind['subdomain'].filter((s) => s.scope?.domain === d.name);
    const placed = new Set();
    for (const s of domSubs) {
      lines.push(`        subgraph sub_${slug(s.name)}["${esc(s.name)} · ${esc(s.type)} subdomain"]`);
      for (const bName of (s.boundedContexts || []).slice().sort()) {
        lines.push(`            ${bcNode(bName)}["${esc(bName)}"]`);
        placed.add(bName);
      }
      lines.push('        end');
    }
    for (const b of byKind['bounded-context'].filter((b) => b.scope?.domain === d.name)) {
      if (placed.has(b.name)) continue;
      lines.push(`        ${bcNode(b.name)}["${esc(b.name)}"]`);
    }
    lines.push('    end');
  }

  // Actors attach to the bounded context they act in.
  const actorIds = [];
  for (const a of byKind['actor']) {
    const id = nodeId('actor', a.scope?.boundedContext, a.name);
    actorIds.push(id);
    lines.push(`    ${id}(["${esc(a.name)} · ${esc(a.type)}"])`);
    if (a.scope?.boundedContext) lines.push(`    ${id} -->|"acts in"| ${bcNode(a.scope.boundedContext)}`);
  }

  // External systems as domain-level dependencies.
  const extIds = [];
  for (const x of byKind['external-system']) {
    const id = extNode(x.name);
    extIds.push(id);
    lines.push(`    ${id}{{"${esc(x.name)} · ${esc(x.category || x.direction)}"}}`);
  }

  // Context mappings: connect the two endpoints, labeled with the DDD type.
  for (const m of byKind['context-mapping']) {
    const ends = endpointIds(m, bcNode, extNode);
    if (ends.length === 2) lines.push(`    ${ends[0]} -->|"${esc(m.type)}"| ${ends[1]}`);
  }

  lines.push(...CLASS_DEFS.map((c) => `    ${c}`));
  if (actorIds.length) lines.push(`    class ${actorIds.sort().join(',')} actor;`);
  if (extIds.length) lines.push(`    class ${extIds.sort().join(',')} external;`);
  return lines.join('\n');
}

function endpointIds(m, bcNode, extNode) {
  const resolve = (ep) => {
    if (!ep) return null;
    if (ep.boundedContext) return bcNode(ep.boundedContext);
    if (ep.externalSystem) return extNode(ep.externalSystem);
    return null;
  };
  const ids = [];
  if (Array.isArray(m.participants)) {
    for (const p of m.participants) {
      const id = resolve(p);
      if (id) ids.push(id);
    }
  } else {
    // Asymmetric mappings carry their endpoints under role-named fields.
    for (const key of ['customer', 'supplier', 'conformist', 'upstream', 'downstream', 'host', 'consumer', 'publisher']) {
      if (m[key]) {
        const id = resolve(m[key]);
        if (id) ids.push(id);
      }
    }
  }
  return ids;
}
