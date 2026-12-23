# 004 文件版本、事务与独立部署

状态 · 实现与部署已验证，基础概念讲解已提供，待学习自检

## 开工前

把第 003 轮的浏览器上传接到一个重启后还能查回结果的服务。上传有效 DOCX 时，保存原始文件、创建文件版本，并保留本次解析结果。工作台继续展示段落和导出 JSON。

本轮从同一个例子练四件事。

| 后端问题 | 要理解的技术 |
| --- | --- |
| 原件、文件版本和解析结果怎样关联？ | 原件用 SHA-256 寻址。PostgreSQL 保存版本元数据，解析快照记录解析器版本和段落数组。外键保证快照能找到文件版本。 |
| 同一份文件同时到达两次，怎样只创建一份？ | 用唯一约束和 `ON CONFLICT` 处理竞争。把原件、文件版本和解析器版本的去重条件分别讲清楚。 |
| 文件已写完，但数据库写到一半失败，最终会留下什么？ | 在同一个数据库连接上执行事务，回滚未完成的业务记录。用内容寻址让下一次上传能复用已写好的原件。 |
| 进程和容器重启后，哪些东西必须保留？ | 配置、迁移、健康检查、数据库卷和原件卷。应用进程可替换，持久化数据跟着卷走。 |

### 动手前先预测

假设两个请求上传完全相同的 DOCX。先回答两题，再看后面的实现和实测。

1. 如果两个请求都在 `SELECT` 时看到数据库里还没有记录，它们分别执行 `INSERT` 后会怎样？分别考虑有唯一约束和没有唯一约束的情况。
2. 如果原件已经写到磁盘，但插入解析快照失败，数据库事务回滚之后，磁盘上还会有什么？客户端再上传一次同样的文件，系统应该怎样继续？

## 验收条件

| 输入或故障 | 预期结果 |
| --- | --- |
| 上传含空段落的样例 | 返回原来的四条段落，响应头带文件版本 ID 和解析器版本。用两个版本号能查回保存的结果。 |
| 两份相同字节的文件并发上传 | 两个响应拿到同一个文件版本，同一解析器版本只有一份快照。 |
| 上传损坏 DOCX | `422`。该次上传没有新增原件、文件版本或解析快照。 |
| 第一次写解析快照时人为制造 SQL 错误 | API 失败，文件版本和快照都没有提交。恢复后重传，能用原先写好的原件完成入库。 |
| 重启应用，再读取第一次返回的版本 | 文件版本、段落顺序和 `paragraphId` 仍一致。 |

## 实现怎么读

先读一条首次上传路径，再顺着代码去检查并发和失败分支。

1. **看写入顺序。** [上传入口](../../../../apps/document-parser/api/src/documents.controller.ts) 继续返回第 002 轮的段落数组。配置 PostgreSQL 后，它在提交成功时额外返回 `X-Document-Version-Id` 和 `X-Parser-Version`。进入 [DocumentVersions.save](../../../../apps/document-parser/api/src/document-versions.ts) 后，先计算文件指纹并查询已有快照。第一次上传会验证并解析 DOCX，然后写原件，最后开数据库事务。
2. **看数据库约束。** [迁移 SQL](../../../../apps/document-parser/api/migrations/001-document-versions.sql) 为 `document_versions.sha256` 建唯一约束，给 `document_parses` 使用 `(document_version_id, parser_version)` 联合主键。前者识别同一份字节，后者允许同一份文件保存多个解析器版本的结果。相同字节换文件名仍复用原版本，元数据保留首次成功入库时的文件名。这一轮的 `versionId` 标识文件快照。业务上哪些快照属于同一份文档，由后续产品决定。
3. **看两条并发请求怎么汇合。** 事务外的查询可以省掉重复解析。两条请求同时查不到记录时，真正负责去重的是唯一约束和 `ON CONFLICT DO NOTHING`。后到的插入遇到同一个键时可能需要等前一条事务结束。`READ COMMITTED` 下，后续 SQL 语句可以看到已经提交的记录，因此两条请求都能返回数据库里保存的版本。 [PostgreSQL 事务隔离](https://www.postgresql.org/docs/16/transaction-iso.html#XACT-READ-COMMITTED)
4. **看回滚能管到哪里。** `BEGIN`、两条 `INSERT`、`COMMIT` 和 `ROLLBACK` 都使用同一个 `PoolClient`。[原件存储](../../../../apps/document-parser/api/src/originals-store.ts) 先写临时文件，写完整后再发布到 SHA-256 对应的路径。数据库失败时，这个完整原件可以先留在磁盘。同一份文件重传会复用它。磁盘和数据库之间保留了这个明确的失败状态。 [node-postgres 事务说明](https://node-postgres.com/features/transactions)

## 启动独立应用

从仓库根目录启动。Compose 部署 PostgreSQL 和应用，NestJS 同时提供构建好的网页和 API。浏览器打开 `http://127.0.0.1:8080`。`GET /health` 返回 `persistence: true` 表示版本存储已经启用。首次启动会执行迁移，之后启动会读迁移记录。 [Compose 配置](../../../../infra/document-parser/compose.yaml) · [Docker 的启动依赖与健康检查](https://docs.docker.com/compose/how-tos/startup-order/)

```sh
docker compose -f infra/document-parser/compose.yaml up -d --build --wait
```

遇到 Docker Hub 连接失败时，同一份配置支持指定官方镜像的公共镜像源。

```sh
DOCUMENT_PARSER_POSTGRES_IMAGE=public.ecr.aws/docker/library/postgres:16-alpine \
DOCUMENT_PARSER_NODE_IMAGE=public.ecr.aws/docker/library/node:24.13.0-bookworm-slim \
docker compose -f infra/document-parser/compose.yaml up -d --build --wait
```

本地已有 PostgreSQL 时，也可以设置 `DOCUMENT_PARSER_DATABASE_URL` 和 `DOCUMENT_PARSER_ORIGINALS_DIR`，通过原来的 API 启动命令运行。未设置数据库连接时，API 仍可用来单独练习解析。

## 实测结果

- API 的 14 个测试项全部通过，Web 构建和前后端类型检查通过。8 个并发上传返回同一个版本，数据库只有一条对应的文件版本与解析快照，磁盘只有一份字节一致的原件。
- 损坏的 DOCX 返回 `422`，数据库与原件目录均无新增记录。人为让解析快照插入失败时，API 返回 `500`，该次写入的文件版本也回滚。移除测试中的故障后，重传复用磁盘上的原件并正常入库。
- 通过公共镜像源从空卷构建并启动完整 Compose 应用。在 Chrome 上传合成 DOCX 样例，随后重建应用和 PostgreSQL 容器。仍可用原版本 ID 查回完全相同的解析结果，原件的 SHA-256 也与数据库一致。

## 学习自检

### 1. 证明并发重传没有重复记录

从仓库根目录发 4 个并发请求，比较响应头里的版本 ID。

```sh
sample=packages/test-fixtures/document-parser/001-with-empty-paragraph.docx
for run in 1 2 3 4; do
  curl -fsS -D - -o /dev/null -F "file=@$sample" http://127.0.0.1:8080/documents/parse \
    | awk 'tolower($1) == "x-document-version-id:" { print $2 }' &
done
wait
```

进入 PostgreSQL，查这两张表。对着 `versionId` 找到对应记录，说清楚哪个条件保证了文件版本唯一，哪个条件保证了解析快照唯一。

```sh
docker compose -f infra/document-parser/compose.yaml exec postgres psql -U document_parser -d document_parser
```

```sql
SELECT id, sha256, original_filename FROM document_versions;
SELECT document_version_id, parser_version, jsonb_array_length(paragraphs) FROM document_parses;
```

### 2. 让第二条写入失败，观察事务

在上面的 SQL 会话里执行下面这段。第一条 `INSERT` 应该成功，第二条会因为 `paragraphs` 传了对象而报错。执行完 `ROLLBACK`，查这条临时文件版本还有没有。最后找到[集成测试](../../../../apps/document-parser/api/test/persistence.test.mjs)里的 `a rejected parse insert`，对照应用失败时磁盘和数据库各留下了什么。

```sql
BEGIN;
INSERT INTO document_versions (id, sha256, original_filename, byte_size)
VALUES ('00000000-0000-4000-8000-000000000004', repeat('0', 64), 'exercise.docx', 1);
INSERT INTO document_parses (document_version_id, parser_version, paragraphs)
VALUES ('00000000-0000-4000-8000-000000000004', 'exercise', '{}'::jsonb);
ROLLBACK;
SELECT count(*) FROM document_versions WHERE id = '00000000-0000-4000-8000-000000000004';
```

### 3. 重启后按版本回查

在重启前后各访问一次下面的地址，把 `VERSION_ID` 换成上传响应头里的值。比较返回的 `sha256`、`parserVersion` 和段落数组。最后找出 Compose 中负责保存数据库和原件的两个卷，说清楚如果只保留其中一个，下一次启动还能找回什么。

```sh
curl -fsS http://127.0.0.1:8080/documents/versions/VERSION_ID/parses/docx-body-v1
docker compose -f infra/document-parser/compose.yaml restart app
# 等 /health 返回成功后，用同一个版本 ID 再查一次。
```

进阶小题可以在练习分支把 `currentParserVersion` 改为 `docx-body-v2`，再上传同一个样例。先预测两张表各新增几行，以及旧快照的 URL 能否继续查询，随后用 SQL 和 GET 接口验证。

## 协作记录

- 学习者要求下一轮增加步幅，将难度集中到后端工程知识。本轮将文件版本、事务、并发、幂等、失败恢复和独立部署放在一次完整练习中。
- 已完成真实 PostgreSQL 的并发及故障注入验证，并使用公共镜像源完成完整 Compose 环境的构建与重建测试。迁移、两个数据卷及回查接口均已有可复现入口。
- 学习者在动手学习前希望先理解基础概念，并明确指出应先讲「是什么、为什么需要、缺少会怎样」，然后结合项目。已用库存、订单和重复请求的例子讲解。整理为 [后端基础概念](../../../learning/knowledge/backend-reliability.md) 及 [文件持久化、版本和部署](../../../learning/knowledge/persistence-and-deployment.md)。
- 当前还没有学习者对本轮动手前两题、并发上传、事务回滚和重启回查这几项练习的完成反馈。可从本轮学习自检继续。
