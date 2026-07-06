// Load and index an ESDM model from a directory of *.esdm.yaml files.
//
// The ESDM CLI has no JSON/machine-readable export, so we parse the model
// files ourselves. This module is the single source of truth for reading a
// model; the view modules operate purely on the indexed structure it returns.

import fs from 'node:fs';
import path from 'node:path';
import yaml from 'js-yaml';

// Every core kind, so `byKind` always has a (possibly empty) array per kind
// and callers never have to null-check.
export const KINDS = [
  'domain',
  'subdomain',
  'bounded-context',
  'context-mapping',
  'aggregate',
  'dynamic-consistency-boundary',
  'command',
  'event',
  'event-handler',
  'policy',
  'process-manager',
  'read-model',
  'query',
  'entity',
  'value-object',
  'domain-service',
  'actor',
  'external-system',
];

// Recursively collect *.esdm.yaml files, skipping generated/vendored dirs.
// Directory order is sorted so output is deterministic regardless of the
// filesystem's native ordering.
function findModelFiles(dir) {
  const out = [];
  const entries = fs
    .readdirSync(dir, { withFileTypes: true })
    .sort((a, b) => a.name.localeCompare(b.name));
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === 'schemas' || entry.name === 'node_modules' || entry.name.startsWith('.')) {
        continue;
      }
      out.push(...findModelFiles(full));
    } else if (entry.name.endsWith('.esdm.yaml')) {
      out.push(full);
    }
  }
  return out;
}

export function loadModel(dir) {
  const files = findModelFiles(dir);
  const docs = [];
  for (const file of files) {
    const content = fs.readFileSync(file, 'utf8');
    let parsed;
    try {
      parsed = yaml.loadAll(content);
    } catch (err) {
      throw new Error(`Failed to parse ${file}: ${err.message}`);
    }
    for (const doc of parsed) {
      if (doc && typeof doc === 'object' && doc.kind) {
        docs.push({ ...doc, __file: path.relative(dir, file) });
      }
    }
  }

  const byKind = Object.fromEntries(KINDS.map((k) => [k, []]));
  for (const doc of docs) {
    if (!byKind[doc.kind]) byKind[doc.kind] = [];
    byKind[doc.kind].push(doc);
  }
  // Stable ordering within each kind so diagram output is deterministic.
  for (const k of Object.keys(byKind)) {
    byKind[k].sort((a, b) => String(a.name).localeCompare(String(b.name)));
  }

  return { dir, byKind, docs };
}
