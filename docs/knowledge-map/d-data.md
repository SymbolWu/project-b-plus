# D · 数据库、缓存与存储

[总目录](README.md) · [项目对照](projects.md) · [离线检索](index.html#D)

必会 · 独立用和排错　｜　熟悉 · 能读懂和改动　｜　了解 · 知道用途和边界

[D01 数据建模](#d01) · [D02 SQL 与 PostgreSQL](#d02) · [D03 索引与查询优化](#d03) · [D04 ORM、连接与迁移](#d04) · [D05 Redis 与缓存](#d05) · [D06 文件与对象存储](#d06) · [D07 事务、锁与并发控制](#d07) · [D08 数据架构与分析](#d08)

## D01

### 数据建模

| 子类 | 必会 | 熟悉 | 了解 |
| --- | --- | --- | --- |
| 关系模型 | 实体、字段、主键、外键、唯一约束、非空、检查约束、默认值 | 范式、反范式、候选键、复合键 | 函数依赖 |
| 业务关系 | 一对一、一对多、多对多、中间表、ER 图、业务唯一键 | 自然键与代理键、软删除、版本表、快照、审计表 | 双时态建模 |
| 类型 | 整数、文本、布尔、日期时间、UUID、NULL、金额精度 | JSONB、数组、枚举、时区时间戳 | 自定义类型 |

关联 · [D02 SQL 与 PostgreSQL](#d02) · [D04 ORM、连接与迁移](#d04) · [E02 应用架构与领域设计](e-architecture.md#e02)

## D02

### SQL 与 PostgreSQL

| 子类 | 必会 | 熟悉 | 了解 |
| --- | --- | --- | --- |
| 读写 | SELECT、INSERT、UPDATE、DELETE、WHERE、ORDER BY、LIMIT、RETURNING | UPSERT、ON CONFLICT、批量写入、COPY | MERGE |
| 查询 | JOIN、GROUP BY、HAVING、聚合函数、子查询、DISTINCT | CTE、窗口函数、UNION、EXISTS、NULL 语义 | 递归查询、LATERAL |
| 结构 | DDL、DML、建表、改表、Schema、参数化查询 | 角色授权、视图、序列、JSONB 操作 | 触发器、存储过程、物化视图 |

关联 · [D01 数据建模](#d01) · [D03 索引与查询优化](#d03) · [D07 事务、锁与并发控制](#d07)

## D03

### 索引与查询优化

| 子类 | 必会 | 熟悉 | 了解 |
| --- | --- | --- | --- |
| 索引 | B-tree、唯一索引、联合索引、索引列顺序 | 覆盖索引、部分索引、表达式索引、选择性 | GIN、GiST、BRIN |
| 执行计划 | EXPLAIN、EXPLAIN ANALYZE、顺序扫描、索引扫描、慢查询 | 估算行数与实际行数、Buffers、排序、过滤、统计信息 | Hash Join、Merge Join、Nested Loop |
| 优化 | N+1、深分页、批量查询、限制返回列 | 游标分页、VACUUM、ANALYZE、锁等待 | 表膨胀、分区裁剪 |

关联 · [A01 数据结构与算法](a-foundations.md#a01) · [D02 SQL 与 PostgreSQL](#d02) · [F07 可观测性与性能](f-delivery.md#f07)

## D04

### ORM、连接与迁移

| 子类 | 必会 | 熟悉 | 了解 |
| --- | --- | --- | --- |
| 连接 | 连接池、同一连接事务、连接释放、参数绑定、连接超时 | 池容量、空闲连接、语句超时、断线恢复 | PgBouncer |
| 数据访问 | 原生 SQL、node-postgres pg、Repository、实体映射 | SQLAlchemy、Session、flush、惰性加载、预加载 | Prisma、TypeORM、Drizzle |
| 迁移 | 迁移脚本、迁移记录、升级顺序、数据回填、回滚方案 | Alembic、revision、heads、迁移锁、空库与旧库验证 | 多分支合并、在线变更 |

关联 · [C02 NestJS](c-backend.md#c02) · [C03 FastAPI 与 Python 服务](c-backend.md#c03) · [D07 事务、锁与并发控制](#d07)

## D05

### Redis 与缓存

| 子类 | 必会 | 熟悉 | 了解 |
| --- | --- | --- | --- |
| 结构 | Key、String、Hash、List、Set、Sorted Set、TTL | 原子操作、Pipeline、事务、Lua 脚本 | Bitmap、HyperLogLog |
| 策略 | Cache Aside、缓存键、过期、主动失效、缓存一致性 | 缓存穿透、击穿、雪崩、热点 Key、淘汰策略、负缓存 | 多级缓存、写穿与写回 |
| 消息 | 发布订阅 Pub/Sub、Redis Streams、消息 ID | XADD、XREAD、消费组、ACK、Pending、裁剪 | 持久化 RDB / AOF、哨兵、集群 |

关联 · [E04 消息队列与持久化任务](e-architecture.md#e04) · [C05 实时通信与事件流](c-backend.md#c05) · [I09 对话界面与流式运行](i-agent.md#i09)

## D06

### 文件与对象存储

| 子类 | 必会 | 熟悉 | 了解 |
| --- | --- | --- | --- |
| 本地磁盘 | 目录与权限、临时文件、原子发布、清理、文件指纹 SHA-256 | 内容寻址、硬链接去重、原件与派生件、孤立文件 | 文件锁、fsync |
| 对象存储 | Bucket、Object Key、上传下载、访问策略、短期签名链接 | S3、OSS、MinIO、分片、生命周期、版本控制 | 跨区域复制、归档层、对象锁 |
| 一致性 | 元数据、文件版本、重试复用、完整性校验 | 补偿清理、对账、原件保留期限 | 内容分发、分层存储 |

关联 · [C06 文件与外部集成](c-backend.md#c06) · [G01 文档格式与解析](g-retrieval.md#g01) · [E03 幂等、重试与容错](e-architecture.md#e03)

## D07

### 事务、锁与并发控制

| 子类 | 必会 | 熟悉 | 了解 |
| --- | --- | --- | --- |
| 事务 | ACID、原子性、一致性、隔离性、持久性、BEGIN、COMMIT、ROLLBACK、事务边界 | 保存点、只读事务、长事务 | 两阶段提交 2PC |
| 隔离 | 读已提交 READ COMMITTED、脏读、不可重复读、幻读、丢失更新 | MVCC、可重复读、串行化、快照可见性 | 写偏差、SSI |
| 竞争 | 竞态条件、唯一约束、条件更新、乐观锁、悲观锁、行锁 | FOR UPDATE、SKIP LOCKED、死锁、锁超时、版本号校验 | 咨询锁 Advisory Lock、锁兼容矩阵 |
| 恢复 | 数据库备份、恢复校验 | pg_dump、pg_restore、预写日志 WAL、时间点恢复 PITR | 流复制、复制槽 |

关联 · [E01 并发与异步执行](e-architecture.md#e01) · [E03 幂等、重试与容错](e-architecture.md#e03) · [E04 消息队列与持久化任务](e-architecture.md#e04)

## D08

### 数据架构与分析

| 子类 | 必会 | 熟悉 | 了解 |
| --- | --- | --- | --- |
| 存储选型 | 关系型数据库、键值存储、对象存储 | 文档数据库 MongoDB、搜索引擎 Elasticsearch、向量数据库 | 图数据库、时序数据库、列式数据库 |
| 数据管道 | 数据清洗、去重、批次、数据质量 | ETL / ELT、增量同步、数据血缘、CDC、Pandas | Spark、Flink、流处理 |
| 分析 | 指标口径、事件埋点、聚合、报表 | OLTP、OLAP、数仓、维度表、事实表 | 数据湖、湖仓、ClickHouse |

关联 · [G06 搜索、Embedding 与向量索引](g-retrieval.md#g06) · [F06 云服务与基础设施](f-delivery.md#f06) · [J03 LLMOps、追踪与成本](j-ai-quality.md#j03)
