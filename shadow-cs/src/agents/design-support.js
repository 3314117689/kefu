function runDesignSupport(message) {
  return {
    agent: 'design-support-agent',
    reply: '设计这块可以先接。你把用途、风格要求、尺寸规格、截止时间发我，我先帮你拆需求。',
  };
}

module.exports = { runDesignSupport };
