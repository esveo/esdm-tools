// Business storyline view — a plain-language causal flow a non-technical
// stakeholder can confirm, built from the model's `description` fields with
// ESDM jargon stripped out. It reads as a loop:
//
//   [Actor] --(does something)--> [a fact became true]
//   [fact]  --(updates)--------->  [what people can now see]
//   [view]  --(asks)------------> [Actor]
//
// Edge labels are the humanized command / query names ("acquire book",
// "list books"); node bodies carry the human-readable descriptions.

import { nodeId, esc, truncate, humanize, titleCase } from './mermaid.js';

const SHAPE = {
  actor: (t) => `(["${t}"])`,
  fact: (t) => `["${t}"]`,
  view: (t) => `[["${t}"]]`,
};

const CLASS_DEFS = [
  'classDef actor fill:#e8f0fe,stroke:#4285f4,color:#202124;',
  'classDef fact fill:#fce8e6,stroke:#ea4335,color:#202124;',
  'classDef view fill:#f3e8fd,stroke:#a142f4,color:#202124;',
];

export function business(model) {
  const { byKind } = model;
  const nodes = new Map();
  const edges = [];
  const edgeSet = new Set();

  const addNode = (id, shape, label) => {
    if (!nodes.has(id)) nodes.set(id, { shape, label: esc(label) });
  };
  const addEdge = (from, to, label) => {
    const key = `${from}|${label}|${to}`;
    if (edgeSet.has(key)) return;
    edgeSet.add(key);
    edges.push(`    ${from} -->|"${esc(label)}"| ${to}`);
  };

  const whoId = (name) => nodeId('who', name);
  const factId = (bc, name) => nodeId('fact', bc, name);
  const viewId = (bc, name) => nodeId('view', bc, name);

  const eventDoc = (bc, name) =>
    byKind['event'].find((e) => e.name === name && e.scope?.boundedContext === bc);
  const factLabel = (bc, name) => eventDoc(bc, name)?.description || humanize(name);

  // Actor performs a command, which makes a fact (event) true.
  for (const c of byKind['command']) {
    const bc = c.scope?.boundedContext;
    for (const actor of c.actors || []) {
      addNode(whoId(actor), 'actor', titleCase(actor));
      for (const evName of c.publishes || []) {
        addNode(factId(bc, evName), 'fact', factLabel(bc, evName));
        addEdge(whoId(actor), factId(bc, evName), humanize(c.name));
      }
    }
  }

  // Each fact updates the views (read models) that project it.
  for (const rm of byKind['read-model']) {
    const bc = rm.scope?.boundedContext;
    addNode(viewId(bc, rm.name), 'view', rm.description || humanize(rm.name));
    for (const p of rm.projections || []) {
      addNode(factId(p.boundedContext, p.event), 'fact', factLabel(p.boundedContext, p.event));
      addEdge(factId(p.boundedContext, p.event), viewId(bc, rm.name), 'updates');
    }
  }

  // Actors ask questions of a view (queries).
  for (const q of byKind['query']) {
    const bc = q.scope?.boundedContext;
    if (q.readModel) addNode(viewId(bc, q.readModel), 'view', humanize(q.readModel));
    for (const actor of q.actors || []) {
      addNode(whoId(actor), 'actor', titleCase(actor));
      if (q.readModel) addEdge(viewId(bc, q.readModel), whoId(actor), humanize(q.name));
    }
  }

  const lines = ['flowchart LR'];
  for (const [id, n] of [...nodes.entries()].sort()) {
    lines.push(`    ${id}${SHAPE[n.shape](truncate(n.label, 70))}`);
  }
  lines.push(...edges);
  lines.push(...CLASS_DEFS.map((d) => `    ${d}`));
  const cls = { actor: [], fact: [], view: [] };
  for (const [id, n] of nodes) cls[n.shape].push(id);
  for (const k of Object.keys(cls)) {
    if (cls[k].length) lines.push(`    class ${cls[k].sort().join(',')} ${k};`);
  }
  return lines.join('\n');
}
