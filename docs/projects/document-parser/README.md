# 文档解析与证据定位

接收一份 DOCX，提取正文段落及可复现的定位信息。四轮实现已完成独立上传、预览、定位、导出以及持久化部署。解析结果将作为 AI 校对的样例输入。项目源码在 [document-parser](../../../apps/document-parser/)。

| 轮次 | 可验收结果 | 状态 |
| --- | --- | --- |
| [001 本地提取 DOCX 段落](iterations/001-extract-docx-paragraphs.md) | 在本地输入一份合成文件，输出有序段落，能识别损坏文件。 | 实现已验证，用户已反馈大概理解 |
| [002 上传 DOCX 并返回解析结果](iterations/002-upload-docx.md) | NestJS 接收文件，返回同样的解析结果和明确的错误。 | 实现已验证，用户已反馈大概理解 |
| [003 浏览器上传、预览与段落定位](iterations/003-preview-and-locate.md) | React 上传并显示解析结果，点击段落定位，支持导出 JSON。 | 实现已验证，用户同意推进下一轮 |
| [004 文件版本、事务与独立部署](iterations/004-file-versions-and-deployment.md) | 保存原件与解析版本，验证并发去重、回滚和重启恢复。 | 实现与部署已验证，已讲解基础概念，待学习自检 |

每一轮按[项目学习指南](../../learning/README.md)完成代码验收和学习自检。完整学习反馈和未完成的自检统一记录在[当前进度与交接](../../STATUS.md)。
