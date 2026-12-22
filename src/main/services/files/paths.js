/**
 * Pure path helpers protecting user files: compare paths as Windows would
 * (resolved, case-insensitive) and derive the sibling partial name that output
 * is written to before it replaces the real destination.
 */
import { resolve, parse, join } from 'node:path';

export function samePath(a, b, platform = process.platform) {
  const fold = (p) => (platform === 'win32' ? resolve(p).toLowerCase() : resolve(p));
  return fold(a) === fold(b);
}

export function partialPath(finalPath) {
  const { dir, name, ext } = parse(finalPath);
  return join(dir, `${name}.partial-${process.pid}${ext}`);
}
