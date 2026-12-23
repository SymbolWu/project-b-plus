import { randomUUID } from 'node:crypto';
import { access, link, mkdir, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

function hasErrorCode(error: unknown, code: string): boolean {
  return typeof error === 'object' && error !== null && 'code' in error && error.code === code;
}

export class LocalOriginalsStore {
  constructor(private readonly directory: string) {}

  async initialize(): Promise<void> {
    await mkdir(this.directory, { recursive: true, mode: 0o700 });
  }

  async put(sha256: string, bytes: Buffer): Promise<void> {
    const destination = join(this.directory, `${sha256}.docx`);

    try {
      await access(destination);
      return;
    } catch (error) {
      if (!hasErrorCode(error, 'ENOENT')) throw error;
    }

    const temporary = join(this.directory, `.${randomUUID()}.tmp`);
    try {
      await writeFile(temporary, bytes, { flag: 'wx', mode: 0o600, flush: true });
      try {
        // Publish complete bytes without replacing a concurrent writer's copy.
        await link(temporary, destination);
      } catch (error) {
        if (!hasErrorCode(error, 'EEXIST')) throw error;
      }
    } finally {
      await rm(temporary, { force: true });
    }
  }
}
