import assert from 'node:assert/strict';
import { createHash, randomBytes } from 'node:crypto';
import { mkdtemp, readFile, readdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

import { NestFactory } from '@nestjs/core';
import { Pool } from 'pg';

import { AppModule } from '../dist/app.module.js';

const databaseUrl = process.env.DOCUMENT_PARSER_TEST_DATABASE_URL;
const fixture = new URL('../../../../packages/test-fixtures/document-parser/', import.meta.url);
const filename = '参与者报名.docx';

async function upload(endpoint, bytes, name = filename) {
  const body = new FormData();
  body.append('file', new Blob([bytes]), name);
  return fetch(new URL('/documents/parse', endpoint), { method: 'POST', body });
}

function snapshotPath(response) {
  const versionId = response.headers.get('x-document-version-id');
  const parserVersion = response.headers.get('x-parser-version');
  assert.match(versionId, /^[a-f0-9-]{36}$/);
  assert.equal(parserVersion, 'docx-body-v1');
  return `/documents/versions/${versionId}/parses/${parserVersion}`;
}

test('persists versioned DOCX results through concurrent writes, a rollback, and app restart', {
  skip: !databaseUrl && 'Set DOCUMENT_PARSER_TEST_DATABASE_URL for the PostgreSQL integration test',
}, async (t) => {
  const schema = `document_parser_test_${randomBytes(8).toString('hex')}`;
  const root = await mkdtemp(join(tmpdir(), 'document-parser-test-'));
  const originals = join(root, 'originals');
  const admin = new Pool({ connectionString: databaseUrl });
  const scopedUrl = new URL(databaseUrl);
  scopedUrl.searchParams.set('options', `-c search_path=${schema}`);
  const database = new Pool({ connectionString: scopedUrl.href });
  let app;
  let schemaCreated = false;

  t.after(async () => {
    try {
      await app?.close();
      await database.end();
      if (schemaCreated) await admin.query(`DROP SCHEMA ${schema} CASCADE`);
    } finally {
      await admin.end();
      await rm(root, { recursive: true, force: true });
    }
  });

  async function start() {
    app = await NestFactory.create(AppModule, { logger: false, abortOnError: false });
    await app.listen(0, '127.0.0.1');
    return await app.getUrl();
  }

  async function countRows(expected) {
    const result = await database.query(`
      SELECT (SELECT count(*)::int FROM document_versions) AS versions,
             (SELECT count(*)::int FROM document_parses) AS parses
    `);
    assert.deepEqual(result.rows[0], { versions: expected, parses: expected });
  }

  await admin.query(`CREATE SCHEMA ${schema}`);
  schemaCreated = true;
  process.env.DOCUMENT_PARSER_DATABASE_URL = scopedUrl.href;
  process.env.DOCUMENT_PARSER_ORIGINALS_DIR = originals;

  let endpoint = await start();
  const first = await readFile(new URL('001-with-empty-paragraph.docx', fixture));
  const other = await readFile(new URL('001-three-paragraphs.docx', fixture));
  let firstPath;
  let firstSnapshot;

  await t.test('eight concurrent uploads return one version, with the original SHA-256 and paragraph anchors', async () => {
    const uploads = await Promise.all(Array.from({ length: 8 }, () => upload(endpoint, first)));
    assert.ok(uploads.every((response) => response.status === 200));
    const paths = uploads.map(snapshotPath);
    assert.equal(new Set(paths).size, 1);
    firstPath = paths[0];
    const bodies = await Promise.all(uploads.map((response) => response.json()));
    for (const body of bodies) assert.deepEqual(body, bodies[0]);
    assert.deepEqual(bodies[0].map(({ order }) => order), [1, 2, 3, 4]);
    assert.equal(bodies[0][1].text, '');

    const stored = await fetch(new URL(firstPath, endpoint));
    assert.equal(stored.status, 200);
    firstSnapshot = await stored.json();
    assert.equal(firstSnapshot.originalFilename, filename);
    assert.equal(firstSnapshot.sha256, createHash('sha256').update(first).digest('hex'));
    assert.deepEqual(firstSnapshot.paragraphs, bodies[0]);
    assert.deepEqual(await readdir(originals), [`${firstSnapshot.sha256}.docx`]);
    assert.deepEqual(await readFile(join(originals, `${firstSnapshot.sha256}.docx`)), first);
    await countRows(1);
  });

  await t.test('a damaged ZIP changes neither the database nor the original file store', async () => {
    const response = await upload(endpoint, first.subarray(0, first.length / 2));
    assert.equal(response.status, 422);
    assert.equal((await response.json()).code, 'INVALID_DOCX');
    assert.equal((await readdir(originals)).length, 1);
    await countRows(1);
  });

  await t.test('a rejected parse insert rolls back its version and retry reuses the saved original', async () => {
    const rejectedParse = 'test_reject_parse';
    await database.query(`ALTER TABLE document_parses ADD CONSTRAINT ${rejectedParse} CHECK (false) NOT VALID`);
    try {
      const response = await upload(endpoint, other);
      assert.equal(response.status, 500);
      assert.equal(response.headers.get('x-document-version-id'), null);
      await response.json();
      await countRows(1);
      assert.equal((await readdir(originals)).length, 2);
    } finally {
      await database.query(`ALTER TABLE document_parses DROP CONSTRAINT ${rejectedParse}`);
    }

    const retried = await upload(endpoint, other);
    assert.equal(retried.status, 200);
    assert.notEqual(snapshotPath(retried), firstPath);
    assert.equal((await retried.json()).length, 3);
    assert.equal((await readdir(originals)).length, 2);
    await countRows(2);
  });

  await t.test('a new application instance reads the original version without another upload', async () => {
    await app.close();
    app = undefined;
    endpoint = await start();

    const health = await fetch(new URL('/health', endpoint));
    assert.deepEqual(await health.json(), { status: 'ok', persistence: true });
    const stored = await fetch(new URL(firstPath, endpoint));
    assert.equal(stored.status, 200);
    assert.deepEqual(await stored.json(), firstSnapshot);
    const missing = await fetch(new URL(`${firstPath}-unknown`, endpoint));
    assert.equal(missing.status, 404);
    await missing.json();
  });
});
