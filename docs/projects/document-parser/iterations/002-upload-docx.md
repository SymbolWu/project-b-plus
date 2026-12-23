# 002 上传 DOCX 并返回解析结果

状态 · 实现已验证，用户已反馈大概理解，亲手自检未记录

## 开工前

第 001 轮已验证本地 DOCX 解析。本轮在 [document-parser API](../../../../apps/document-parser/api/) 加一个 NestJS 的 `POST /documents/parse`。传入一份合成 DOCX，直接返回现有解析函数的 JSON。浏览器预览与文件持久化放在[后续轮次](../README.md)。

本轮输入是 `multipart/form-data` 的 `file` 字段，服务端限制为单文件及明确的上传大小。成功结果保留 `paragraphId`、`order` 和 `text`。错误响应给调用方稳定的错误码和可读提示。 [NestJS 文件上传指南](https://docs.nestjs.com/techniques/file-upload)

`HTTP 请求 → NestJS 提取 file → 校验文件是否齐备 → 调用现有 parseDocx → 返回 JSON 或错误状态`

| 验收输入 | 预期结果 |
| --- | --- |
| 上传含空段落的样例 | `200`，返回四条记录。空段在第 2 条，附件段 `order` 仍是 3。 |
| 请求缺少 `file` 字段 | `400` / `FILE_REQUIRED`。提示「当前请求未包含文件信息」，在入口返回。 |
| `file` 是已收到但损坏的 DOCX | `422` / `INVALID_DOCX`。提示「文件已损坏，请检查」。 |
| 上传文件超过 10 MiB | `413`。在接收层拒绝体积过大的请求。 |

状态码是本轮的接口约定。`400` 用于请求缺少必要输入，`422` 用于请求已能读取、文件内容无法处理。 [HTTP 语义 RFC 9110](https://www.rfc-editor.org/rfc/rfc9110.html#name-422-unprocessable-content)

## 已确认的设计

缺少 `file` 时，Controller 校验失败并返回提示。收到文件后，Controller 把文件字节交给 `parseDocx`。容器和正文校验分别由解析模块内的 `readDocumentXml` 与 `readBody` 负责。它们一边校验、一边返回读出的 XML 或正文，段落提取接着用这个结果。

解析模块用 `InvalidDocxError` 区分文件内容错误，Controller 将它映射到 `422` 和用户提示。上传层限制文件体积为 10 MiB，解析模块继续保护解压后的正文上限。超限走 `413`。意外错误继续交给 NestJS 的异常处理。 [NestJS 异常处理指南](https://docs.nestjs.com/exception-filters)

## 实现与验收

- [应用入口](../../../../apps/document-parser/api/src/server.ts)启动 NestJS，默认在本机 `127.0.0.1:3000` 监听。
- [上传 Controller](../../../../apps/document-parser/api/src/documents.controller.ts)读取文件并将已知错误转换为 HTTP 响应。
- [DOCX 解析模块](../../../../apps/document-parser/api/src/parse-docx.ts)负责容器、正文与段落提取，CLI 仍可调用。
- [HTTP 测试](../../../../apps/document-parser/api/test/upload-docx.test.mjs)用临时本地端口验证四个状态。第 001 轮的五个解析测试同时运行，9 个测试及类型检查均已通过。

在仓库根目录启动服务。

```sh
pnpm --filter @project-b-plus/document-parser-api start
```

在另一终端从仓库根目录发两种请求。

```sh
curl -si -F 'note=missing file' http://127.0.0.1:3000/documents/parse
curl -si -F "file=@$PWD/packages/test-fixtures/document-parser/001-with-empty-paragraph.docx" \
  http://127.0.0.1:3000/documents/parse
```

还可以运行 `pnpm --filter @project-b-plus/document-parser-api test` 查看损坏文件和上传超限的验收用例。

## 学习自检

1. 亲手发一次缺文件的请求，指出 Controller 哪一处直接返回 `400`。
2. 沿损坏文件测试找出容器读取、抛出 `InvalidDocxError`、映射为 `422` 这三步。
3. 解释为什么容器读取阶段可以同时做校验和取出正文，以及这样怎样避免二次解压。

## 协作记录

- 学习者提出缺少文件时直接返回，收到损坏 file 才进入正文读取校验，并给出两个错误提示。双方确认容器读取与正文解析各有明确的阶段，读取后的正文可以直接传给下一环节。
- 学习者追问「容器读取」的含义、判断 Word 文件损坏的依据，以及读取成功或 `try/catch` 捕获异常的过程。已经讲解 ZIP 解压、正文部件存在性、XML 解码及根元素与正文验证，详见 [DOCX 解析原理](../../../learning/knowledge/docx-and-parsing.md#2-解析是怎样进行的)。
- 学习者在进入第 003 轮前明确反馈前两轮已经大概了解。亲手执行 HTTP 自检的过程未记录。
