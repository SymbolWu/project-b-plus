# 应用文档索引

项目目录与源码中的应用同名。应用开始时用自己的 `README.md` 记录范围和当前进度。每轮在 `iterations` 下保存一张任务卡，文件名采用 `001-任务名.md` 形式，编号在各应用内分别递增。用[模板](../learning/iteration-template.md)维护同一张卡的计划、实现与复盘。

| 应用 | 文档目录 | 当前状态 |
| --- | --- | --- |
| 文档解析 | [document-parser](document-parser/README.md) | 第 004 轮实现与部署已验证，学习者进入后端概念和自检阶段 |
| AI 校对 | [ai-proofreading](ai-proofreading/) | 待开始 |
| 人工复核 | [human-review](human-review/) | 待开始 |
| 能力工作台入口 | [workbench](workbench/) | 待开始 |
| 医药译审 | [pharma-translation-review](pharma-translation-review/) | 待开始 |
| 参考资料检索 | [reference-search](reference-search/) | 待开始 |
| 批处理 Worker | [processing-worker](processing-worker/) | 待开始 |
| MCP Server | [mcp-server](mcp-server/) | 待开始 |
| PDF 脱敏 | [pdf-redaction](pdf-redaction/) | 待开始 |
| 银行脱敏审批 | [bank-redaction-review](bank-redaction-review/) | 待开始 |

应用专属的接口说明或独立设计文档就近保存，跨应用的约定放到 [architecture](../architecture/)。[项目总案](<../Project B+ 项目总案.md>) 记录各应用之间的交接与总体开发顺序。
