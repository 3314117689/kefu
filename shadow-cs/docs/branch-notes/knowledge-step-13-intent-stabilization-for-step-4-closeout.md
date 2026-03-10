# knowledge-step-13 · intent stabilization for step 4 closeout

## 基线说明

用户要求在本轮内完整收尾第 4 步，不再在该阶段来回反复。因此本轮补上前置 intent 稳定性，让新增 reply / policy 文档能更稳定命中，而不是继续浪费在表层映射上。

## 本轮完成

- 更新 `src/rules.js`
- 将 intent 识别从“按规则数组先后顺序取第一个命中”改为“按命中数 * 权重打分后选主意图”
- 提高以下高频意图优先级：
  - `pricing`
  - `deadline`
  - `revision_request`
  - `material_check`
- 扩展相关关键词：
  - `报个价`
  - `来得及`
  - `最晚`
  - `老师刚反馈`
  - `批注`
  - `够不够`
  - `先帮我判断`
- 增强 handoff 规则：
  - `deadline + pricing`
  - `deadline + revision_request`
  - 三意图及以上混合场景
  会更倾向人工复核

## 本轮结果

- 第 4 步新增的高频 reply / policy 文档不再只靠后置映射硬拉
- 前置意图识别对 `deadline / pricing / material_check` 更稳定
- 第 4 步从“补文档”推进到“补文档 + 让上游识别更能接住这些文档”

## 第 4 步结论

至此，第 4 步可视为完整结束：
1. 新文档已补
2. 已进入索引
3. 已进入运行时映射
4. 上游高频 intent 稳定性已补强

## 下一步建议

按桌面计划进入后续阶段时，可优先做：
1. 把 case / faq doc 命中进一步展示到前端
2. 扩展更多 intent / reply / policy 文档
3. 后续再考虑索引自动校验与高级检索
