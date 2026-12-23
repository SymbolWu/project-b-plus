import { createHash } from 'node:crypto';

import { DOMParser, type Element } from '@xmldom/xmldom';
import { unzipSync } from 'fflate';

const documentEntry = 'word/document.xml';
const maximumXmlSize = 16 * 1024 * 1024;
const wordNamespaces = new Set([
  'http://schemas.openxmlformats.org/wordprocessingml/2006/main',
  'http://purl.oclc.org/ooxml/wordprocessingml/main',
]);
const inlineContainers = new Set([
  'hyperlink',
  'ins',
  'moveTo',
  'fldSimple',
  'sdt',
  'sdtContent',
  'smartTag',
  'customXml',
]);

export class InvalidDocxError extends Error {
  override readonly name = 'InvalidDocxError';
}

export class DocxSizeLimitError extends Error {
  override readonly name = 'DocxSizeLimitError';
}

export interface ParsedParagraph {
  paragraphId: string;
  order: number;
  text: string;
}

function childElements(parent: Element): Element[] {
  return Array.from(parent.childNodes).filter(
    (child): child is Element => child.nodeType === 1,
  );
}

function readDocumentXml(bytes: Uint8Array): Uint8Array {
  let xml: Uint8Array | undefined;

  try {
    xml = unzipSync(bytes, {
      filter(entry) {
        if (entry.name !== documentEntry) {
          return false;
        }

        if (entry.originalSize > maximumXmlSize) {
          throw new DocxSizeLimitError('DOCX 正文 XML 超过 16 MiB。');
        }

        return true;
      },
    })[documentEntry];
  } catch (cause) {
    if (cause instanceof DocxSizeLimitError) {
      throw cause;
    }

    throw new InvalidDocxError('无法读取 DOCX 容器。请检查文件格式。', { cause });
  }

  if (xml === undefined) {
    throw new InvalidDocxError('DOCX 容器缺少正文文件 word/document.xml。');
  }

  return xml;
}

function readBody(bytes: Uint8Array): { body: Element; namespace: string } {
  try {
    const xml = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
    const document = new DOMParser({
      onError(level, message) {
        if (level !== 'warning') {
          throw new Error(message);
        }
      },
    }).parseFromString(xml, 'application/xml');
    const root = document.documentElement;
    const namespace = root?.namespaceURI;

    if (root?.localName !== 'document' || !namespace || !wordNamespaces.has(namespace)) {
      throw new Error('正文根元素不是 WordprocessingML document。');
    }

    const body = childElements(root).find(
      (element) => element.namespaceURI === namespace && element.localName === 'body',
    );

    if (body === undefined) {
      throw new Error('正文缺少 body 元素。');
    }

    return { body, namespace };
  } catch (cause) {
    throw new InvalidDocxError('无法解析 DOCX 正文 XML。', { cause });
  }
}

function readParagraphText(paragraph: Element, namespace: string): string {
  const fragments: string[] = [];

  function readInlineElements(parent: Element): void {
    for (const child of childElements(parent)) {
      const name = child.localName;
      if (child.namespaceURI !== namespace || name === null) {
        continue;
      }

      if (inlineContainers.has(name)) {
        readInlineElements(child);
        continue;
      }

      if (name !== 'r') {
        continue;
      }

      for (const token of childElements(child)) {
        if (token.namespaceURI !== namespace) {
          continue;
        }

        switch (token.localName) {
          case 't':
            fragments.push(token.textContent ?? '');
            break;
          case 'tab':
            fragments.push('\t');
            break;
          case 'br':
          case 'cr':
            fragments.push('\n');
            break;
        }
      }
    }
  }

  readInlineElements(paragraph);
  return fragments.join('');
}

export function parseDocx(bytes: Uint8Array): ParsedParagraph[] {
  const { body, namespace } = readBody(readDocumentXml(bytes));
  const documentFingerprint = createHash('sha256').update(bytes).digest('hex');

  return childElements(body)
    .filter((element) => element.namespaceURI === namespace && element.localName === 'p')
    .map((paragraph, index) => {
      const order = index + 1;

      return {
        paragraphId: `${documentFingerprint}:p${order}`,
        order,
        text: readParagraphText(paragraph, namespace),
      };
    });
}
