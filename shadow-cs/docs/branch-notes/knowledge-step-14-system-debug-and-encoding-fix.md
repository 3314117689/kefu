# knowledge-step-14 · system debug and encoding fix

## 基线说明

本轮按用户要求直接完成完整第 5 步，不拆成两次。目标是把“规则层已经正常，但 API 实测仍掉回 `general_inquiry`”的问题彻底查清并修复。

## 问题定位

通过分别验证 `src/rules.js`、`src/orchestrator.js` 和 `web/api-server.js` 的运行链路，确认：

- 规则层识别正常
- orchestrator 输出正常
- 异常出在 API 请求体进入 Web 服务后的中文内容编码处理上

最终定位到：
- `parseBody(req)` 采用字符串直接拼接 chunk
- 在部分 PowerShell / Invoke-RestMethod 场景下，中文 JSON 请求体进入服务后发生乱码
- 乱码后的文本无法命中 intent 规则，导致系统退回 `general_inquiry`

## 本轮修复

- 更新 `web/api-server.js`
- 将 `parseBody(req)` 改为：
  - 先收集 `Buffer` chunks
  - 再统一 `Buffer.concat(...).toString('utf8')`
  - 最后再 `JSON.parse`

## 修复结果

修复后重新验证：
- deadline 场景可正确识别为 `deadline`
- pricing + material_check 可正确识别为混合意图
- revision + pricing + deadline 可正确识别为混合意图，并触发更稳的人工复核路径

## 第 5 步结论

至此，第 5 步完成：
1. 已查清规则层与 API 层不一致的真实原因
2. 已完成编码链路修复
3. 已恢复高频 intent 在 API 全链路中的正常命中
4. 已打通知识库文档、映射逻辑与系统运行链路之间的闭环

## 下一步建议

按后续计划，可进入：
1. 把 case / faq / knowledge 命中结果进一步展示到前端
2. 扩展更多 intent / reply / policy 文档
3. 后续再考虑索引校验脚本与高级检索
