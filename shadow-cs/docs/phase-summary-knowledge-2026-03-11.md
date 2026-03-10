# Shadow CS 知识库阶段性总结（2026-03-11）

> 与桌面版阶段总结同步归档，用于仓库内留痕与本次 Git 提交配套说明。

## 阶段结论

截至当前，`shadow-cs` 的“论文知识库”主线已经完成第一阶段闭环：

- 有结构化知识内容
- 有运行时知识映射
- 有 API 接入
- 有前端展示
- 有推荐动作消费
- 有索引生成与校验能力

知识库已经从“文档沉淀”变成“系统可运行资产”。

## 本阶段已完成能力

### 1. 知识库内容建设
已完成：
- 目录骨架
- 高频意图库第一批
- 核心 SOP 第一批
- replies 第一批
- policy 第一批
- 第一批案例库
- 第一批 FAQ

### 2. 高频 intent 补齐
已补：
- `pricing.md`
- `deadline.md`
- `material-check.md`

### 3. 运行时知识映射
已支持：
- `intentDoc`
- `replyDoc`
- `policyDoc`
- `caseDocs`
- `faqDocs`
- `requiredInfo`
- `suggestedReplies`
- `riskGuidance`
- `handoffSignals`
- `caseHighlights`
- `faqHighlights`

### 4. 推荐动作消费知识库
前端推荐动作已参考：
- `knowledge.requiredInfo`
- `knowledge.handoffSignals`
- `knowledge.faqHighlights`
- `knowledge.caseHighlights`

### 5. 前端工作台展示补齐
当前前端已展示：
- 意图文档
- 回复文档
- 策略文档
- 推荐追问
- 转人工信号
- 保守表达参考
- 命中案例
- 案例处理摘要
- 命中 FAQ
- FAQ 摘要

### 6. 上游 intent 稳定性补强
已对 `src/rules.js` 做过加权打分与混合意图人工复核增强。

### 7. API 编码链路修复
已修复 `parseBody(req)` 中文请求体编码问题，恢复 `deadline / pricing / revision_request` 等意图的 API 全链路正确命中。

### 8. 结构化索引增强
已完成：
- `knowledge/index.json` 升级
- richer metadata：`sections` / `statusHints` / `riskLevel` / `relatedDocs` / `generatedAt`
- `scripts/generate-knowledge-index.js`
- `scripts/validate-knowledge-index.js`
- `npm run generate:knowledge`
- `npm run validate:knowledge`

## 当前真实缺口

- 知识命中精度仍可继续优化
- 文档覆盖仍属于第一阶段
- 前端交互还可以更像工作台
- 高级检索 / RAG 尚未开始

## 当前判断

现阶段不建议立刻上 RAG。

下一阶段更值得优先做的是：
1. 优化知识命中精度
2. 扩充业务知识覆盖
3. 增强前端工作台可操作性

## 一句话总结

`shadow-cs` 的论文知识库第一阶段已经完成：

**它现在已经不是“有文档”，而是“文档、索引、运行时、前端展示、推荐动作”五层打通的知识库 MVP。**
