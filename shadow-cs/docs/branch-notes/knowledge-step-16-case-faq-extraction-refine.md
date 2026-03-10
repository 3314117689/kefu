# knowledge-step-16 · case faq extraction refine

## 基线说明

本轮继续补完知识展示后的提取层缺口，目标是解决 `caseHighlights / faqHighlights` 经常为空的问题，让前端新增展示区真正有内容可看。

## 本轮完成

- 更新 `web/knowledge-base.js`
- 增强 `extractSection(docContent, heading)`：
  - 同时支持 `##` 和 `###` 标题
  - 除 `- ` 列表项外，也能提取普通非空正文行
- 新增 `extractFaqHighlights(docContent)`：
  - 将 FAQ 的问答配对提取为更适合展示的摘要行
- 更新知识增强逻辑：
  - `faqHighlights` 改为使用 `extractFaqHighlights()`
  - 若暂无风险提示但命中案例摘要，可用案例摘要补 internal note

## 本轮结果

- case / faq 提取不再只依赖单一列表格式
- 前端新增的案例摘要与 FAQ 摘要区域更容易拿到真实内容
- 知识库从“能命中文档”进一步变成“能提取可展示摘要”
