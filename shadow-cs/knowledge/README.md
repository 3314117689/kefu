# Knowledge Base

这是 `shadow-cs` 的论文相关知识库目录。

## 目标

为后续的聊天智能化、任务拆解、风险控制、人工接管判断和知识检索提供统一知识来源。

## 目录结构

```txt
knowledge/
  intents/   # 业务意图与任务分类
  sops/      # 标准作业流 / workflow
  replies/   # 客服话术与回复模板
  policy/    # 风控、边界、合规规则
  cases/     # 真实案例 / 样本
  faq/       # 常见问题与标准答法
```

## 当前阶段原则

1. 先搭骨架，后填内容
2. 先做高频场景，后扩展长尾
3. 文件内容优先服务客服系统，而不是写成泛泛的论文百科
4. 先 Markdown，后结构化索引
5. 每轮重要推进都补 branch note

## 第一批核心文件

### intents/
- literature-review.md
- revision.md
- defense-ppt.md
- data-analysis.md

### sops/
- literature-review-workflow.md
- revision-workflow.md
- defense-ppt-workflow.md

### replies/
- need-clarification.md
- waiting-material.md
- pricing.md

### policy/
- forbidden-promises.md
- handoff-rules.md

## 后续顺序

1. 先补高频意图库
2. 再补核心 SOP
3. 再补话术库和风控库
4. 再把知识库接入系统
5. 最后再补案例、FAQ 和高级检索
