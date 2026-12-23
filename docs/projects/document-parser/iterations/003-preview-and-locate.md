# 003 浏览器上传、预览与段落定位

状态 · 实现已验证，用户同意推进下一轮，逐项自检未记录

## 开工前

第 002 轮已经能通过 `POST /documents/parse` 上传 DOCX 并获取段落。第 003 轮在 [文档解析 Web 应用](../../../../apps/document-parser/web/) 用 React 接上这个接口。上传后可以浏览正文、点击段落定位，并下载当前解析结果的 JSON。

**学习重点**是跟完一条文件请求。先看浏览器怎样通过 `FormData` 发送名为 `file` 的字段，再看服务端状态码和响应体怎样决定界面显示。解析接口在这一轮继续使用第 002 轮的约定。

预览展示接口返回的正文段落。列表和预览共用 `paragraphId` 关联段落，`order` 用于显示原始顺序。空段在预览里用「空段落」标识，导出的 `text` 仍是空字符串。文件版本和原件存储在第 004 轮练习。

## 已确认的设计

工作区已有 A 时，选择 B 会在发送请求前提示「会清空当前工作区的文件信息」。取消确认，A 继续展示并可导出。确认上传，工作区立即进入上传中状态，清空 A 的预览和定位，禁用导出。B 成功后，预览和导出都绑定 B。B 失败时，界面显示 B 的错误并允许重试，导出继续禁用。

预览和导出读取同一个成功状态。文件名和段落一起更新。导出以当前预览文档的文件名生成 `.json`，内容是当前预览所用的段落数组。

## 实现与验收

- [工作区](../../../../apps/document-parser/web/src/App.tsx) 管理上传确认、工作区状态、段落定位和 JSON 下载。
- [解析请求](../../../../apps/document-parser/web/src/parse-document.ts) 构建 `FormData`，根据 HTTP 状态和响应体处理成功与失败。
- [Vite 本地配置](../../../../apps/document-parser/web/vite.config.ts) 将浏览器发到 `/documents` 的请求转发到 `127.0.0.1:3000` 上的 NestJS 服务。 [Vite 代理配置](https://vite.dev/config/server-options#server-proxy)

从仓库根目录在两个终端运行以下命令。如果已经启动第 002 轮的 API，直接执行第二条。浏览器打开 Vite 输出的地址。

```sh
pnpm --filter @project-b-plus/document-parser-api start
pnpm --filter @project-b-plus/document-parser-web dev
```

| 浏览器验收 | 实测结果 |
| --- | --- |
| 上传[含空段落的样例](../../../../packages/test-fixtures/document-parser/001-with-empty-paragraph.docx) | `200`，页面显示四段，点击第 3 段高亮附件段，导出 JSON 保留四条记录及第 2 段的空文本。 |
| 已有 A，选择另一个文件后取消 | 未发送新请求，A 仍然可见且可导出。 |
| 已有 A，确认上传损坏的 B | 请求期间清空 A 并禁用导出。API 返回 `422` 后，页面显示「文件已损坏，请检查」，导出仍禁用。 |
| 失败后上传[另一份有效样例](../../../../packages/test-fixtures/document-parser/001-three-paragraphs.docx) | `200`，页面和下载内容都指向当前文件，JSON 有三条记录。 |

在 Chrome 中实测了上述路径，另检查了 390 像素宽的页面布局与定位。Web 类型检查及构建通过，API 类型检查和 9 个回归测试通过。

若要亲手复现损坏文件，从仓库根目录运行以下命令。它把样例的前一半写到临时文件，并打印可选择的路径。

```sh
node --input-type=module <<'JS'
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const original = readFileSync('packages/test-fixtures/document-parser/001-with-empty-paragraph.docx');
const damaged = join(mkdtempSync(join(tmpdir(), 'b-plus-docx-')), 'damaged.docx');
writeFileSync(damaged, original.subarray(0, Math.floor(original.length / 2)));
console.log(damaged);
JS
```

## 学习自检

### 1. 看懂一次正常上传

1. 打开浏览器开发者工具的 **Network**，再上传[含空段落的样例](../../../../packages/test-fixtures/document-parser/001-with-empty-paragraph.docx)。
2. 点开这次发往 `/documents/parse` 的请求。在 **Payload** 里找到 `file`，在 **Response** 里确认返回了四条段落记录。挑一条看看它的 `paragraphId`、`order` 和 `text`。
3. 对照 [Vite 配置](../../../../apps/document-parser/web/vite.config.ts)，试着用一句话讲清楚浏览器把文件发给谁，Vite 又把请求转给谁。

### 2. 跟一次失败的上传，看看旧预览何时清空

1. 保持正常文件的预览，选择上面生成的 `damaged.docx`，在提示框里确认上传。观察旧文件预览是否消失、导出按钮还能不能点。
2. 在 **Network** 点开这次请求，确认状态码是 `422`。再看 **Response** 里的 `message`，和页面上的错误提示对照一下。
3. 打开[工作区代码](../../../../apps/document-parser/web/src/App.tsx)，从 `handleFileChange` 往下读。找出哪次状态更新让旧预览消失，再看导出按钮在什么状态下才可用。
4. 打开[请求代码](../../../../apps/document-parser/web/src/parse-document.ts)，对照 `!response.ok` 和 `catch`，判断服务端返回 `422` 时会走哪条分支，浏览器没收到 HTTP 响应时又会走哪条。

### 3. 看懂点击目录为什么能定位到原文

1. 重新上传含空段落的样例，点击目录中的第 3 段，确认正文预览里高亮的是附件那段。
2. 在[工作区代码](../../../../apps/document-parser/web/src/App.tsx)里找到 `locateParagraph`。顺着它的参数看，目录传入了什么值，预览里的每个段落又用什么值生成元素 ID？
3. 想象以后页面隐藏第 2 个空段。附件段会成为屏幕上可见的第 2 段。说说它的原始 `order` 和 `paragraphId` 该怎么处理，以及点击目录时为什么仍然能找到它。

## 协作记录

- 学习者选择上传前提示会清空工作区，导出以当前工作区展示的文件为准。实现采取替换确认框和统一的成功状态，浏览器实测取消、确认后失败及再次上传均符合决策。
- 学习者指出最初的自检表述难懂，任务卡已改成明确的操作顺序，写明需要查看的字段、函数和预期结果。
- 随后学习者同意进入第 004 轮，并要求扩大单轮练习步幅、提高后端学习占比。认为浏览器查看请求过于基础。后续教学按 [学习指南中的教学节奏](../../../learning/README.md#教学节奏) 调整。逐项自检的实际操作结果未记录。
