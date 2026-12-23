# C · 后端服务与接口

[总目录](README.md) · [项目对照](projects.md) · [离线检索](index.html#C)

必会 · 独立用和排错　｜　熟悉 · 能读懂和改动　｜　了解 · 知道用途和边界

[C01 Node.js 运行时](#c01) · [C02 NestJS](#c02) · [C03 FastAPI 与 Python 服务](#c03) · [C04 HTTP 与 API 设计](#c04) · [C05 实时通信与事件流](#c05) · [C06 文件与外部集成](#c06)

## C01

### Node.js 运行时

| 子类 | 必会 | 熟悉 | 了解 |
| --- | --- | --- | --- |
| 执行 | 事件循环、异步 I/O、阻塞操作、未处理拒绝、进程退出 | libuv 线程池、nextTick、setImmediate、事件循环阶段 | V8 堆快照、垃圾回收策略 |
| 标准库 | Buffer、fs、path、http、process、EventEmitter、环境变量 | Stream、pipeline、背压、子进程、worker_threads | Cluster、原生扩展 |
| 运行管理 | 启动参数、信号处理、优雅关闭 | AsyncLocalStorage、连接释放、CPU Profiling | 诊断报告 |

关联 · [A02 操作系统与 Linux](a-foundations.md#a02) · [A05 JavaScript](a-foundations.md#a05) · [E01 并发与异步执行](e-architecture.md#e01)

## C02

### NestJS

| 子类 | 必会 | 熟悉 | 了解 |
| --- | --- | --- | --- |
| 应用装配 | Module、Controller、Provider、Service、依赖注入、配置、启动入口 | 自定义 Provider、作用域、生命周期、动态模块 | 反射元数据、循环依赖处理 |
| 请求链 | Middleware、Guard、Interceptor、Pipe、Exception Filter、DTO | 执行上下文、自定义装饰器、全局注册、参数转换 | 请求作用域成本 |
| 集成 | 路由、文件上传、请求验证、状态码映射 | Express、Fastify、OpenAPI、健康检查、TestingModule | 微服务传输层 |

关联 · [C01 Node.js 运行时](#c01) · [C04 HTTP 与 API 设计](#c04) · [D04 ORM、连接与迁移](d-data.md#d04)

## C03

### FastAPI 与 Python 服务

| 子类 | 必会 | 熟悉 | 了解 |
| --- | --- | --- | --- |
| 服务 | FastAPI、APIRouter、路径与查询参数、Depends、HTTPException | Starlette、ASGI、Uvicorn、lifespan、中间件 | WSGI、进程管理 |
| 模型 | Pydantic、BaseModel、请求校验、响应模型、序列化 | Field、Validator、Settings、泛型模型、JSON Schema | 自定义类型适配 |
| 并发 | 异步端点、同步阻塞、HTTPX、超时、连接复用 | StreamingResponse、BackgroundTasks、依赖清理、AnyIO | 异步测试传输层 |
| 其他生态 | — | — | Django、Flask、Spring Boot、Go net/http、ASP.NET Core |

关联 · [A07 Python](a-foundations.md#a07) · [C04 HTTP 与 API 设计](#c04) · [D04 ORM、连接与迁移](d-data.md#d04)

## C04

### HTTP 与 API 设计

| 子类 | 必会 | 熟悉 | 了解 |
| --- | --- | --- | --- |
| HTTP | 方法、状态码、请求头、响应头、Content-Type、Cookie、重定向、Keep-Alive | HTTP/1.1、HTTP/2、HTTP/3、内容协商、压缩 | 队头阻塞、服务端推送 |
| 缓存 | Cache-Control、ETag、条件请求、304 | Last-Modified、Vary、共享缓存 | stale-while-revalidate |
| REST | 资源建模、参数校验、错误码、分页、过滤、排序、幂等性 | 游标分页、版本兼容、批量接口、限流响应、请求 ID | HATEOAS |
| 契约 | OpenAPI、Swagger、输入输出 Schema、空值与缺失字段 | 客户端生成、枚举演进、破坏性变更 | GraphQL、gRPC、JSON-RPC、SOAP |

关联 · [A03 网络与互联网](a-foundations.md#a03) · [C05 实时通信与事件流](#c05) · [F01 身份认证与会话](f-delivery.md#f01)

## C05

### 实时通信与事件流

| 子类 | 必会 | 熟悉 | 了解 |
| --- | --- | --- | --- |
| SSE | text/event-stream、EventSource、事件 ID、增量消息、心跳、重连 | Last-Event-ID、Fetch 流、游标续传、代理缓冲 | 多路复用、慢消费者 |
| WebSocket | 握手、双向消息、连接认证、断线重连 | Ping/Pong、房间广播、连接保活、跨实例分发 | 二进制帧、WebRTC |
| 可靠交互 | 轮询、顺序号、去重、终态、取消 | 长轮询、事件回放、背压、乱序重组 | 实时协同 CRDT、OT |
| 消息协议 | 事件类型、增量载荷、终止标记 | 消息版本、协议兼容 | Socket.IO、MQTT |

关联 · [D05 Redis 与缓存](d-data.md#d05) · [I09 对话界面与流式运行](i-agent.md#i09) · [E04 消息队列与持久化任务](e-architecture.md#e04)

## C06

### 文件与外部集成

| 子类 | 必会 | 熟悉 | 了解 |
| --- | --- | --- | --- |
| 上传下载 | multipart/form-data、MIME、文件头、大小限制、流式下载、Content-Disposition | 分片上传、断点续传、Range、校验和、预签名 URL | 客户端直传、断点合并 |
| 服务调用 | HTTP 客户端、超时、错误映射、重试边界、请求关联 | 连接池、代理配置、SDK 封装、供应商适配 | 协议转换 |
| 连接器 | Webhook、回调验签、重复事件、事件订阅 | 第三方 OAuth、增量同步、同步游标、飞书集成、邮件通知 | API 聚合 BFF、插件市场 |

关联 · [D06 文件与对象存储](d-data.md#d06) · [E03 幂等、重试与容错](e-architecture.md#e03) · [I03 MCP 与工具互联](i-agent.md#i03)
