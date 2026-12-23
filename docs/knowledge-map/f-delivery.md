# F · 安全、测试与交付运维

[总目录](README.md) · [项目对照](projects.md) · [离线检索](index.html#F)

必会 · 独立用和排错　｜　熟悉 · 能读懂和改动　｜　了解 · 知道用途和边界

[F01 身份认证与会话](#f01) · [F02 应用安全、租户与隐私](#f02) · [F03 测试与调试](#f03) · [F04 工程质量与 CI/CD](#f04) · [F05 Docker 与服务部署](#f05) · [F06 云服务与基础设施](#f06) · [F07 可观测性与性能](#f07)

## F01

### 身份认证与会话

| 子类 | 必会 | 熟悉 | 了解 |
| --- | --- | --- | --- |
| 基础 | 认证与授权、Session、Cookie、Bearer Token、密码哈希、注销 | JWT、签名验证、签发者、受众、有效期、密钥轮换 | JWKS、身份联合 |
| 登录 | 单点登录 SSO、OAuth 2.0、OpenID Connect OIDC、访问令牌与刷新令牌 | 授权码、PKCE、state、nonce、ID Token、Keycloak、BFF 会话 | SAML、设备授权、Passkey |
| 会话安全 | Secure、HttpOnly、SameSite、跨站请求防护、会话过期 | 刷新并发、撤销、跨端退出、多因素认证 | 无密码认证 |

关联 · [A03 网络与互联网](a-foundations.md#a03) · [C04 HTTP 与 API 设计](c-backend.md#c04) · [F02 应用安全、租户与隐私](#f02)

## F02

### 应用安全、租户与隐私

| 子类 | 必会 | 熟悉 | 了解 |
| --- | --- | --- | --- |
| 授权 | 最小权限、RBAC、资源所有权、对象级授权、默认拒绝 | ABAC、菜单与接口权限、服务身份、授权范围 Scope | 策略引擎、行级安全 RLS |
| 租户 | 组织成员关系、租户上下文、查询隔离、缓存键隔离、文件归属 | 后台任务隔离、跨服务传递、租户配额、共享库与独立库 | 租户迁移、数据驻留 |
| Web 防护 | 同源策略、CORS、XSS、CSRF、SQL 注入防护、输出编码、参数化查询 | CSP、SSRF 防护、路径隔离、上传校验、解压限制、依赖审计 | 威胁建模、供应链签名 |
| 数据治理 | 敏感信息 PII、数据最小化、日志脱敏、密钥管理、审计、保留与删除 | 传输与静态加密、密钥托管、访问复核 | KMS、数据分类分级、隐私影响评估 |

关联 · [J04 Agent 安全与治理](j-ai-quality.md#j04) · [G03 脱敏与成品复检](g-retrieval.md#g03) · [C06 文件与外部集成](c-backend.md#c06)

## F03

### 测试与调试

| 子类 | 必会 | 熟悉 | 了解 |
| --- | --- | --- | --- |
| 分层 | 单元测试、集成测试、API 测试、端到端 E2E、回归测试 | 契约测试、快照测试、属性测试、可访问性测试 | 变异测试、模糊测试 |
| 用例 | 正常与异常、边界值、等价类、断言、Fixture、Mock、测试隔离 | Stub、Spy、参数化测试、故障注入、并发测试、覆盖率 | 测试容器、确定性时钟 |
| 工具 | Node Test Runner、pytest、浏览器 DevTools、断点、调用栈 | pytest-asyncio、Vitest、Jest、Testing Library、Playwright | Cypress、持续性能回归 |

关联 · [F04 工程质量与 CI/CD](#f04) · [J01 评测集与实验管理](j-ai-quality.md#j01) · [D07 事务、锁与并发控制](d-data.md#d07)

## F04

### 工程质量与 CI/CD

| 子类 | 必会 | 熟悉 | 了解 |
| --- | --- | --- | --- |
| 质量门槛 | 格式化、Lint、类型检查、自动测试、代码评审、构建验证 | pre-commit、分支保护、变更日志、依赖扫描 | 静态安全分析、SBOM |
| 流水线 | CI、CD、阶段与任务、Runner、环境变量、凭证、构建产物 | GitLab CI、GitHub Actions、缓存、矩阵测试、制品仓库 | GitOps、构建溯源 |
| 发布 | 开发与测试及生产环境、版本标签、数据迁移、冒烟测试、回滚 | 滚动发布、灰度发布、蓝绿部署、Feature Flag | 流量镜像、金丝雀分析 |

关联 · [A08 编程范式与工程协作](a-foundations.md#a08) · [B07 前端工具链与 Monorepo](b-frontend.md#b07) · [F05 Docker 与服务部署](#f05)

## F05

### Docker 与服务部署

| 子类 | 必会 | 熟悉 | 了解 |
| --- | --- | --- | --- |
| 容器 | 镜像、容器、Dockerfile、构建上下文、镜像层、端口、挂载、日志 | 多阶段构建、非 root 用户、缓存、信号转发 | Namespace、cgroups、镜像清单 |
| Compose | 服务、网络、数据卷 Volume、环境配置、启动依赖、健康检查 | profiles、重启策略、重建与数据恢复 | 资源限制 |
| 边缘入口 | Nginx、反向代理、域名、HTTPS、证书续期 | 静态资源、超时、请求大小、SSE 缓冲、WebSocket 升级 | Ingress、API Gateway |

关联 · [A02 操作系统与 Linux](a-foundations.md#a02) · [D06 文件与对象存储](d-data.md#d06) · [F06 云服务与基础设施](#f06)

## F06

### 云服务与基础设施

| 子类 | 必会 | 熟悉 | 了解 |
| --- | --- | --- | --- |
| 云资源 | 虚拟机、托管数据库、对象存储、域名、备份 | VPC、安全组、IAM、负载均衡器、弹性伸缩、成本预算 | 多云、云函数 |
| Kubernetes | — | Pod、Deployment、Service、Ingress、ConfigMap、Secret、探针 | StatefulSet、Job、HPA、PVC、Helm、Operator |
| 运维 | 配置分离、备份恢复、最小权限 | RPO、RTO、恢复演练、基础设施即代码 IaC | Terraform、Ansible、混沌工程 |

关联 · [E05 分布式系统与容量设计](e-architecture.md#e05) · [F05 Docker 与服务部署](#f05) · [F07 可观测性与性能](#f07)

## F07

### 可观测性与性能

| 子类 | 必会 | 熟悉 | 了解 |
| --- | --- | --- | --- |
| 可观测性 | 结构化日志、日志级别、请求 ID、指标 Metrics、追踪 Trace、告警 | Span、上下文传播、采样、OpenTelemetry、OTLP | Prometheus、Grafana、Jaeger、日志聚合 |
| 性能 | 延迟、吞吐、错误率、饱和度、P50 / P95 / P99、压测 | QPS、TPS、火焰图、内存快照、瓶颈定位、基准对照 | 排队论、长稳测试 |
| 运营 | 健康检查、就绪与存活、异常现场、复现步骤、故障复盘 | SLI、SLO、SLA、错误预算、值班手册 | 告警收敛、容量预测 |

关联 · [J03 LLMOps、追踪与成本](j-ai-quality.md#j03) · [E05 分布式系统与容量设计](e-architecture.md#e05) · [C01 Node.js 运行时](c-backend.md#c01)
