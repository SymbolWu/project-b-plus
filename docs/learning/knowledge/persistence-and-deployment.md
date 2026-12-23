# 文件持久化、版本和独立部署

对应 [第 004 轮](../../projects/document-parser/iterations/004-file-versions-and-deployment.md)。

## 1. 为什么要持久化

上传文件进入 Node.js 后，最开始在请求内存中。如果把文件内容和解析结果只保存在内存，应用进程退出后就无法继续查看原件，也无法按原来的版本回查 AI 校对证据。

本轮将原始文件保存到磁盘，将可查询的信息存入 PostgreSQL。这样重新启动应用时，服务可以根据原来的版本标识读取记录，避免每次查询都重新解析文件。

| 保存位置 | 保存内容 |
| --- | --- |
| 原件目录 | 以 SHA-256 命名的原始 DOCX 字节。 |
| `document_versions` | UUID、内容指纹、原始文件名、字节数、创建时间。 |
| `document_parses` | 文件版本 UUID、解析器版本号、段落数组、解析时间。 |

文件版本 ID 用于引用存储的文件快照，`sha256` 用于识别文件内容。解析器版本把数据原件与处理算法的版本区分开。现有段落数组存为 PostgreSQL 的 `JSONB`，适合当前一次读取整份解析结果的任务，未来需要逐段检索时再根据实际查询方式设计表结构和索引。 [建表 SQL](../../../apps/document-parser/api/migrations/001-document-versions.sql)

| 输入的变化 | 文件版本 | 解析快照 |
| --- | --- | --- |
| 完全相同的文件，解析器版本相同 | 复用 | 复用 |
| 只改文件名，保持字节相同 | 复用，保留首次成功入库的文件名 | 复用 |
| 文件字节相同，解析器版本升级 | 复用 | 新增一个解析器版本的结果 |
| 文件内容字节发生变化 | 新建 | 为新文件创建快照 |

给解析算法带来实际输出变化时，需要显式维护 `currentParserVersion`。当前值是 `docx-body-v1`。旧版本查询由文件版本 ID 与解析器版本共同决定。这给后续 AI 校对和人工审批绑定固定输入提供了基础。

当前 `versionId` 标识文件内容快照。将不同内容快照归入同一份业务文档、同一案件或组织的关系留到行业产品中设计。

## 2. 原件怎样写到磁盘

如果直接在最终路径逐步写入大文件，另一个并发请求可能读到正在写的文件，进程中断也可能留下不完整的目标文件。本轮使用临时文件和完整文件发布的方式。

1. 根据文件字节计算 SHA-256，原件最终路径为 `<sha256>.docx`。已经存在的内容可以复用。
2. 在同一个原件目录内用独立临时文件名写入完整字节，独占创建并请求刷新文件内容。
3. 用硬链接将完成的文件发布到最终路径。另一个请求已经发布时，处理 `EEXIST` 并复用该原件。
4. 正常结束或可捕获的错误路径中删除临时文件。

在原件准备好后才开始两张数据库表的事务。数据库故障时可以留下完整原件，下一次上传复用同一内容并重新写入数据库。若进程在临时文件写入中被强制结束，还可能留待清理的临时文件。两套存储的清理、共享存储和更强的持久化保证可随实际部署要求扩展。

 [原件存储代码](../../../apps/document-parser/api/src/originals-store.ts) · [事务与幂等知识](backend-reliability.md)

## 3. 接口和版本回查

原来的 `POST /documents/parse` 成功时仍返回段落数组。在配置 PostgreSQL 后，接口会先完成持久化再响应，并带上两个版本响应头。

| 接口或字段 | 用途 |
| --- | --- |
| `X-Document-Version-Id` | 本次输入对应的文件快照 ID。 |
| `X-Parser-Version` | 当前解析结果所属的解析器版本。 |
| `GET /documents/versions/:versionId/parses/:parserVersion` | 查回保存的版本元数据和段落。 |
| `GET /health` | 检查应用及已配置的数据库连接，`persistence` 表示是否启用版本存储。 |

设置 `DOCUMENT_PARSER_DATABASE_URL` 启用数据库持久化，`DOCUMENT_PARSER_ORIGINALS_DIR` 指定原件目录。未设置数据库 URL 时仍可运行前两轮的纯解析练习，此模式不会产生文件版本记录，版本回查返回 `503`。独立 Compose 部署默认启用持久化。 [API Controller](../../../apps/document-parser/api/src/documents.controller.ts) · [模块配置](../../../apps/document-parser/api/src/app.module.ts)

## 4. 数据库迁移是什么

每个开发者和部署环境的数据库都需要相同的表结构。手动执行建表语句容易漏步骤，修改后的结构也难以追踪。迁移把数据库结构的演进写入有编号的 SQL 文件，由程序或部署过程按记录执行。

本轮首次启动时，程序检查 `document_parser_migrations` 表中的迁移 ID。若 `001-document-versions` 尚未应用，就在事务里建表并记录这次迁移；后续启动读取记录。使用 PostgreSQL 事务级 advisory lock 来协调多个启动中的迁移过程。以后增加结构变化时，继续增加迁移记录，保留已有数据。

 [版本服务的 migrate 方法](../../../apps/document-parser/api/src/document-versions.ts) · [迁移 SQL](../../../apps/document-parser/api/migrations/001-document-versions.sql)

## 5. Docker 部署的基础概念

| 概念 | 本轮中的具体含义 |
| --- | --- |
| Image 镜像 | 打包好的应用运行环境与代码，例如 Node.js 镜像和构建后的应用镜像。 |
| Container 容器 | 镜像的一次运行实例。应用与数据库各有自己的容器。 |
| Volume 数据卷 | 数据目录独立于某个容器的生命周期，新容器可以重新挂载已有卷。 |
| Compose | 描述多个服务、构建、端口、环境变量、依赖和数据卷。 |
| Health check | 检查服务是否能提供基本功能，Compose 等 PostgreSQL 健康后再启动应用。 |

当前一个应用镜像同时运行 NestJS API 和构建好的 React 静态页面，PostgreSQL 使用独立镜像。应用端口只发布到本机回环地址。

两个持久化卷分别保存 `postgres_data`（PostgreSQL 数据）与 `originals_data`（原始文件）。只重启或重建容器后，重新挂载原卷便能按原版本回查；完整的来源追溯依赖两个卷的内容。

本轮使用干净环境实测，构建并启动 Compose 后通过浏览器上传合成 DOCX，重建应用和数据库容器，再查回原版本及其段落，并验证磁盘原件的 SHA-256。镜像仓库网络连接不畅时，实际使用官方镜像的公共镜像源成功完成构建。
 [Compose 配置](../../../infra/document-parser/compose.yaml) · [Dockerfile](../../../infra/document-parser/Dockerfile) · [Docker 数据卷](https://docs.docker.com/engine/storage/volumes/) · [Docker 启动顺序](https://docs.docker.com/compose/how-tos/startup-order/)

## 6. 在后续能力中怎样复用

- AI 校对保存输入的文件快照、解析器版本、提示词和模型配置，使同一次运行的证据可以回查。
- 人工复核保存确认时的具体版本，之后的编辑生成新的修订状态。
- 批处理任务保存运行状态和幂等键，重启后根据已完成的步骤继续处理。
- 医药译审和银行脱敏复用这些版本、持久化和失败恢复能力。

完整的启动命令、并发上传、事务回滚和版本回查练习见 [第 004 轮任务卡](../../projects/document-parser/iterations/004-file-versions-and-deployment.md)。其数据库集成测试可通过 `DOCUMENT_PARSER_TEST_DATABASE_URL` 连接测试数据库执行，会创建自己的临时 schema 和原件目录。
