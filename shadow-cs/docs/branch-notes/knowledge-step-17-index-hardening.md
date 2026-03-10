# knowledge-step-17 · index hardening

## 基线说明

本轮补完桌面计划中的“增强结构化索引能力”。目标不是继续堆文档，而是把 `knowledge/index.json` 从最小静态索引推进到可校验、元数据更完整的版本。

## 本轮完成

- 将 `knowledge/index.json` 升级到 `version: 2`
- 补入索引元数据：
  - `sections`
  - `statusHints`
  - `riskLevel`
  - `relatedDocs`
  - `generatedAt`
- 新增校验脚本：
  - `scripts/validate-knowledge-index.js`
- 新增生成脚本：
  - `scripts/generate-knowledge-index.js`
- 新增 npm script：
  - `npm run generate:knowledge`
  - `npm run validate:knowledge`

## 校验范围

脚本会检查：
- id 是否缺失或重复
- path 是否缺失或重复
- type 是否合法
- 索引文件是否真实存在
- `sections` / `statusHints` / `relatedDocs` 是否为数组
- `riskLevel` 是否为 `low|medium|high`
- knowledge 目录中的 Markdown 文件是否全部进入索引

## 本轮结果

到这里，桌面计划里的“增强结构化索引能力”已完成第一版闭环：
- 有 richer metadata
- 有自动生成脚本
- 有自动校验
- 有统一脚本入口

后续如果要继续增强，可再补自动生成命令包装与更细颗粒的路由评分逻辑。
