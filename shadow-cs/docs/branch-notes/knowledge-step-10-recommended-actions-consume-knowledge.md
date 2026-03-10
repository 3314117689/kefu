# knowledge-step-10 · recommended actions consume knowledge

## 基线说明

本轮继续按桌面计划推进第 3 步：让推荐动作生成开始消费知识库字段，而不再只是依赖原始手写规则。

## 本轮完成

- 更新 `web/app.js` 中的 `getRecommendedActions(conversation)`
- 推荐动作现在会优先参考：
  - `knowledge.requiredInfo`
  - `knowledge.handoffSignals`
  - `knowledge.faqHighlights`
  - `knowledge.caseHighlights`
- 保留原有规则动作作为兜底，避免一上来把现有体验打碎
- 同步清理 `web/api-server.js` 中 takeover / human-reply 的重复 `enrichConversationWithKnowledge(conversation)` 调用，统一收口到 `normalizeConversation()`

## 当前已达到

- 知识库已开始影响推荐动作生成
- 系统从“展示知识”进一步推进到“按知识建议操作”
- 第 5 步遗留的重复知识增强调用也一并清理掉了

## 下一轮建议

按桌面计划继续补更多高频 reply / policy / intent 文档，或把 case / faq 字段进一步展示到前端面板中。
