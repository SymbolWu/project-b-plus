import { readFile } from 'node:fs/promises';

import { parseDocx } from './parse-docx.ts';

const [path, ...extraArguments] = process.argv.slice(2);

if (!path || extraArguments.length > 0) {
  console.error('用法：parse <文件.docx>');
  process.exitCode = 2;
} else {
  try {
    const bytes = await readFile(path);
    const paragraphs = parseDocx(bytes);

    console.log(JSON.stringify(paragraphs, null, 2));
  } catch (error) {
    console.error(error instanceof Error ? error.message : 'DOCX 解析失败。');
    process.exitCode = 1;
  }
}
