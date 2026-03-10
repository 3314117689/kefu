# knowledge-step-6 · ui knowledge panels

## 基线说明

本轮在完成后端知识接入后，继续把知识库结果展示到工作台 UI，避免 `conversation.ai.knowledge` 只停留在 API 返回里而没有实际可见性。

## 本轮完成

- 更新 `web/index.html`
  - 在 AI 辅助面板中新增：
    - 知识库命中
    - 推荐追问
    - 转人工信号
  - 在建议回复卡片中新增：
    - 保守表达参考
- 更新 `web/app.js`
  - 新增知识面板 DOM 引用
  - 新增 `renderKnowledgePanels(ai)`
  - 将 `conversation.ai.knowledge` 渲染到 UI
- 更新 `web/styles.css`
  - 为知识块、紧凑 KV 项等新增样式
- 本地验证：
  - 已启动 Web 服务并确认首页 `200 OK`

## 当前已达到

- 工作台已能直接展示知识库命中的文档来源
- 一线操作视图已能看到推荐追问、保守表达和转人工信号
- 知识库不再只是后台能力，而开始成为工作台的一部分

## 当前仍缺

- knowledge 显示仍是基础文本块，尚未做更精细的交互
- cases / faq 仍未补
- `data-analysis` 对应 SOP 尚未补
- 还未进入更高级检索或更细粒度路由映射

## 下一轮建议

继续补内容层：
1. `data-analysis-workflow.md`
2. `cases/` 初始案例库
3. `faq/` 初始 FAQ
