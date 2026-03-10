# knowledge-step-9 · case faq runtime integration

## 基线说明

本轮继续按桌面计划推进第 2 步：让已有的案例库和 FAQ 不再只是静态文档，而是进入运行时知识加载逻辑。

## 本轮完成

- 更新 `web/knowledge-base.js`
- 修正高频 intent 的默认映射：
  - `pricing -> intents/pricing.md`
  - `deadline -> intents/deadline.md`
  - `material_check -> intents/material-check.md`
- 新增 `pickIndexedDocs(type, conversation, limit)`
- 让系统可按 intent / status / tags 选取相关 case / faq 文档
- 在 `conversation.ai.knowledge` 中新增：
  - `caseDocs`
  - `faqDocs`
  - `caseHighlights`
  - `faqHighlights`
- 本地验证：API 返回中可看到 case / faq 相关字段

## 当前已达到

- cases / faq 已开始进入系统运行逻辑
- 知识库从“能展示”进一步变成“能参与决策参考”
- 后续可继续把这些字段接入前端和推荐动作生成

## 下一轮建议

按桌面计划进入下一步：让推荐动作生成开始消费知识库字段，而不只是依赖原始硬编码规则。
