# 影子客服系统（shadow-cs）

一个可扩展的 AI 客服中台原型。

## 当前目标

- 先落地客服系统核心，不绑定具体外部渠道
- 支持统一消息结构、意图分类、agent 路由、风险控制、人工接管判定
- 后续可扩展接入企业微信、闲鱼、淘宝等渠道

## 当前范围（MVP 原型）

- 统一数据模型（conversation / message）
- 影子调度器（Shadow Orchestrator）
- 基础 agent 注册与路由
- 风险词与高风险场景识别
- 回复改写：避免“太像 AI”
- 转人工判定

## 暂不包含

- 外部平台正式接入
- 真实支付/收款能力
- 复杂多 agent 群聊协作
- 数据库持久化

## 目录结构

```txt
shadow-cs/
  README.md
  docs/
    plan.md
    backlog.md
  src/
    index.js
    orchestrator.js
    models.js
    rules.js
    utils.js
    agents/
      intent-router.js
      academic-support.js
      design-support.js
      coding-support.js
      risk-control.js
      handoff.js
      rewriter.js
```

## 运行

```powershell
node .\shadow-cs\src\index.js
```

## 下一步

- 增加真实知识库查询接口
- 增加数据库存储
- 增加外部渠道 adapter
- 做更多浏览器层真实交互回归
