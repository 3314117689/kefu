# knowledge-step-8 · structured index

## 基线说明

本轮进入知识库下一阶段增强：为现有 Markdown 知识文件建立最小结构化索引，以便后续检索、路由与推荐逻辑不再完全依赖硬编码映射。

## 本轮完成

- 新增 `knowledge/index.json`
- 为现有 intents / sops / replies / policy / cases / faq 建立索引项
- 每个索引项包含：
  - `id`
  - `type`
  - `path`
  - `title`
  - `tags`
  - `appliesTo`
  - `priority`
- 更新 `web/knowledge-base.js`
  - 增加 `readIndex()`
  - 增加 `findIndexedDoc()`
  - 让知识加载开始优先参考 `knowledge/index.json`
- 本地验证：API 仍可正常返回 `conversation.ai.knowledge`

## 当前已达到

- 知识库已有结构化入口
- 后续可以在不大改主逻辑的前提下扩展更多文档映射
- 为后续标签检索、优先级选择、RAG / 向量检索预留了清晰基础

## 当前仍缺

- cases / faq 还未真正参与更细粒度推荐逻辑
- 索引还未驱动前端更丰富的展示
- 还未形成自动生成 / 校验索引的机制

## 下一轮建议

1. 扩展更多高频 intent 文档（pricing / deadline / material-check）
2. 让 cases / faq 参与推荐动作生成
3. 未来可考虑增加索引校验脚本，避免手工维护漂移
