# knowledge-step-4 · replies and policy

## 基线说明

本轮对应论文知识库建设路线图中的第 4 步：补客服话术库与风控库，让知识库从“知道是什么、怎么做”继续推进到“知道怎么说、知道什么时候不能乱说”。

## 本轮完成

已填充 5 个文件的第一版内容：

### replies/
- `knowledge/replies/need-clarification.md`
- `knowledge/replies/waiting-material.md`
- `knowledge/replies/pricing.md`

### policy/
- `knowledge/policy/forbidden-promises.md`
- `knowledge/policy/handoff-rules.md`

每个文件已补齐：
- 使用场景
- 推荐语气 / 原则
- 可直接使用的模板
- 更强推进或更保守版本
- 禁用表达或转人工条件

## 当前已达到

- 知识库已形成第一版基础闭环：意图 + SOP + 话术 + 风控
- 后续系统已具备接入“追问模板”“等待补材料模板”“报价保守回复”“禁止乱承诺”“转人工规则”的基础
- 已开始将论文场景中的风控与客户沟通风格显式化

## 当前仍缺

- `data-analysis` 对应 SOP 尚未补
- cases / faq 仍为空
- 知识库尚未正式接入 `shadow-cs` 现有 API / UI / reply 逻辑

## 下一轮建议

进入第 5 步，把知识库以最小规则映射方式接入系统：
- 按意图读取 intents
- 按场景读取 replies
- 按风险读取 policy
- 将推荐追问 / 风险提示 / 转人工理由串进现有工作台或 API 输出
