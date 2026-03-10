# knowledge-step-3 · core sops

## 基线说明

本轮对应论文知识库建设路线图中的第 3 步：补高频论文场景的核心 SOP，让系统不只会识别意图，也开始具备任务推进视角。

## 本轮完成

已填充 3 个核心 SOP 文件的第一版内容：

- `knowledge/sops/literature-review-workflow.md`
- `knowledge/sops/revision-workflow.md`
- `knowledge/sops/defense-ppt-workflow.md`

每个文件已补齐：
- 适用场景
- 输入材料要求
- 标准处理步骤
- 输出物定义
- 常见问题
- 时间估算参考
- 风险与边界
- 交付前检查清单

## 当前已达到

- 知识库已从“会判断客户在说什么”进一步推进到“知道这类任务一般怎么推进”
- 后续可直接基于这些 SOP 生成追问字段、材料清单、任务拆解建议和交付检查项
- `shadow-cs` 的论文知识层开始具备业务流程视角，而不只是分类标签

## 当前仍缺

- `data-analysis` 对应 SOP 还未补
- 话术库和风控库的内容仍未填充
- 知识库尚未接入现有 API / 工作台逻辑

## 下一轮建议

进入第 4 步，优先补客服话术库与风控库：
- replies: `need-clarification.md`、`waiting-material.md`、`pricing.md`
- policy: `forbidden-promises.md`、`handoff-rules.md`
