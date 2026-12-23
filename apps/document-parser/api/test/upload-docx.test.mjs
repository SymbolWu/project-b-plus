import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { after, before, test } from 'node:test';

import { NestFactory } from '@nestjs/core';

import { AppModule } from '../dist/app.module.js';

const fixture = new URL(
  '../../../../packages/test-fixtures/document-parser/001-with-empty-paragraph.docx',
  import.meta.url,
);
const docxMimeType = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';

let app;
let endpoint;

before(async () => {
  delete process.env.DOCUMENT_PARSER_DATABASE_URL;
  app = await NestFactory.create(AppModule, { logger: false });
  await app.listen(0, '127.0.0.1');
  endpoint = new URL('/documents/parse', await app.getUrl());
});

after(async () => {
  await app?.close();
});

function postFile(bytes) {
  const body = new FormData();
  if (bytes !== undefined) {
    body.append('file', new Blob([bytes], { type: docxMimeType }), 'example.docx');
  }
  return fetch(endpoint, { method: 'POST', body });
}

test('returns 200 and preserves source positions in an uploaded DOCX', async () => {
  const response = await postFile(await readFile(fixture));
  const paragraphs = await response.json();

  assert.equal(response.status, 200);
  assert.equal(paragraphs.length, 4);
  assert.deepEqual(paragraphs.map(({ order }) => order), [1, 2, 3, 4]);
  assert.equal(paragraphs[1].text, '');
  assert.equal(paragraphs[2].text, 'Keep the attachment for records only.');
  assert.match(paragraphs[2].paragraphId, /:p3$/);
});

test('returns the required-file message for a request with no file', async () => {
  const response = await postFile();
  const error = await response.json();

  assert.equal(response.status, 400);
  assert.deepEqual(error, {
    code: 'FILE_REQUIRED',
    message: '当前请求未包含文件信息',
  });
});

test('returns the damaged-file message for a truncated DOCX', async () => {
  const original = await readFile(fixture);
  const truncated = original.subarray(0, Math.floor(original.length / 2));
  const response = await postFile(truncated);
  const error = await response.json();

  assert.equal(response.status, 422);
  assert.deepEqual(error, {
    code: 'INVALID_DOCX',
    message: '文件已损坏，请检查',
  });
});

test('enforces the upload limit before parsing the file', async () => {
  const response = await postFile(Buffer.alloc(10 * 1024 * 1024 + 1));

  assert.equal(response.status, 413);
});
