// config eslint générale
/* eslint-env node */

module.exports = {
  root: true,
  env: {
    es2022: true
  },
  extends: [
    'eslint:recommended'
  ],
  parserOptions: {
    ecmaVersion: 'latest'
  }
}
