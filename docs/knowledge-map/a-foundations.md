# A · 计算机基础与编程语言

[总目录](README.md) · [项目对照](projects.md) · [离线检索](index.html#A)

必会 · 独立用和排错　｜　熟悉 · 能读懂和改动　｜　了解 · 知道用途和边界

[A01 数据结构与算法](#a01) · [A02 操作系统与 Linux](#a02) · [A03 网络与互联网](#a03) · [A04 数据表示与序列化](#a04) · [A05 JavaScript](#a05) · [A06 TypeScript](#a06) · [A07 Python](#a07) · [A08 编程范式与工程协作](#a08)

## A01

### 数据结构与算法

| 子类 | 必会 | 熟悉 | 了解 |
| --- | --- | --- | --- |
| 复杂度 | 时间复杂度、空间复杂度、Big O | 均摊复杂度、递归深度 | 主定理 |
| 线性结构 | 数组、链表、栈、队列、哈希表、集合 | 双端队列、环形缓冲区 | 跳表 |
| 树与图 | 树、图、DFS、BFS | 堆、优先队列、拓扑排序、前缀树 | 并查集、最短路径 |
| 算法 | 排序、二分查找、递归、双指针 | 滑动窗口、分治、贪心、动态规划、回溯 | 布隆过滤器、近似算法 |

关联 · [D03 索引与查询优化](d-data.md#d03) · [E04 消息队列与持久化任务](e-architecture.md#e04) · [G06 搜索、Embedding 与向量索引](g-retrieval.md#g06)

## A02

### 操作系统与 Linux

| 子类 | 必会 | 熟悉 | 了解 |
| --- | --- | --- | --- |
| 执行 | 进程、线程、上下文切换、信号、退出码 | 调度、进程树、守护进程 | 用户态与内核态、系统调用 |
| 资源 | CPU、内存、磁盘、文件描述符 | 虚拟内存、页缓存、交换空间、OOM | NUMA、内存映射 mmap |
| 文件与命令 | 路径、权限、环境变量、管道、重定向、Shell、grep、curl | 硬链接、软链接、inode、chmod、ps、top、lsof、ss、jq | strace、ulimit |
| I/O | 同步与异步、阻塞与非阻塞、缓冲区 | 多路复用、epoll、kqueue | 零拷贝、io_uring |

关联 · [C01 Node.js 运行时](c-backend.md#c01) · [E01 并发与异步执行](e-architecture.md#e01) · [F05 Docker 与服务部署](f-delivery.md#f05)

## A03

### 网络与互联网

| 子类 | 必会 | 熟悉 | 了解 |
| --- | --- | --- | --- |
| 寻址 | IP、端口、域名、DNS、localhost | IPv4 / IPv6、子网、CIDR、NAT、路由 | ARP、BGP |
| 传输 | TCP、UDP、三次握手、连接关闭、超时 | 重传、流量控制、拥塞控制、连接复用 | QUIC、TIME_WAIT |
| 加密连接 | HTTPS、TLS、证书链、域名校验 | 握手、SNI、mTLS | ALPN、会话恢复 |
| 流量路径 | 代理、反向代理、负载均衡 | CDN、网关、VPN、正向代理 | 四层与七层转发 |

关联 · [C04 HTTP 与 API 设计](c-backend.md#c04) · [C05 实时通信与事件流](c-backend.md#c05) · [F01 身份认证与会话](f-delivery.md#f01)

## A04

### 数据表示与序列化

| 子类 | 必会 | 熟悉 | 了解 |
| --- | --- | --- | --- |
| 文本 | 字节、字符、Unicode、UTF-8、转义、正则表达式 | 码点、字素簇、BOM、Unicode 规范化 | 编码探测 |
| 格式 | JSON、XML、CSV、YAML、Base64 | JSONL、二进制、压缩、流式解析 | Protobuf、Avro、Parquet |
| 数值与时间 | 浮点精度、十进制定点数、时间戳、时区、UTC、ISO 8601 | 夏令时、单调时钟、大整数 | 字节序、闰秒 |

关联 · [G01 文档格式与解析](g-retrieval.md#g01) · [C04 HTTP 与 API 设计](c-backend.md#c04) · [H03 结构化输出与验证](h-models.md#h03)

## A05

### JavaScript

| 子类 | 必会 | 熟悉 | 了解 |
| --- | --- | --- | --- |
| 语言 | 类型与转换、作用域、闭包、原型链、this、解构、拷贝与引用 | 属性描述符、Proxy、Reflect、Symbol | 引擎优化、隐藏类 |
| 异步 | 事件循环 Event Loop、宏任务、微任务、Promise、async/await、错误传播 | 异步迭代器、Generator、AbortController | 弱引用、终结器 |
| 模块 | ESM、CommonJS、静态导入、动态 import | 循环依赖、模块缓存、exports 字段 | 双包风险 |

关联 · [B02 浏览器与 Web API](b-frontend.md#b02) · [C01 Node.js 运行时](c-backend.md#c01) · [E01 并发与异步执行](e-architecture.md#e01)

## A06

### TypeScript

| 子类 | 必会 | 熟悉 | 了解 |
| --- | --- | --- | --- |
| 类型设计 | 接口、类型别名、联合类型、交叉类型、泛型、类型收窄、可辨识联合 | 类型守卫、重载、结构类型、satisfies | 型变、品牌类型 |
| 类型运算 | keyof、typeof、索引访问、Partial、Pick、Omit、Record | 条件类型、映射类型、infer、模板字面量类型 | 递归类型 |
| 工程 | strict、unknown、never、空值检查、类型擦除、运行时校验 | tsconfig、声明文件、模块解析、装饰器 | Project References、编译器 API |

关联 · [B04 状态、路由与全栈渲染](b-frontend.md#b04) · [C02 NestJS](c-backend.md#c02) · [H03 结构化输出与验证](h-models.md#h03)

## A07

### Python

| 子类 | 必会 | 熟悉 | 了解 |
| --- | --- | --- | --- |
| 语言 | 集合与推导式、函数与类、异常、迭代器、生成器、上下文管理器 | 装饰器、dataclass、枚举、类型注解、Protocol | 描述符、元类 |
| 异步 | 协程、asyncio、await、Task、异步上下文 | TaskGroup、线程池、进程池、取消传播、ContextVar | GIL、事件循环策略 |
| 环境 | venv、pip、requirements.txt、pyproject.toml、uv、锁文件 | Poetry、Ruff、mypy、包导入路径 | wheel、构建后端 |

关联 · [C03 FastAPI 与 Python 服务](c-backend.md#c03) · [D04 ORM、连接与迁移](d-data.md#d04) · [I08 Agent 框架与扩展](i-agent.md#i08)

## A08

### 编程范式与工程协作

| 子类 | 必会 | 熟悉 | 了解 |
| --- | --- | --- | --- |
| 设计 | 模块边界、纯函数、副作用、组合与继承、依赖注入、错误处理 | SOLID、不可变数据、控制反转、函数式编程 | 元编程、领域专用语言 DSL |
| 常见模式 | 工厂、策略、适配器、观察者 | 门面 Facade、装饰器、责任链、命令模式、单例 | 访问者、状态模式 |
| Git | 工作区、暂存区、提交、分支、合并、冲突、diff、代码评审 | rebase、cherry-pick、revert、stash、tag、bisect | reflog、worktree、子模块 |

关联 · [B07 前端工具链与 Monorepo](b-frontend.md#b07) · [E02 应用架构与领域设计](e-architecture.md#e02) · [F04 工程质量与 CI/CD](f-delivery.md#f04)
