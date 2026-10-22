import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const root = fileURLToPath(new URL('../', import.meta.url));
const localHugo = path.join(root, '.tools', 'hugo-0.168.0', process.platform === 'win32' ? 'hugo.exe' : 'hugo');
const hugo = process.env.HUGO || (existsSync(localHugo) ? localHugo : 'hugo');

let sassDirectory;
try {
  const sassPackage = require.resolve(`sass-embedded-${process.platform}-${process.arch}/package.json`);
  sassDirectory = path.join(path.dirname(sassPackage), 'dart-sass');
} catch {
  console.error('缺少当前平台的 Dart Sass 依赖，请先执行 npm ci。');
  process.exit(1);
}

const env = { ...process.env };
const pathKey = Object.keys(env).find(key => key.toLowerCase() === 'path') || 'PATH';
env[pathKey] = `${sassDirectory}${path.delimiter}${env[pathKey] || ''}`;

const result = spawnSync(hugo, process.argv.slice(2), { cwd: root, env, stdio: 'inherit' });
if (result.error) {
  console.error(`无法启动 Hugo：${result.error.message}\n请安装 Hugo Extended 0.168.0，或通过 HUGO 环境变量指定程序路径。`);
  process.exit(1);
}
process.exit(result.status ?? 1);
