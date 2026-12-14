import firebaseRulesPlugin from '@firebase/eslint-plugin-security-rules';

const config = [
  {
    ignores: [
      'dist/**/*',
      '.next/**/*',
      'node_modules/**/*',
      'app/**/*',
      'components/**/*',
      'context/**/*',
      'data/**/*',
      'hooks/**/*',
      'lib/**/*',
      'scripts/**/*',
      '*.ts',
      '*.mjs',
      '*.js',
    ],
  },
  firebaseRulesPlugin.configs['flat/recommended'],
];

export default config;
