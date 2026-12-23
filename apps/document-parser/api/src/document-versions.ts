import { createHash, randomUUID } from 'node:crypto';
import { readFile } from 'node:fs/promises';

import { Logger, type OnModuleDestroy } from '@nestjs/common';
import { Pool, type PoolClient } from 'pg';

import { LocalOriginalsStore } from './originals-store.ts';
import { parseDocx, type ParsedParagraph } from './parse-docx.ts';

export const currentParserVersion = 'docx-body-v1';

export interface DocumentSnapshot {
  versionId: string;
  sha256: string;
  originalFilename: string;
  byteSize: number;
  createdAt: Date;
  parserVersion: string;
  parsedAt: Date;
  paragraphs: ParsedParagraph[];
}

const selectSnapshot = `
  SELECT v.id AS "versionId", v.sha256, v.original_filename AS "originalFilename",
         v.byte_size AS "byteSize", v.created_at AS "createdAt",
         p.parser_version AS "parserVersion", p.parsed_at AS "parsedAt", p.paragraphs
  FROM document_versions v
  JOIN document_parses p ON p.document_version_id = v.id
`;

export class DocumentVersions implements OnModuleDestroy {
  private constructor(
    private readonly pool: Pool,
    private readonly originals: LocalOriginalsStore,
  ) {}

  static async connect(connectionString: string, originalsDirectory: string): Promise<DocumentVersions> {
    const pool = new Pool({ connectionString, connectionTimeoutMillis: 5000 });
    const logger = new Logger(DocumentVersions.name);
    pool.on('error', () => logger.error('An idle PostgreSQL connection failed.'));

    const versions = new DocumentVersions(pool, new LocalOriginalsStore(originalsDirectory));
    try {
      await versions.originals.initialize();
      await versions.migrate();
      return versions;
    } catch (error) {
      await pool.end();
      throw error;
    }
  }

  async save(bytes: Buffer, originalFilename: string): Promise<DocumentSnapshot> {
    const sha256 = createHash('sha256').update(bytes).digest('hex');
    const existing = await this.findByHash(this.pool, sha256);
    if (existing) {
      await this.originals.put(sha256, bytes);
      return existing;
    }

    const paragraphs = parseDocx(bytes);
    await this.originals.put(sha256, bytes);

    return this.transaction(async (client) => {
      await client.query(
        `INSERT INTO document_versions (id, sha256, original_filename, byte_size)
         VALUES ($1, $2, $3, $4)
         ON CONFLICT (sha256) DO NOTHING`,
        [randomUUID(), sha256, originalFilename, bytes.length],
      );
      await client.query(
        `INSERT INTO document_parses (document_version_id, parser_version, paragraphs)
         SELECT id, $2, $3::jsonb FROM document_versions WHERE sha256 = $1
         ON CONFLICT (document_version_id, parser_version) DO NOTHING`,
        [sha256, currentParserVersion, JSON.stringify(paragraphs)],
      );

      const stored = await this.findByHash(client, sha256);
      if (!stored) throw new Error('Document snapshot could not be read after saving it.');
      return stored;
    });
  }

  async get(versionId: string, parserVersion: string): Promise<DocumentSnapshot | undefined> {
    const result = await this.pool.query<DocumentSnapshot>(
      `${selectSnapshot} WHERE v.id = $1 AND p.parser_version = $2`,
      [versionId, parserVersion],
    );
    return result.rows[0];
  }

  async checkDatabase(): Promise<void> {
    await this.pool.query('SELECT 1');
  }

  async onModuleDestroy(): Promise<void> {
    await this.pool.end();
  }

  private async findByHash(executor: Pool | PoolClient, sha256: string): Promise<DocumentSnapshot | undefined> {
    const result = await executor.query<DocumentSnapshot>(
      `${selectSnapshot} WHERE v.sha256 = $1 AND p.parser_version = $2`,
      [sha256, currentParserVersion],
    );
    return result.rows[0];
  }

  private async migrate(): Promise<void> {
    const migration = '001-document-versions';
    await this.transaction(async (client) => {
      await client.query('SELECT pg_advisory_xact_lock(66704, 1)');
      await client.query('CREATE TABLE IF NOT EXISTS document_parser_migrations (id text PRIMARY KEY)');
      const applied = await client.query('SELECT id FROM document_parser_migrations WHERE id = $1', [migration]);
      if (applied.rowCount) return;

      const sql = await readFile(new URL(`../migrations/${migration}.sql`, import.meta.url), 'utf8');
      await client.query(sql);
      await client.query('INSERT INTO document_parser_migrations (id) VALUES ($1)', [migration]);
    });
  }

  private async transaction<T>(work: (client: PoolClient) => Promise<T>): Promise<T> {
    const client = await this.pool.connect();
    let discardConnection = false;
    try {
      await client.query('BEGIN ISOLATION LEVEL READ COMMITTED');
      const result = await work(client);
      await client.query('COMMIT');
      return result;
    } catch (error) {
      try {
        await client.query('ROLLBACK');
      } catch {
        discardConnection = true;
      }
      throw error;
    } finally {
      client.release(discardConnection);
    }
  }
}
