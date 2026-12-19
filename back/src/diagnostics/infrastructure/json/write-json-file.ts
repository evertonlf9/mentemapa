import { mkdirSync, renameSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';

export function writeJsonFileAtomically(
  filePath: string,
  value: unknown,
): void {
  mkdirSync(dirname(filePath), { recursive: true });
  const temporaryPath = filePath + '.tmp';
  writeFileSync(temporaryPath, JSON.stringify(value, null, 2) + '\n', 'utf8');
  renameSync(temporaryPath, filePath);
}
