# knowledge-step-5 · system integration

## 基线说明

本轮对应论文知识库建设路线图中的第 5 步：不继续只写 Markdown，而是把知识库以最小规则映射方式接进 `shadow-cs` 现有系统。

## 本轮完成

- 新增 `web/knowledge-base.js`
- 建立最小知识映射与加载逻辑：
  - 按 intent 映射知识文件
  - 按会话状态映射 reply / policy 文件
  - 从知识文件中抽取：
    - `需要先确认的信息`
    - `可直接发送模板`
    - `推荐替代表达`
    - `触发转人工的核心条件`
- 在 `web/api-server.js` 中接入知识增强逻辑
- 现在返回的 conversation `ai` 字段中已新增 `knowledge`：
  - `intentDoc`
  - `replyDoc`
  - `policyDoc`
  - `requiredInfo`
  - `suggestedReplies`
  - `riskGuidance`
  - `handoffSignals`
- 知识内容已能影响：
  - `ai.suggestedReply`
  - `ai.internalNote`
  - 部分 checklist 回填

## 当前已达到

- 知识库已不再只是静态文档，而是开始成为系统实际输出的一部分
- API 返回已具备知识驱动的推荐追问、保守表达与转人工信号
- 后续 UI 可直接消费 `conversation.ai.knowledge` 来展示建议和提示

## 当前仍缺

- 前端 UI 还未显式展示 `ai.knowledge` 中的更多结构化内容
- `data-analysis` 对应 SOP 仍未补
- intent 映射仍是最小版本，尚未覆盖更多场景
- 还未进入 cases / faq / 更高级检索阶段

## 验证结果

- 已在本地端口 `3131` 启动服务并发起 `POST /api/conversations` 验证
- 返回结果中已确认 `conversation.ai.knowledge` 存在并带出知识文件映射与抽取内容

## 下一轮建议

优先进入下一阶段二选一：
1. 补前端展示，让工作台直接显示知识建议
2. 继续补 `cases/` 与 `faq/`，增强真实业务语义
