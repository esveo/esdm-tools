// Technical flow view — the "event-modeling" slice a developer uses to
// eyeball an event-sourced model for correctness:
//
//   Actor --issues--> Command --on--> Aggregate --emits--> Event
//   Event --projects to--> Read Model --answers--> Query <--runs-- Actor
//
// Reactive kinds (policy, process-manager, event-handler) and external
// systems plug in where the model declares them. Nodes are grouped into a
// subgraph per bounded context so the boundaries are visible.

import { nodeId, esc, slug } from './mermaid.js';

const SHAPE = {
  actor: (t) => `(["${t}"])`,
  command: (t) => `["${t}"]`,
  aggregate: (t) => `[("${t}")]`,
  dcb: (t) => `[/"${t}"\\]`,
  event: (t) => `(("${t}"))`,
  readmodel: (t) => `[["${t}"]]`,
  query: (t) => `[/"${t}"/]`,
  external: (t) => `{{"${t}"}}`,
  reactor: (t) => `("${t}")`,
};

const CLASS = {
  actor: 'actor',
  command: 'command',
  aggregate: 'aggregate',
  dcb: 'dcb',
  event: 'event',
  readmodel: 'readmodel',
  query: 'query',
  external: 'external',
  reactor: 'reactor',
};

const CLASS_DEFS = [
  'classDef actor fill:#e8f0fe,stroke:#4285f4,color:#202124;',
  'classDef command fill:#e6f4ea,stroke:#34a853,color:#202124;',
  'classDef aggregate fill:#fef7e0,stroke:#f9ab00,color:#202124;',
  'classDef dcb fill:#fff0e6,stroke:#e8710a,color:#202124;',
  'classDef event fill:#fce8e6,stroke:#ea4335,color:#202124;',
  'classDef readmodel fill:#f3e8fd,stroke:#a142f4,color:#202124;',
  'classDef query fill:#e0f7fa,stroke:#00acc1,color:#202124;',
  'classDef external fill:#eceff1,stroke:#607d8b,color:#202124;',
  'classDef reactor fill:#fff3e0,stroke:#fb8c00,color:#202124;',
];

export function technical(model) {
  const { byKind } = model;
  const nodes = new Map(); // id -> { kind, label, group }
  const edges = [];
  const edgeSet = new Set();

  const addNode = (id, kind, label, group) => {
    if (!nodes.has(id)) nodes.set(id, { kind, label: esc(label), group: group || '__global' });
  };
  const addEdge = (from, to, label) => {
    if (!from || !to) return;
    const key = `${from}|${label || ''}|${to}`;
    if (edgeSet.has(key)) return;
    edgeSet.add(key);
    edges.push(label ? `    ${from} -->|"${esc(label)}"| ${to}` : `    ${from} --> ${to}`);
  };

  const bcOf = (d) => d.scope?.boundedContext;

  const actorId = (bc, name) => nodeId('actor', bc, name);
  const cmdId = (bc, name) => nodeId('cmd', bc, name);
  const aggId = (bc, name) => nodeId('agg', bc, name);
  const dcbId = (bc, name) => nodeId('dcb', bc, name);
  const evtId = (bc, name) => nodeId('evt', bc, name);
  const rmId = (bc, name) => nodeId('rm', bc, name);
  const qryId = (bc, name) => nodeId('qry', bc, name);
  const extId = (name) => nodeId('ext', name);

  // Structural nodes.
  for (const a of byKind['actor']) addNode(actorId(bcOf(a), a.name), 'actor', a.name, bcOf(a));
  for (const ag of byKind['aggregate']) addNode(aggId(bcOf(ag), ag.name), 'aggregate', ag.name, bcOf(ag));
  for (const d of byKind['dynamic-consistency-boundary']) addNode(dcbId(bcOf(d), d.name), 'dcb', d.name, bcOf(d));
  for (const x of byKind['external-system']) addNode(extId(x.name), 'external', x.name, '__global');

  // Events, and the aggregate that owns them.
  for (const e of byKind['event']) {
    const bc = bcOf(e);
    addNode(evtId(bc, e.name), 'event', e.name, bc);
    if (e.scope?.aggregate) addEdge(aggId(bc, e.scope.aggregate), evtId(bc, e.name), 'emits');
  }

  // Commands: who issues them, what they act on, and (for free-standing
  // events only) what they publish. Aggregate-owned events already have an
  // "emits" edge from their aggregate, so we don't double-draw those.
  for (const c of byKind['command']) {
    const bc = bcOf(c);
    const id = cmdId(bc, c.name);
    addNode(id, 'command', c.name, bc);
    for (const actor of c.actors || []) {
      addNode(actorId(bc, actor), 'actor', actor, bc);
      addEdge(actorId(bc, actor), id, 'issues');
    }
    if (c.scope?.aggregate) addEdge(id, aggId(bc, c.scope.aggregate), 'on');
    else if (c.scope?.dynamicConsistencyBoundary) addEdge(id, dcbId(bc, c.scope.dynamicConsistencyBoundary), 'on');
    for (const evName of c.publishes || []) {
      const evDoc = byKind['event'].find((e) => e.name === evName && bcOf(e) === bc);
      addNode(evtId(bc, evName), 'event', evName, bc);
      if (!evDoc?.scope?.aggregate) addEdge(id, evtId(bc, evName), 'publishes');
    }
  }

  // Read models project from events.
  for (const rm of byKind['read-model']) {
    const bc = bcOf(rm);
    const id = rmId(bc, rm.name);
    addNode(id, 'readmodel', rm.name, bc);
    for (const p of rm.projections || []) {
      addNode(evtId(p.boundedContext, p.event), 'event', p.event, p.boundedContext);
      addEdge(evtId(p.boundedContext, p.event), id, 'projects to');
    }
  }

  // Queries read a model; actors run them.
  for (const q of byKind['query']) {
    const bc = bcOf(q);
    const id = qryId(bc, q.name);
    addNode(id, 'query', q.name, bc);
    if (q.readModel) {
      addNode(rmId(bc, q.readModel), 'readmodel', q.readModel, bc);
      addEdge(rmId(bc, q.readModel), id, 'answers');
    }
    for (const actor of q.actors || []) {
      addNode(actorId(bc, actor), 'actor', actor, bc);
      addEdge(actorId(bc, actor), id, 'runs');
    }
  }

  // Reactive kinds (domain-scoped, live outside the BC subgraphs).
  for (const p of byKind['policy']) {
    const id = nodeId('pol', p.name);
    addNode(id, 'reactor', `policy: ${p.name}`, '__global');
    for (const h of p.handles || []) addEdge(evtId(h.boundedContext, h.event), id, 'triggers');
    for (const em of p.emits || []) addEdge(id, cmdId(em.boundedContext, em.command), 'emits');
  }
  for (const pm of byKind['process-manager']) {
    const id = nodeId('pm', pm.name);
    addNode(id, 'reactor', `process: ${pm.name}`, '__global');
    for (const s of pm.startsWhen || []) addEdge(evtId(s.boundedContext, s.event), id, 'starts');
    for (const r of pm.reactions || []) {
      if (r.when?.event) addEdge(evtId(r.when.boundedContext, r.when.event), id, 'reacts');
      for (const em of r.emits || []) addEdge(id, cmdId(em.boundedContext, em.command), 'emits');
    }
  }
  for (const eh of byKind['event-handler']) {
    const id = nodeId('eh', eh.name);
    addNode(id, 'reactor', `handler: ${eh.name}`, '__global');
    for (const h of eh.handles || []) addEdge(evtId(h.boundedContext, h.event), id, 'handled by');
    for (const se of eh.sideEffects || []) {
      if (se.type === 'external-call' && se.externalSystem) {
        addNode(extId(se.externalSystem), 'external', se.externalSystem, '__global');
        addEdge(id, extId(se.externalSystem), 'calls');
      }
    }
  }

  return render(nodes, edges);
}

function render(nodes, edges) {
  const lines = ['flowchart LR'];

  // Group nodes by bounded context; render each BC as a subgraph.
  const groups = new Map();
  for (const [id, n] of nodes) {
    if (!groups.has(n.group)) groups.set(n.group, []);
    groups.get(n.group).push(id);
  }

  for (const g of [...groups.keys()].filter((k) => k !== '__global').sort()) {
    lines.push(`    subgraph bc_${slug(g)}["${esc(g)}"]`);
    for (const id of groups.get(g).sort()) {
      const n = nodes.get(id);
      lines.push(`        ${id}${SHAPE[n.kind](n.label)}`);
    }
    lines.push('    end');
  }
  for (const id of (groups.get('__global') || []).sort()) {
    const n = nodes.get(id);
    lines.push(`    ${id}${SHAPE[n.kind](n.label)}`);
  }

  lines.push(...edges);

  lines.push(...CLASS_DEFS.map((d) => `    ${d}`));
  const byClass = new Map();
  for (const [id, n] of nodes) {
    const cls = CLASS[n.kind];
    if (!byClass.has(cls)) byClass.set(cls, []);
    byClass.get(cls).push(id);
  }
  for (const [cls, ids] of [...byClass.entries()].sort()) {
    lines.push(`    class ${ids.sort().join(',')} ${cls};`);
  }
  return lines.join('\n');
}
