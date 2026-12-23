import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

import { strToU8, zipSync } from 'fflate';

import { parseDocx } from '../src/parse-docx.ts';

const fixtures = new URL('../../../../packages/test-fixtures/document-parser/', import.meta.url);

function readFixture(name: string): Buffer {
  return readFileSync(new URL(name, fixtures));
}

test('extracts the three direct body paragraphs in their original order', () => {
  const paragraphs = parseDocx(readFixture('001-three-paragraphs.docx'));

  assert.deepEqual(
    paragraphs.map(({ order, text }) => ({ order, text })),
    [
      { order: 1, text: 'Submit the form within 30 days.' },
      { order: 2, text: 'Keep the attachment for records only.' },
      { order: 3, text: 'Save the submission receipt.' },
    ],
  );
  assert.equal(new Set(paragraphs.map(({ paragraphId }) => paragraphId)).size, 3);
});

test('retains an empty paragraph and preserves the following source positions', () => {
  const paragraphs = parseDocx(readFixture('001-with-empty-paragraph.docx'));

  assert.deepEqual(
    paragraphs.map(({ order, text }) => ({ order, text })),
    [
      { order: 1, text: 'Submit the form within 30 days.' },
      { order: 2, text: '' },
      { order: 3, text: 'Keep the attachment for records only.' },
      { order: 4, text: 'Save the submission receipt.' },
    ],
  );
});

test('produces the same anchors when the same document is parsed again', () => {
  const original = readFixture('001-with-empty-paragraph.docx');

  const paragraphs = parseDocx(original);

  assert.equal(paragraphs.length, 4);
  assert.deepEqual(paragraphs, parseDocx(Buffer.from(original)));
  const baseParagraphs = parseDocx(readFixture('001-three-paragraphs.docx'));
  assert.notEqual(paragraphs[0].paragraphId, baseParagraphs[0].paragraphId);
});

test('reports a readable error for a damaged DOCX', () => {
  const original = readFixture('001-three-paragraphs.docx');
  const truncated = original.subarray(0, Math.floor(original.length / 2));

  assert.throws(() => parseDocx(truncated), /无法读取 DOCX 容器/);
});

test('joins inline runs while keeping tabs and line breaks out of paragraph numbering', () => {
  const xml = `
    <w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
      <w:body>
        <w:p>
          <w:pPr><w:tabs><w:tab w:val="left" w:pos="720"/></w:tabs></w:pPr>
          <w:r><w:t>First</w:t><w:tab/><w:t>part</w:t><w:br/></w:r>
          <w:hyperlink><w:r><w:t>next line</w:t></w:r></w:hyperlink>
        </w:p>
        <w:tbl><w:tr><w:tc><w:p><w:r><w:t>table content</w:t></w:r></w:p></w:tc></w:tr></w:tbl>
        <w:p/>
      </w:body>
    </w:document>
  `;
  const archive = zipSync({ 'word/document.xml': strToU8(xml) });

  assert.deepEqual(
    parseDocx(archive).map(({ order, text }) => ({ order, text })),
    [
      { order: 1, text: 'First\tpart\nnext line' },
      { order: 2, text: '' },
    ],
  );
});
