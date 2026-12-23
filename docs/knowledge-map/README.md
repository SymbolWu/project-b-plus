# 全栈开发与 Agent 知识地图

[离线检索与自检](index.html) · [三个项目的代码对照](projects.md) · [返回文档索引](../README.md)

在本地用浏览器打开同目录的 `index.html`，输入概念可查所属路径、同类项与关联专题。直接阅读 Markdown 时，从下表进入各分支。

**大类 → 专题 → 子类 → 知识点**。例如 [B06 Webpack](b-frontend.md#b06) → Loader 加载器 → 执行顺序。同一专题还能看到 Plugin、模块打包与构建优化。

| 建议深度 | 自检标准 |
| --- | --- |
| **必会** | 常用或出错影响大。能独立使用、验证和排查典型问题。 |
| **熟悉** | 常见配套能力。能读懂项目实现，查文档完成改动。 |
| **了解** | 专项或替代方案。能说出用途和适用边界，遇到需求再深入。 |

深度按已有前端基础、主攻企业后端与 Agent 应用的方向标注。「必会」指独立承担该专题时的常用能力。相同概念会在不同场景出现，等级是学习建议，勾选才代表个人自评。

## 先看领域之间的关系

```mermaid
flowchart TD
    A["A 计算机基础与编程语言"] --> B["B Web 前端与构建"]
    A --> C["C 后端服务与接口"]
    B <-->|HTTP · SSE| C
    C -->|事务 · 版本| D["D 数据库、缓存与存储"]
    C -->|并发 · 任务| E["E 系统设计与可靠性"]
    D -->|原件 · 索引| G["G 文档智能、检索与 RAG"]
    G -->|上下文 · 证据| H["H 大模型与 AI 应用"]
    H -->|决策 · 工具调用| I["I Agent 设计与运行"]
    E -->|调度 · 恢复| I
    I -->|轨迹 · 成本| J["J AI 评测、安全与运营"]
    J -.->|质量反馈| G
    F["F 安全、测试与交付运维"] -.-> C
    F -.-> I
```

**按 B+ 当前进度先看这几组必会项**

| 场景 | 第一遍抓住这些概念 |
| --- | --- |
| [文件版本入库](d-data.md#d07) | 外键、唯一约束、同一连接事务、提交与回滚 |
| [重复提交](e-architecture.md#e03) | 竞态、幂等键、ON CONFLICT、重试边界 |
| [原译文校对](h-models.md#h03) | 上下文窗口、JSON Schema、引用核验、失败回退 |
| [工具调用](i-agent.md#i02) | 参数校验、执行权限、结果回填、停止条件 |

## 按领域查

| 大类 | 专题 |
| --- | --- |
| **[A · 计算机基础与编程语言](a-foundations.md)** | [A01 数据结构与算法](a-foundations.md#a01) · [A02 操作系统与 Linux](a-foundations.md#a02) · [A03 网络与互联网](a-foundations.md#a03) · [A04 数据表示与序列化](a-foundations.md#a04) · [A05 JavaScript](a-foundations.md#a05) · [A06 TypeScript](a-foundations.md#a06) · [A07 Python](a-foundations.md#a07) · [A08 编程范式与工程协作](a-foundations.md#a08) |
| **[B · Web 前端与构建工具](b-frontend.md)** | [B01 HTML 与 CSS](b-frontend.md#b01) · [B02 浏览器与 Web API](b-frontend.md#b02) · [B03 React](b-frontend.md#b03) · [B04 状态、路由与全栈渲染](b-frontend.md#b04) · [B05 产品界面与交互](b-frontend.md#b05) · [B06 Webpack](b-frontend.md#b06) · [B07 前端工具链与 Monorepo](b-frontend.md#b07) · [B08 性能、可发现性与多端](b-frontend.md#b08) |
| **[C · 后端服务与接口](c-backend.md)** | [C01 Node.js 运行时](c-backend.md#c01) · [C02 NestJS](c-backend.md#c02) · [C03 FastAPI 与 Python 服务](c-backend.md#c03) · [C04 HTTP 与 API 设计](c-backend.md#c04) · [C05 实时通信与事件流](c-backend.md#c05) · [C06 文件与外部集成](c-backend.md#c06) |
| **[D · 数据库、缓存与存储](d-data.md)** | [D01 数据建模](d-data.md#d01) · [D02 SQL 与 PostgreSQL](d-data.md#d02) · [D03 索引与查询优化](d-data.md#d03) · [D04 ORM、连接与迁移](d-data.md#d04) · [D05 Redis 与缓存](d-data.md#d05) · [D06 文件与对象存储](d-data.md#d06) · [D07 事务、锁与并发控制](d-data.md#d07) · [D08 数据架构与分析](d-data.md#d08) |
| **[E · 系统设计与可靠性](e-architecture.md)** | [E01 并发与异步执行](e-architecture.md#e01) · [E02 应用架构与领域设计](e-architecture.md#e02) · [E03 幂等、重试与容错](e-architecture.md#e03) · [E04 消息队列与持久化任务](e-architecture.md#e04) · [E05 分布式系统与容量设计](e-architecture.md#e05) · [E06 业务流程与审批](e-architecture.md#e06) |
| **[F · 安全、测试与交付运维](f-delivery.md)** | [F01 身份认证与会话](f-delivery.md#f01) · [F02 应用安全、租户与隐私](f-delivery.md#f02) · [F03 测试与调试](f-delivery.md#f03) · [F04 工程质量与 CI/CD](f-delivery.md#f04) · [F05 Docker 与服务部署](f-delivery.md#f05) · [F06 云服务与基础设施](f-delivery.md#f06) · [F07 可观测性与性能](f-delivery.md#f07) |
| **[G · 文档智能、检索与 RAG](g-retrieval.md)** | [G01 文档格式与解析](g-retrieval.md#g01) · [G02 OCR、版面与多模态](g-retrieval.md#g02) · [G03 脱敏与成品复检](g-retrieval.md#g03) · [G04 抽取、证据与业务规则](g-retrieval.md#g04) · [G05 知识摄取与分块](g-retrieval.md#g05) · [G06 搜索、Embedding 与向量索引](g-retrieval.md#g06) · [G07 RAG 检索增强生成](g-retrieval.md#g07) |
| **[H · 大模型与 AI 应用](h-models.md)** | [H01 机器学习与大模型原理](h-models.md#h01) · [H02 模型调用与生成参数](h-models.md#h02) · [H03 结构化输出与验证](h-models.md#h03) · [H04 提示词与上下文工程](h-models.md#h04) · [H05 模型适配与路由](h-models.md#h05) · [H06 训练、微调与推理部署](h-models.md#h06) · [H07 多模态应用](h-models.md#h07) |
| **[I · Agent 设计与运行](i-agent.md)** | [I01 Agent 基本结构与执行循环](i-agent.md#i01) · [I02 工具调用 Tool Calling](i-agent.md#i02) · [I03 MCP 与工具互联](i-agent.md#i03) · [I04 会话与记忆](i-agent.md#i04) · [I05 规划、路由与技能](i-agent.md#i05) · [I06 长任务与持久化执行](i-agent.md#i06) · [I07 多 Agent 与人工协作](i-agent.md#i07) · [I08 Agent 框架与扩展](i-agent.md#i08) · [I09 对话界面与流式运行](i-agent.md#i09) · [I10 专用 Agent 与执行环境](i-agent.md#i10) |
| **[J · AI 评测、安全与运营](j-ai-quality.md)** | [J01 评测集与实验管理](j-ai-quality.md#j01) · [J02 质量指标与故障归因](j-ai-quality.md#j02) · [J03 LLMOps、追踪与成本](j-ai-quality.md#j03) · [J04 Agent 安全与治理](j-ai-quality.md#j04) |

## 按问题串起来

箭头表示推荐的联读顺序。每个专题末尾另有三个可跳转的关联专题。

| 场景 | 联读路径 |
| --- | --- |
| B+ · 上传、去重与回查 | [C06 文件与外部集成](c-backend.md#c06) → [C02 NestJS](c-backend.md#c02) → [G01 文档格式与解析](g-retrieval.md#g01) → [D06 文件与对象存储](d-data.md#d06) → [D07 事务、锁与并发控制](d-data.md#d07) → [E03 幂等、重试与容错](e-architecture.md#e03) → [F05 Docker 与服务部署](f-delivery.md#f05) |
| B+ · 下一步做 AI 校对 | [G04 抽取、证据与业务规则](g-retrieval.md#g04) → [H02 模型调用与生成参数](h-models.md#h02) → [H03 结构化输出与验证](h-models.md#h03) → [H04 提示词与上下文工程](h-models.md#h04) → [J01 评测集与实验管理](j-ai-quality.md#j01) → [J02 质量指标与故障归因](j-ai-quality.md#j02) |
| 患者招募 · 文档入库与脱敏 | [C03 FastAPI 与 Python 服务](c-backend.md#c03) → [G01 文档格式与解析](g-retrieval.md#g01) → [G02 OCR、版面与多模态](g-retrieval.md#g02) → [G03 脱敏与成品复检](g-retrieval.md#g03) → [E04 消息队列与持久化任务](e-architecture.md#e04) → [F02 应用安全、租户与隐私](f-delivery.md#f02) |
| 患者招募 · 规则匹配与复核 | [G04 抽取、证据与业务规则](g-retrieval.md#g04) → [I05 规划、路由与技能](i-agent.md#i05) → [I02 工具调用 Tool Calling](i-agent.md#i02) → [H03 结构化输出与验证](h-models.md#h03) → [I07 多 Agent 与人工协作](i-agent.md#i07) → [E06 业务流程与审批](e-architecture.md#e06) |
| 智能工作台 · 登录与组织权限 | [F01 身份认证与会话](f-delivery.md#f01) → [F02 应用安全、租户与隐私](f-delivery.md#f02) → [C03 FastAPI 与 Python 服务](c-backend.md#c03) → [E02 应用架构与领域设计](e-architecture.md#e02) |
| 智能工作台 · 对话断线恢复 | [I01 Agent 基本结构与执行循环](i-agent.md#i01) → [I09 对话界面与流式运行](i-agent.md#i09) → [C05 实时通信与事件流](c-backend.md#c05) → [D05 Redis 与缓存](d-data.md#d05) → [I06 长任务与持久化执行](i-agent.md#i06) |
| 智能工作台 · 工具调用与审批 | [I08 Agent 框架与扩展](i-agent.md#i08) → [I02 工具调用 Tool Calling](i-agent.md#i02) → [I03 MCP 与工具互联](i-agent.md#i03) → [J04 Agent 安全与治理](j-ai-quality.md#j04) → [I07 多 Agent 与人工协作](i-agent.md#i07) → [J03 LLMOps、追踪与成本](j-ai-quality.md#j03) |
| 检索效果排查 | [G05 知识摄取与分块](g-retrieval.md#g05) → [G06 搜索、Embedding 与向量索引](g-retrieval.md#g06) → [G07 RAG 检索增强生成](g-retrieval.md#g07) → [H04 提示词与上下文工程](h-models.md#h04) → [J02 质量指标与故障归因](j-ai-quality.md#j02) |

## 使用与维护

- 从当前进度开始，可先看 [D07 事务、锁与并发控制](d-data.md#d07) 和 [E03 幂等、重试与容错](e-architecture.md#e03)，对照 [004 自检](../projects/document-parser/iterations/004-file-versions-and-deployment.md#学习自检)。
- 网页可按深度筛选，勾选后可只看未勾选项。自评仅保存在当前浏览器的本地存储，换浏览器、移动文件或清除数据后可能无法读取。没有预设掌握状态。
- 增补目录时编辑 A–J 对应的 Markdown。保留专题编号、四列表格和关联行，用「、」分隔知识点。在仓库根目录执行 `node docs/knowledge-map/sync.mjs` 更新离线页。新增专题时同步维护上方目录。
