# 后端基础概念：事务、并发、幂等与数据库约束

对应 [第 004 轮](../../projects/document-parser/iterations/004-file-versions-and-deployment.md)。先通过日常业务理解技术为什么存在，再回到 B+ 的实际实现。

## 1. 事务（Transaction）

假设商品库存为 1，用户下单需要扣库存、创建订单两步。库存已扣减，创建订单时服务退出，结果就是库存少了一件，订单却没有留下。

数据库事务将多条操作作为一个整体处理。在同一个数据库事务中，扣库存和创建订单全部成功才提交（`COMMIT`）。中间任何一步失败则回滚（`ROLLBACK`），撤销该事务中的修改。

事务特点通常用 ACID 表达。

| 特性 | 初步理解 |
| --- | --- |
| 原子性 Atomicity | 一组操作整体提交或整体回滚。 |
| 一致性 Consistency | 操作完成后仍满足约束和业务规则。开发者需要正确设计这些规则。 |
| 隔离性 Isolation | 并发事务之间的读写可见性和交互受到控制。 |
| 持久性 Durability | 正常提交的结果按数据库的持久化保证保存下来。 |

B+ 第 004 轮主要练习将文件版本和解析快照放入同一个事务，模拟第二条 SQL 执行失败，检查第一条写入是否也被回滚。 [PostgreSQL · 事务教程](https://www.postgresql.org/docs/16/tutorial-transactions.html)

## 2. 并发与竞态（Concurrency / Race Condition）

并发是多项任务在时间上有重叠。即使 Node.js 在单个线程上执行 JavaScript，一个请求等待数据库响应时，另一个请求也可能继续执行。多个进程还可能同时访问同一个数据库。

两个人同时抢最后一件货时，可能出现以下顺序。

| 顺序 | 用户 A | 用户 B |
| --- | --- | --- |
| 1 | 查询库存得到 1 | |
| 2 | | 查询库存也得到 1 |
| 3 | 扣减库存、建单 | |
| 4 | | 按之前的查询结果继续下单 |

如果程序只依靠预先读取的库存判断，就可能产生两笔成功订单。两个请求的执行顺序影响结果，这就是竞态。并发控制要让数据修改时的规则成立，例如使用一条带 `stock > 0` 条件的 UPDATE，只让真正扣减成功的请求创建订单，并用事务管理相关写入。根据具体业务，也可能使用数据库锁或版本校验。

**在 B+ 中**，两个重复上传的请求可能同时查询不到已有文件。先查询可以减少重复工作，最终的去重依靠数据库唯一约束和冲突处理。当前事务用 `READ COMMITTED` 隔离级别，后续独立 SQL 语句可以看到其他事务已经提交的记录。
 [PostgreSQL · 事务隔离](https://www.postgresql.org/docs/16/transaction-iso.html#XACT-READ-COMMITTED)

## 3. 幂等（Idempotency）

用户发起一次下单，服务已经提交订单，客户端却因为超时没收到响应。客户端重试时，如果每次调用都创建新订单，就会产生重复记录。

幂等要求同一个业务操作重复执行后，其业务效果等同于执行一次。订单业务通常为一次操作生成请求 ID，重试沿用该 ID。已经成功的请求可以返回已有订单。用户真正想再下一单时，生成新的 ID。

B+ 当前针对文件内容定义去重规则。相同字节的文件具有相同 SHA-256，同一文件版本与解析器版本组合只保存一份快照。成功响应丢失后重新上传仍可以查回已有结果。并发请求在得到数据库结果前可能各自执行过解析，因此幂等的业务效果与实际执行次数需要分别观察。

这个 SHA-256 规则适用于当前练习的文件快照。后续案件、AI 运行、审批等操作需要按各自业务语义选择幂等键，重复上传相同内容与用户主动开始新的业务操作可能有不同含义。

## 4. 由数据库守住约束

约束是数据库在写入时检查的数据规则。例如，下面这些条件在 B+ 两张业务表中得到体现。

| 约束 | 本轮的例子 | 作用 |
| --- | --- | --- |
| PRIMARY KEY | `document_versions.id` | 唯一标识一条文件版本记录。 |
| UNIQUE | `document_versions.sha256` | 同一内容的文件版本只产生一条记录。 |
| FOREIGN KEY | `document_parses.document_version_id` | 解析快照必须关联存在的文件版本。 |
| 联合主键 | `(document_version_id, parser_version)` | 一个文件可以保存不同解析器版本的快照，同一组合唯一。 |
| CHECK / NOT NULL | `paragraphs` 必须是 JSON 数组，`byte_size` 为正数 | 拒绝不符合数据形状和基本约束的写入。 |

并发请求都查到空记录时，`INSERT ... ON CONFLICT DO NOTHING` 会根据唯一约束决定是否插入。如果先到事务提交，后到事务可以跳过冲突的插入，再读取已有的文件 ID。实际处理包含文件版本和解析快照两条写入，它们由同一事务管理。

 [B+ 迁移 SQL](../../../apps/document-parser/api/migrations/001-document-versions.sql) · [版本服务](../../../apps/document-parser/api/src/document-versions.ts) · [PostgreSQL INSERT](https://www.postgresql.org/docs/16/sql-insert.html)

## 5. 连接池与一次完整事务

Node.js 的 `pg.Pool` 管理数据库连接。一次普通查询可以由连接池安排连接。事务中的 SQL 必须在同一个数据库会话里执行，因此先用 `pool.connect()` 借出专用的 `PoolClient`，开始事务，完成多条 SQL，最后通过 `release()` 归还连接。

示意流程如下。

```ts
const client = await pool.connect()
try {
  await client.query('BEGIN')
  await client.query(/* 写入文件版本 */)
  await client.query(/* 写入解析快照 */)
  await client.query('COMMIT')
} catch (error) {
  await client.query('ROLLBACK')
  throw error
} finally {
  client.release()
}
```

实际实现还会处理回滚时连接失效的情况，丢弃不可用的连接。查询使用 `$1`、`$2` 等参数占位符传入值，让数据库驱动处理参数。 [B+ transaction 方法](../../../apps/document-parser/api/src/document-versions.ts) · [node-postgres 事务说明](https://node-postgres.com/features/transactions)

## 6. 故障时如何判断当前状态

当前原件先写磁盘，后开启数据库事务。数据库的回滚只处理该事务里的数据库修改。用首次上传的合成文档观察以下结果。

| 故障点 | 磁盘 | 数据库 | 结果 |
| --- | --- | --- | --- |
| DOCX 损坏 | 未新增 | 未新增 | `422`，用户重新选择文件。 |
| 原件保存后，解析快照写入失败 | 保存有完整原件 | 新版本和快照均回滚 | `500`，同一文件重试可以复用磁盘原件。 |
| 数据库已提交，客户端未收到成功响应 | 原件存在 | 版本和快照存在 | 重传时复用已有记录。 |
| 两个相同文件并发成功 | 只有对应指纹的原件 | 一份内容版本与快照 | 两个响应对应同一个文件版本 ID。 |

实际项目的测试已经验证了 8 个并发上传、损坏文件、数据库故障回滚以及重启后查询。练习时先预测磁盘和数据库的状态，再用 SQL 和测试对照。 [第 004 轮学习自检](../../projects/document-parser/iterations/004-file-versions-and-deployment.md)
