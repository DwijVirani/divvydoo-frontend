module.exports = {
  extends: ['@commitlint/config-conventional'],
  rules: {
    'header-max-length': [2, 'always', 200],
    'footer-max-line-length': [2, 'always', 200],
    'type-enum': [
      2,
      'always',
      [
        'build',
        'bug',
        'chore',
        'ci',
        'docs',
        'feat',
        'fix',
        'perf',
        'refactor',
        'upgrade',
        'revert',
        'style',
        'test',
        'button',
      ],
    ],
  },
};
