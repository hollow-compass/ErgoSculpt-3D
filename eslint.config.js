import globals from 'globals';

// Linter volontairement minimal : il ne juge pas le style, il attrape les
// identifiants non déclarés (régression 3.5.7 : `plateFitTimer` lu depuis le
// mauvais module) et les variables mortes. Le formatage reste hors périmètre.
const rules = {
  'no-undef': 'error',
  'no-unused-vars': [
    'error',
    {
      argsIgnorePattern: '^_',
      varsIgnorePattern: '^_',
      caughtErrors: 'none',
    },
  ],
};

export default [
  {
    ignores: ['dist/**', 'release/**', 'build/**', 'coverage/**', 'node_modules/**'],
  },
  {
    files: ['src/**/*.js', 'tests/**/*.js', 'vite.config.js', 'postcss.config.js', 'eslint.config.js'],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      // `src/app.js` est importé par les tests Node tout en s'exécutant dans le
      // navigateur : les deux jeux de globales sont donc légitimes ici.
      globals: { ...globals.browser, ...globals.node },
    },
    rules,
  },
  {
    files: ['src/geometry/variants.js', 'src/geometry/variants/**/*.js'],
    rules: {
      // Chaque builder déstructure le même `ctx` : les champs inutilisés par une
      // variante donnée sont volontaires (contrat uniforme, pas du code mort).
      'no-unused-vars': 'off',
    },
  },
  {
    files: ['scripts/**/*.cjs', 'electron/**/*.cjs'],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'commonjs',
      globals: globals.node,
    },
    rules,
  },
];
