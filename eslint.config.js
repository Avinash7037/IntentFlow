export default [
 {ignores:['node_modules/**','dist/**','test-results/**','playwright-report/**','.data/**']},
 {files:['**/*.{js,jsx}'],languageOptions:{ecmaVersion:'latest',sourceType:'module',parserOptions:{ecmaFeatures:{jsx:true}}},rules:{'no-dupe-keys':'error','no-unreachable':'error','no-func-assign':'error','no-constant-binary-expression':'error','no-unsafe-finally':'error'}}
];
