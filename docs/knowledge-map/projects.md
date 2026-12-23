# 从项目代码反查知识点

[返回目录](README.md) · [离线检索](index.html#paths)

专题编号可跳转。B+ 直接链接本仓库文件，另两个项目使用对应 prod 提交的仓库相对路径。这里仅列出代码阅读入口，关联专题还包括延伸知识。

## Project B+ · 文档解析

| 知识点 | 专题 | 代码入口 |
| --- | --- | --- |
| 页面状态、定位、导出 | [B03](b-frontend.md#b03) · [B05](b-frontend.md#b05) | [App.tsx](../../apps/document-parser/web/src/App.tsx) |
| 接口校验、错误映射 | [C02](c-backend.md#c02) · [C04](c-backend.md#c04) · [C06](c-backend.md#c06) | [documents.controller.ts](../../apps/document-parser/api/src/documents.controller.ts) |
| DOCX、XML、段落锚点 | [G01](g-retrieval.md#g01) · [G04](g-retrieval.md#g04) | [parse-docx.ts](../../apps/document-parser/api/src/parse-docx.ts) |
| 文件指纹、临时文件、去重 | [D06](d-data.md#d06) · [E03](e-architecture.md#e03) | [originals-store.ts](../../apps/document-parser/api/src/originals-store.ts) |
| 约束、快照、事务与并发 | [D01](d-data.md#d01) · [D04](d-data.md#d04) · [D07](d-data.md#d07) | [001-document-versions.sql](../../apps/document-parser/api/migrations/001-document-versions.sql)<br>[document-versions.ts](../../apps/document-parser/api/src/document-versions.ts) |
| 并发上传、故障注入、重启恢复 | [E03](e-architecture.md#e03) · [F03](f-delivery.md#f03) | [persistence.test.mjs](../../apps/document-parser/api/test/persistence.test.mjs) |
| 镜像、服务编排、数据卷 | [F05](f-delivery.md#f05) | [Dockerfile](../../infra/document-parser/Dockerfile)<br>[compose.yaml](../../infra/document-parser/compose.yaml) |
## 患者招募 · recru · prod · 27b9d72

| 知识点 | 专题 | 代码入口 |
| --- | --- | --- |
| Python 服务、路由与依赖 | [A07](a-foundations.md#a07) · [C03](c-backend.md#c03) | `app/main.py`<br>`app/api/deps.py` |
| 身份校验、租户上下文 | [F01](f-delivery.md#f01) · [F02](f-delivery.md#f02) | `app/core/security.py` |
| SQLAlchemy 与数据模型 | [D01](d-data.md#d01) · [D04](d-data.md#d04) | `app/repositories/database.py`<br>`app/repositories/models.py` |
| 表格、嵌入附件、批量导入 | [G01](g-retrieval.md#g01) · [C06](c-backend.md#c06) | `app/services/patient_import/parsing/xlsx_ole_zip_parser.py` |
| 数据库任务、租约与重试 | [D07](d-data.md#d07) · [E04](e-architecture.md#e04) | `app/services/patient_import/jobs/postgres_job_runner.py`<br>`app/services/redaction/jobs/postgres_job_runner.py` |
| OCR、敏感区域合并、PDF 写入 | [G02](g-retrieval.md#g02) · [G03](g-retrieval.md#g03) | `app/services/redaction/detection/rapidocr_detector.py`<br>`app/services/redaction/detection/composite_detector.py`<br>`app/services/redaction/writing/pymupdf_writer.py` |
| 文档解析与字段抽取 | [G01](g-retrieval.md#g01) · [G04](g-retrieval.md#g04) | `app/services/docling_document_parser.py`<br>`app/services/langextract_field_extractor.py` |
| 模型结构化输出与失败恢复 | [H03](h-models.md#h03) · [E03](e-architecture.md#e03) | `app/agents/structured_output.py` |
| 规则拆解、领域技能 | [I05](i-agent.md#i05) · [G04](g-retrieval.md#g04) | `app/agents/runtime_rule_structurer.py`<br>`app/agents/skills/eligibility-matching/SKILL.md` |
| 知识查询、事实工具与引用 | [G07](g-retrieval.md#g07) · [I02](i-agent.md#i02) | `app/agents/tools/document_fact_tools.py`<br>`app/services/evidence_reference_utils.py` |
| 判定聚合与结果检查 | [G04](g-retrieval.md#g04) · [H03](h-models.md#h03) | `app/services/screening_aggregation_service.py`<br>`app/services/screening_result_validator.py` |
## 智能工作台 · agent-workspace-server · prod · 5858e6a0

| 知识点 | 专题 | 代码入口 |
| --- | --- | --- |
| 应用工厂、生命周期与模块装配 | [C03](c-backend.md#c03) · [E02](e-architecture.md#e02) | `app_config/app_factory.py`<br>`app_config/lifespan.py`<br>`app_config/modules.py` |
| BFF 登录、OIDC、组织隔离 | [F01](f-delivery.md#f01) · [F02](f-delivery.md#f02) | `core/security/auth_bff/login_flow.py`<br>`core/security/auth_bff/oidc.py`<br>`core/database/tenant.py` |
| Alembic、迁移分支与模块边界 | [D04](d-data.md#d04) · [F04](f-delivery.md#f04) | `migrations/README.md`<br>`migrations/schema_contract.py` |
| 模型注册、路由与计费 | [H05](h-models.md#h05) · [J03](j-ai-quality.md#j03) | `core/models/registry.py`<br>`services/model_routing.py`<br>`services/credit_billing.py` |
| 对话 Agent 与团队分工 | [I01](i-agent.md#i01) · [I07](i-agent.md#i07) · [I08](i-agent.md#i08) | `services/agent_service.py`<br>`agents/chat_agent.py`<br>`teams/subtask_team.py` |
| MCP、工具装配与权限 | [I02](i-agent.md#i02) · [I03](i-agent.md#i03) · [J04](j-ai-quality.md#j04) | `tools/tool_assembly.py`<br>`tools/mcp/mcp_client.py`<br>`tools/mcp/mount_policy.py` |
| 上下文与长期记忆 | [H04](h-models.md#h04) · [I04](i-agent.md#i04) | `core/context_guard.py`<br>`services/learning_memory_service.py` |
| 分块、向量化与存储适配 | [G05](g-retrieval.md#g05) · [G06](g-retrieval.md#g06) | `knowledge/chunkers/text_chunker.py`<br>`knowledge/embedders/openai_embedder.py`<br>`knowledge/vector_stores/pgvector_store.py` |
| 流式事件、人工暂停、回放 | [C05](c-backend.md#c05) · [D05](d-data.md#d05) · [I07](i-agent.md#i07) · [I09](i-agent.md#i09) | `handlers/chat_stream.py`<br>`services/run_buffer.py`<br>`services/chat_continue.py` |
| 运行心跳、取消与定时对账 | [E04](e-architecture.md#e04) · [I06](i-agent.md#i06) | `services/run_heartbeat.py`<br>`services/run_cancel.py`<br>`scheduler/jobs.py` |
| 独立执行环境、并发与额度 | [E01](e-architecture.md#e01) · [I10](i-agent.md#i10) · [J03](j-ai-quality.md#j03) | `work/execution/admission.py`<br>`work/execution/concurrency.py`<br>`work/execution/accounting.py` |
| 评测与追踪 | [J01](j-ai-quality.md#j01) · [J02](j-ai-quality.md#j02) · [J03](j-ai-quality.md#j03) | `eval/judges.py`<br>`eval/runner.py`<br>`tracing/setup.py` |
