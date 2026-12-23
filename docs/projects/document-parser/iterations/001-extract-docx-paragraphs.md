# 001 本地提取 DOCX 段落

状态 · 实现已验证，用户已反馈大概理解，亲手自检未记录

## 开工前

**本轮目标**是用一个本地入口读取合成 DOCX，把正文转换为有序的结构化段落。先理解文件读取、解析依赖和错误处理。上传 API、浏览器预览及版本存储按[应用路线](../README.md)进入后续轮次。

**输入与输出**以三段正文为基础，输出每段的 `paragraphId`、`order` 和 `text`。第二份样例在正文中插入空段落，用于验证边界。实现时再用损坏文件验证失败路径。段落锚点用于定位到原来源中的那一段，在同一文件和解析器版本下应当可重复。

| 验收用例 | 预期结果 |
| --- | --- |
| 解析三段正文 | 三段顺序正确，每段文本及段落 ID 有对应关系。 |
| 重复解析同一份文件 | 段落 ID 和顺序保持一致。 |
| 损坏的 DOCX | 可以从错误看出文件打不开或解析失败，调用方能区分成功与失败。 |

### 第一步 预测空段落会怎样输出

查看[基础样例](../../../../packages/test-fixtures/document-parser/001-three-paragraphs.docx)和[含空段落的样例](../../../../packages/test-fixtures/document-parser/001-with-empty-paragraph.docx)。后一份文件的原始段落如下。

| 原文段落 | 内容 |
| --- | --- |
| 1 | Submit the form within 30 days. |
| 2 | 空段落 |
| 3 | Keep the attachment for records only. |
| 4 | Save the submission receipt. |

**已选规则。** 保留空段落，输出四条记录，空段的文本为 `""`。`order` 从 1 开始，表示原文件中正文直属段落的顺序。因此「附件仅供存档」一段的 `order` 是 3。

保留空段落可以保存正文的段落结构。后续预览或对比只显示非空段时，仍能用原始位置回到同一版本的文件。跨版本对齐时，段落可能发生插入或移动，需要结合文本和上下文判断对应关系。

学习复盘确认了过滤的位置。保留完整解析结果，展示时再隐藏空段落，已经分配的 `order` 和 `paragraphId` 随记录保留。实测完整结果的编号是 `1, 2, 3, 4`，过滤后的可见结果为 `1, 3, 4`。切回完整结果即可恢复第 2 段。

## 实现与验收

- [命令行入口](../../../../apps/document-parser/api/src/cli.ts)读取文件，成功时输出 JSON，失败时输出原因并返回非零退出状态。
- [段落解析](../../../../apps/document-parser/api/src/parse-docx.ts)从容器读取 UTF-8 编码的 `word/document.xml`，按 `body` 的直属段落遍历。`order` 在这里产生，`paragraphId` 由文件内容 SHA-256 加段落位置组成。同一份文件重跑得到相同的 ID。 [Microsoft WordprocessingML 文档结构](https://learn.microsoft.com/en-us/office/open-xml/word/how-to-open-and-add-text-to-a-word-processing-document)
- [测试](../../../../apps/document-parser/api/test/parse-docx.test.ts)覆盖原始顺序、空段落、稳定锚点、截断文件，以及多个文本 run、制表符和换行。本轮的顺序范围是正文直属段落，表格内段落等其他结构在后续轮次扩展。

从仓库根目录运行下面的命令。

```sh
pnpm --filter @project-b-plus/document-parser-api parse ../../../packages/test-fixtures/document-parser/001-with-empty-paragraph.docx
pnpm --filter @project-b-plus/document-parser-api test
pnpm --filter @project-b-plus/document-parser-api typecheck
```

实际导出四条记录。第 2 条文本为空，第 3 条是 `Keep the attachment for records only.`。截断文件测试能读到容器错误。5 个测试及 TypeScript 检查已通过。

## 学习自检

1. 亲手运行第一条命令，对照第 2 条和第 3 条记录。
2. 找到解析函数末尾的 `filter` 和 `map`。说明程序为什么会保留空段落，以及哪一步把「附件仅供存档」编号为 3。
3. 预判如果有人在编号前过滤空文本，哪一条会发生位置变化。走一遍损坏文件测试，确认错误从哪一层出来。

## 协作记录

- 学习者解释了保留空段的理由，避免改变原来的结构，方便未来对比、对齐与恢复。已经确认过滤只影响展示，`order` 和 `paragraphId` 继续使用原始值。
- 后续追问段落 ID 的生成规则和解析产物与 Word 原件的关系。相关文件结构、解析原理和映射方案见 [Word 知识笔记](../../../learning/knowledge/docx-and-parsing.md)。
- 学习者在进入第 003 轮前明确反馈前两轮已经大概了解。亲手执行上述命令的结果未在对话中记录。
