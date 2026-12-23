# Project B+ Monorepo

面向企业文档处理的能力工作台及行业应用。当前文档解析能力已完成四轮开发与独立部署验证，包括 DOCX 解析、上传预览、证据定位、版本持久化和并发失败恢复。其他能力按项目总案逐步开发。

## 应用

同一能力的 `web` 与 `api` 分别是 React 页面和 NestJS 服务的工作区入口。每项能力可单独部署并载入自己的样例。行业应用通过能力 API 组装流程，共用的界面组件放入 `packages/ui`。

| 目录 | 职责 | 开发顺序 |
| --- | --- | --- |
| `apps/document-parser/{web,api}` | 单份 DOCX 上传、正文解析、证据定位和结果导出。 | 1 |
| `apps/ai-proofreading/{web,api}` | 用标准解析样例运行规则及模型校对，生成带证据的问题单。 | 2 |
| `apps/human-review/{web,api}` | 导入样例问题单，完成双栏复核、修订与反馈。 | 3 |
| `apps/workbench` | 能力入口和样例导航。各能力保有独立访问地址。 | 首批能力可试用后 |
| `apps/pharma-translation-review/{web,api}` | 组装前三项能力，加入译审案件、审批和交付。 | 4 |
| `apps/reference-search/{web,api}` | 检索术语与参考资料，查看来源、版本和排序。 | 5 |
| `apps/processing-worker` | 运行批量解析与校对任务，记录进度并支持失败重试。 | 5 |
| `apps/mcp-server` | 统一对外提供 MCP 工具，复用能力 API 的授权和业务逻辑。 | 5 |
| `apps/pdf-redaction/{web,api}` | 独立完成 PDF 敏感区域复核、脱敏副本生成和成品复检。 | 6 |
| `apps/bank-redaction-review/{web,api}` | 将 PDF 脱敏接入银行案件、岗位审批和外发授权。 | 6 |

## 共享包

| 目录 | 职责 |
| --- | --- |
| `packages/contracts` | 文档版本、证据锚点、校对问题和人工决定的共享数据契约。 |
| `packages/ui` | 可复用的文档预览、证据定位和问题列表组件。 |
| `packages/api-client` | 基于共享契约的 HTTP 客户端，供工作台和行业应用调用能力 API。 |
| `packages/test-fixtures` | 合成 DOCX、解析结果和审校样例，供独立试用、测试和能力交接验证。 |

应用各自管理业务状态与数据库迁移。单应用测试放在对应应用内，跨应用验收放在 `tests/e2e`，部署配置放在 `infra`。

## 当前开发与运行

[当前进度与交接](docs/STATUS.md)记录已验证的四轮任务、学习反馈和后续路线。第 004 轮的学习重点是数据库事务、并发、幂等、文件版本、持久化和部署。

从仓库根目录运行以下命令，使用 Docker Compose 启动文档解析应用及 PostgreSQL。

```sh
docker compose -f infra/document-parser/compose.yaml up -d --build --wait
```

在浏览器打开 http://127.0.0.1:8080，选择 `packages/test-fixtures/document-parser/` 中的合成 DOCX。遇到基础镜像下载问题、需要本地开发或运行 SQL 自检时，参考[第 004 轮任务卡](docs/projects/document-parser/iterations/004-file-versions-and-deployment.md)。

本地开发使用 Node.js 24 和项目指定版本的 pnpm。从根目录安装依赖。

```sh
pnpm install --frozen-lockfile
```

各轮测试、启动命令和设计决定见[文档解析迭代索引](docs/projects/document-parser/README.md)。

## 文档

[文档索引](docs/README.md)包含学习指南、知识笔记、任务卡模板和各应用的迭代入口。

[Project B+ 项目总案 v0.7](<docs/Project B+ 项目总案.md>) 记录产品矩阵和技术路线，来源于独立的职业规划仓库。新 Codex 项目对话从[当前进度与交接](docs/STATUS.md)恢复上下文。
