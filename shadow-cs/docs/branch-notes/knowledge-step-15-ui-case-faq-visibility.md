# knowledge-step-15 · ui case faq visibility

## 基线说明

本轮按用户要求一口气完成下一阶段，不拆成两次。目标是把后端已经返回的 case / faq / knowledge 命中结果，完整展示到前端工作台，而不是继续停留在隐藏字段里。

## 本轮完成

- 更新 `web/index.html`
  - 新增展示区块：
    - 命中案例
    - 案例处理摘要
    - 命中 FAQ
    - FAQ 摘要
- 更新 `web/app.js`
  - 新增对应 DOM 引用
  - 在 `renderKnowledgePanels(ai)` 中渲染：
    - `knowledge.caseDocs`
    - `knowledge.caseHighlights`
    - `knowledge.faqDocs`
    - `knowledge.faqHighlights`
- 更新 `web/styles.css`
  - 增加知识块换行与 inspector 滚动样式
- 本地验证：API 返回已包含 case / faq 相关字段，可供前端直接展示

## 本轮结果

- 工作台右侧 AI 面板已不再只展示意图 / 追问 / 风控
- 一线视图现在可以直接看到案例命中与 FAQ 命中结果
- 知识库在前端的可见性进一步完整化

## 下一步建议

后续可继续：
1. 让 case / faq 摘要支持一键填入人工回复
2. 扩展更多高频 intent / reply / policy 文档
3. 继续增强索引与知识命中精细度
