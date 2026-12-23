# Word 文档原理、解析与证据定位

对应 [第 001 轮](../../projects/document-parser/iterations/001-extract-docx-paragraphs.md)、[第 002 轮](../../projects/document-parser/iterations/002-upload-docx.md) 和 [第 003 轮](../../projects/document-parser/iterations/003-preview-and-locate.md)。

## 1. DOCX 的三层结构

DOCX 使用 Office Open XML 格式。可以从文件容器、内容结构和页面排版三个层面理解。

| 文件部件 | 用途 |
| --- | --- |
| ZIP 容器 | 把 XML、图片及其他文件部件打包到同一个文件。 |
| `[Content_Types].xml` | 声明各部件的内容类型。 |
| `_rels/.rels` | 记录包级关系，包括指向主文档部件的关系。 |
| `word/document.xml` | 通常保存正文内容及段落等结构。 |
| `word/styles.xml`、`word/numbering.xml` | 保存样式与编号规则。 |
| `word/_rels/document.xml.rels` | 记录正文部件与其他资源之间的引用关系。 |

带图片、页眉、页脚、批注、脚注等内容的文件还会包含对应的部件。可用 ZIP 工具查看内部文件。B+ 当前直接读取常见的正文路径 `word/document.xml`。 [Microsoft · OPC 文件包](https://learn.microsoft.com/en-us/previous-versions/windows/desktop/opc/open-packaging-conventions-overview)

正文 XML 可以类比熟悉的前端 DOM 结构，样式文件提供类似 CSS 的规则。Word 根据正文、样式、字体、纸张和页边距等条件计算换行与分页。

| XML 元素 | 含义 |
| --- | --- |
| `w:document` / `w:body` | 主文档及正文容器。 |
| `w:p` | 段落。空段落也可以独立存在。 |
| `w:r` | Run，具有一组字符属性的片段。 |
| `w:t` | 文本节点。一个段落的文字可能分布在多个 run 内。 |
| `w:tab` / `w:br` / `w:cr` | 制表符与显式换行元素。 |
| `w:tbl` / `w:tr` / `w:tc` | 表格、行、单元格，单元格内还可以含段落。 |
| `w:sectPr` | 节属性，包括纸张大小、页边距等设置。 |

一段话中某个词改成粗体，Word 可能把文字拆成多个 run，原来的段落结构仍然存在。提取文本时按顺序拼接这些片段。字号改变导致一段话占用更多行或跨页时，其正文段落位置仍可保持。因此证据定位需要保留文档结构中的位置。
 [Microsoft · WordprocessingML 文档结构](https://learn.microsoft.com/en-us/office/open-xml/word/structure-of-a-wordprocessingml-document) · [Word 表格结构](https://learn.microsoft.com/en-us/office/open-xml/word/working-with-wordprocessingml-tables) · [节属性](https://learn.microsoft.com/en-us/dotnet/api/documentformat.openxml.wordprocessing.sectionproperties)

## 2. 解析是怎样进行的

从上传的 `Buffer` 出发，读取 ZIP 中的正文部件，再把 XML 字节通过 UTF-8 解码为字符串、交给 XML 解析器生成元素树。随后读取 `w:body` 的直属 `w:p`，遍历其 run，按顺序拼接文字，将制表符和段内换行转换成相应字符。

| 环节 | 当前代码 | 成功条件 |
| --- | --- | --- |
| 读取 ZIP 容器 | `readDocumentXml` | 正文部件存在且能读取，解压后的正文大小符合限制。 |
| 读取结构 | `readBody` | XML 能解码和解析，根元素属于支持的 Word 命名空间，存在正文主体。 |
| 文本提取 | `readParagraphText` | 读取支持的行内结构与文字，保留段落内的顺序。 |
| 生成结果 | `parseDocx` | 每个正文直属段落对应一条记录。 |

容器读取阶段通过 `try/catch` 捕获解压错误，并直接把读到的正文传递给下一环节，避免校验一遍、解析时再解压一遍。当前成功代表支持范围内的正文读取和提取成功。对完整 OPC 文件包的校验、表格及其他内容部件仍属于扩展范围。 [解析代码](../../../apps/document-parser/api/src/parse-docx.ts)

## 3. 空段落、order 和 paragraphId

[含空段落的合成样例](../../../packages/test-fixtures/document-parser/001-with-empty-paragraph.docx) 中有四个正文直属段落。简化后的正文片段如下。

```xml
<w:p><w:r><w:t>Submit the form within 30 days.</w:t></w:r></w:p>
<w:p/>
<w:p><w:r><w:t>Keep the attachment for records only.</w:t></w:r></w:p>
```

第 2 段是真实存在的空段落。解析时为它保留 `order: 2` 和空字符串，第 3 段的 `order` 仍然是 3。即使展示时选择隐藏空段，剩下的记录也保留分配好的原始序号和 ID。这个决定来自第 001 轮的讨论，目的是让对比、对齐和后续定位能回到同一版文档的结构。

当前段落 ID 的生成规则是 `SHA-256(整份 DOCX 的原始字节):p<order>`。同一文件重新上传可得到相同 ID，改文件名也不影响字节指纹。编辑后保存 DOCX，如果文件字节发生变化，指纹和段落 ID 会随之变化。跨版本对应关系需要进一步的段落对齐。

以后 AI 校对的问题可以记录具体文件版本、解析器版本、段落 ID 和段内文本范围，人工复核界面根据这些信息定位到对应的原文。

## 4. 文件入口与前后端错误处理

第 002 轮讨论了先识别请求边界，再调用正文解析器的做法。

| 场景 | 响应及行为 |
| --- | --- |
| 请求缺少文件 | Controller 入口返回 `400 / FILE_REQUIRED`，显示「当前请求未包含文件信息」。 |
| 收到文件但正文读取失败 | 解析器抛出 `InvalidDocxError`，Controller 映射为 `422 / INVALID_DOCX`，显示「文件已损坏，请检查」。 |
| 文件或正文超过大小上限 | 上传层限制文件体积为 10 MiB，解析层限制正文 XML 为 16 MiB，超限返回 `413`。 |

浏览器的 `fetch` 收到 HTTP 422 时仍有 Response 对象，通过 `response.ok` 判断并读取服务端错误内容。连接失败等无法取得响应的情况会进入请求的异常处理。

第 003 轮确定了替换文件的行为。已有 A 时选择 B，先提示会清空当前工作区，取消则保留 A，确认则立即清空旧预览与选中段落。预览和 JSON 导出共用成功状态。B 失败时只展示错误，导出禁用，避免误下载旧文件。 [上传 Controller](../../../apps/document-parser/api/src/documents.controller.ts) · [前端请求](../../../apps/document-parser/web/src/parse-document.ts) · [工作区](../../../apps/document-parser/web/src/App.tsx)

## 5. 解析映射和将来的 Word 交付

目前的三个段落字段能生成一份包含已提取文字和空段落的新 DOCX。原件的字符格式、表格、图片、引用关系、批注等结构需要基于原件保留。

| 交付需求 | 可能的处理方式 |
| --- | --- |
| 下载原文件 | 返回持久化保存的文件字节，可保持字节级一致。 |
| 在线审校、问题单 | 保存解析结果、证据位置和人工确认的修改。 |
| 统一格式的交付稿 | 用模板和审定内容生成新的 DOCX。 |
| 保留原样式的修改稿 | 从对应版本的 DOCX 复制副本，在指定 XML 位置应用审核通过的修改。 |

为了将来能进行局部回写，可以保存原件、文件版本与解析器版本，以及文本和原件的对应关系。细粒度的段内字符范围到 XML 文本节点的映射可在同一原件和解析器版本上重建。修改记录保存目标版本、段落、范围、原文字、替换文字和人工确认记录。修改文字长度可能重新触发 Word 排版，原结构和样式的保留与视觉分页是不同的验收要求。

**已确认的范围决定。** 当前产品形态和 Word 交付需求尚未确定，暂时推迟原版式回写练习。第 004 轮先保存原件和版本，后续根据实际行业产品的交付形态决定是否实施。
