function runAcademicSupport(message) {
  return {
    agent: 'academic-support-agent',
    reply: '可以先说一下你的专业、题目方向、截止时间，以及目前已有的材料。我先帮你判断适合走哪种支持方式。',
  };
}

module.exports = { runAcademicSupport };
