import {execSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

console.log('1/3 正在构建前端资源 (ELECTRON_BUILD=true)...');
execSync('npx vite build', {
  stdio: 'inherit',
  env: {
    ...process.env,
    ELECTRON_BUILD: 'true',
  },
});

const hasElectron = fs.existsSync(path.resolve('node_modules', 'electron'));
const hasBuilder = fs.existsSync(
  path.resolve('node_modules', 'electron-builder'),
);

if (!hasElectron || !hasBuilder) {
  console.log('2/3 正在临时安装 Electron 打包工具（不修改 package.json）...');
  execSync('npm install --no-save electron electron-builder', {
    stdio: 'inherit',
  });
} else {
  console.log('2/3 已检测到 Electron 打包环境，跳过安装...');
}

console.log('3/3 正在打包 Windows .exe (安装版 + 便携版)...');
execSync('npx electron-builder --config electron-builder.json --win --publish never', {
  stdio: 'inherit',
});

console.log('打包完成！请查看 release/ 目录下的 .exe 文件。');
