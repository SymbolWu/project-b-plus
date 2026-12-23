import { type ChangeEvent, useRef, useState } from 'react';

import { parseDocument, type ParsedParagraph } from './parse-document';

type Workspace =
  | { status: 'empty' }
  | { status: 'uploading'; fileName: string }
  | { status: 'error'; fileName: string; message: string }
  | { status: 'ready'; fileName: string; paragraphs: ParsedParagraph[]; selectedId: string | null };

function paragraphElementId(paragraphId: string): string {
  return `paragraph-${paragraphId}`;
}

export function App() {
  const [workspace, setWorkspace] = useState<Workspace>({ status: 'empty' });
  const fileInput = useRef<HTMLInputElement>(null);
  const current = workspace.status === 'ready' ? workspace : null;
  const uploading = workspace.status === 'uploading';

  async function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = '';
    if (!file || uploading) return;

    if (current && !window.confirm(`上传「${file.name}」会清空当前工作区的文件信息。继续上传吗？`)) {
      return;
    }

    // Only the document represented by the ready state can be previewed or exported.
    setWorkspace({ status: 'uploading', fileName: file.name });

    try {
      const paragraphs = await parseDocument(file);
      setWorkspace({ status: 'ready', fileName: file.name, paragraphs, selectedId: null });
    } catch (error) {
      const message = error instanceof Error ? error.message : '解析失败，请重试。';
      setWorkspace({ status: 'error', fileName: file.name, message });
    }
  }

  function locateParagraph(paragraphId: string) {
    if (!current) return;

    setWorkspace({ ...current, selectedId: paragraphId });
    document.getElementById(paragraphElementId(paragraphId))?.scrollIntoView({ block: 'nearest' });
  }

  function exportCurrentDocument() {
    if (!current) return;

    const result = JSON.stringify(current.paragraphs, null, 2);
    const url = URL.createObjectURL(new Blob([result], { type: 'application/json' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = `${current.fileName.replace(/\.docx$/i, '')}.json`;
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return (
    <main className="workspace">
      <header className="workspace-header">
        <div>
          <p className="product-name">Project B+</p>
          <h1>文档解析</h1>
        </div>
        <div className="actions">
          <input
            aria-label="DOCX 文件"
            accept=".docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
            disabled={uploading}
            hidden
            onChange={handleFileChange}
            ref={fileInput}
            type="file"
          />
          <button className="button" disabled={!current} onClick={exportCurrentDocument} type="button">
            导出 JSON
          </button>
          <button className="button button-primary" disabled={uploading} onClick={() => fileInput.current?.click()} type="button">
            {uploading ? '正在解析…' : '选择 DOCX'}
          </button>
        </div>
      </header>

      {current ? (
        <section aria-label="当前文档" className="document">
          <div className="document-header" role="status">
            <strong className="file-name">{current.fileName}</strong>
            <span className="document-count">{current.paragraphs.length} 段</span>
          </div>
          {current.paragraphs.length > 0 ? (
            <div className="document-body">
              <nav aria-label="段落目录" className="outline">
                <h2>段落目录</h2>
                <ol>
                  {current.paragraphs.map(({ paragraphId, order, text }) => (
                    <li key={paragraphId}>
                      <button
                        aria-controls={paragraphElementId(paragraphId)}
                        aria-pressed={current.selectedId === paragraphId}
                        className="outline-entry"
                        onClick={() => locateParagraph(paragraphId)}
                        type="button"
                      >
                        <span className="paragraph-order">{order}</span>
                        <span className="outline-text">{text || '空段落'}</span>
                      </button>
                    </li>
                  ))}
                </ol>
              </nav>
              <section aria-label="正文预览" className="preview">
                <h2>正文预览</h2>
                <ol className="preview-page">
                  {current.paragraphs.map(({ paragraphId, order, text }) => (
                    <li
                      className="preview-paragraph"
                      data-selected={current.selectedId === paragraphId}
                      id={paragraphElementId(paragraphId)}
                      key={paragraphId}
                    >
                      <span aria-label={`第 ${order} 段`} className="paragraph-order">{order}</span>
                      <p className={text ? undefined : 'empty-paragraph'}>{text || '空段落'}</p>
                    </li>
                  ))}
                </ol>
              </section>
            </div>
          ) : (
            <p className="no-paragraphs">这份文档没有可预览的正文段落。</p>
          )}
        </section>
      ) : workspace.status === 'error' ? (
        <section className="workspace-state" role="alert">
          <h2>{workspace.message}</h2>
          <p>{workspace.fileName}</p>
        </section>
      ) : (
        <section className="workspace-state" role="status">
          <h2>{uploading ? '正在读取正文段落' : '选择 DOCX 开始解析'}</h2>
          <p>{workspace.status === 'uploading' ? workspace.fileName : '单次上传一份文件，最大 10 MiB。'}</p>
        </section>
      )}
    </main>
  );
}
