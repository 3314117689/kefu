# knowledge-step-12 · runtime mapping for new replies and policy

## 基线说明

本轮补齐第 4 步后半段：把新补的高频 reply / policy 文档真正接入运行时选择逻辑，而不是只停留在索引里。

## 本轮完成

- 更新 `web/knowledge-base.js`
- 新增 `scoreIndexedEntry(entry, conversation, type)`
- 将 reply / policy 的选择从简单 `appliesTo` 匹配，升级为结合：
  - intent
  - status
  - risk
  - waitingHuman
  的综合打分选择
- 调整 `pickReplyDoc(conversation)`：
  - `人工接管中 / waitingHuman -> replies/rejection-and-handoff.md`
  - `risk -> replies/risk-control.md`
  - `general_inquiry -> replies/first-contact.md`
  - `deadline -> replies/deadline.md`
- 调整 policy fallback：
  - `waitingHuman -> policy/handoff-rules.md`
  - `risk -> policy/risk-keywords.md`
  - 其他默认 `policy/forbidden-promises.md`

## 当前已达到

- 新补的高频 reply / policy 已真正参与运行时命中
- 运行时映射不再被 `all` 类型文档长期压住
- 知识库覆盖面开始真正体现在系统输出上

## 下一轮建议

继续按计划推进：
1. 扩展更多 intent / reply / policy 文档，或
2. 把 case / faq doc 命中结果进一步展示到前端 UI
