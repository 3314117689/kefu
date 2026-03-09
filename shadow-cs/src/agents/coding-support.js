function runCodingSupport(message) {
  return {
    agent: 'coding-support-agent',
    reply: '编程支持可以先评估。你把语言、功能要求、运行环境、截止时间和现有代码情况发我，我先判断复杂度。',
  };
}

module.exports = { runCodingSupport };
