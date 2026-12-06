const {execSync} = require('node:child_process');
const fs = require('node:fs');

console.log('1/3 正在构建前端资源 (ELECTRON_BUILD=true)...');
execSync('npx vite build', {
  stdio: 'inherit',
  env: {...process.env, ELECTRON_BUILD: 'true'},
});

console.log('2/3 正在打包 Windows .exe...');
execSync('npx --yes electron-builder --config electron-builder.json --win --publish never', {
  stdio: 'inherit',
  env: process.env,
});

console.log('3/3 构建完成，请查看 release/ 目录。');
