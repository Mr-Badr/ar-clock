import { readFileSync } from 'node:fs';
import path from 'node:path';

/**
 * One parsed copy per server process for large generated JSON files.
 *
 * Why (2026-12-19, production heap crashes): a static `import x from '…json'` compiles the whole
 * file into every server bundle that reaches it. Next.js builds separate bundles per React layer
 * and per route group, so the 20 MB holiday runtime records ended up in four 20 MB server chunks,
 * each holding its own source string AND its own parsed object tree in the 512 MB heap. Under
 * crawler bursts (worst on the days after a build, when many pages regenerate) that left no
 * headroom and the process died with "JavaScript heap out of memory".
 *
 * Reading the file from disk and keeping it on `globalThis` gives every bundle in the process the
 * same single object. Files are read relative to the app root (process.cwd(): the project folder
 * in dev/build/tests, /app in the standalone container) and must be listed in
 * `outputFileTracingIncludes` in next.config.js so standalone output ships them.
 *
 * Returned objects are shared: callers must treat them as read-only.
 */
const STORE_KEY = Symbol.for('miqatona.serverJsonStore.v1');

function getStore() {
  if (!globalThis[STORE_KEY]) globalThis[STORE_KEY] = new Map();
  return globalThis[STORE_KEY];
}

export function loadSharedJson(relativePath) {
  const store = getStore();
  if (!store.has(relativePath)) {
    const absolutePath = path.join(process.cwd(), relativePath);
    store.set(relativePath, JSON.parse(readFileSync(absolutePath, 'utf8')));
  }
  return store.get(relativePath);
}

/** Read and parse once, without caching: for data that is transformed and kept elsewhere. */
export function readServerJson(relativePath) {
  return JSON.parse(readFileSync(path.join(process.cwd(), relativePath), 'utf8'));
}

