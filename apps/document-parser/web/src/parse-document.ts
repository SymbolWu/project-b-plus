export interface ParsedParagraph {
  paragraphId: string;
  order: number;
  text: string;
}

function isParsedParagraph(value: unknown): value is ParsedParagraph {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const paragraph = value as Partial<ParsedParagraph>;
  return (
    typeof paragraph.paragraphId === 'string' &&
    typeof paragraph.order === 'number' &&
    typeof paragraph.text === 'string'
  );
}

export async function parseDocument(file: File): Promise<ParsedParagraph[]> {
  const body = new FormData();
  body.append('file', file);

  let response: Response;
  try {
    response = await fetch('/documents/parse', { method: 'POST', body });
  } catch {
    throw new Error('无法连接解析服务，请重试。');
  }

  const result: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    if (response.status === 413) {
      throw new Error('文件或解压后的正文超出大小限制。');
    }
    if (typeof result === 'object' && result && 'message' in result && typeof result.message === 'string') {
      throw new Error(result.message);
    }
    throw new Error(`解析失败（HTTP ${response.status}），请重试。`);
  }

  if (!Array.isArray(result) || !result.every(isParsedParagraph)) {
    throw new Error('解析服务返回了无法识别的结果。');
  }

  return result;
}
