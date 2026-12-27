import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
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

// DoIt 的 autocomplete 会把未加引号且以 / 结尾的 href 当成自闭合标签。
let themeSource = readFileSync(path.join(root, 'themes/DoIt/assets/js/theme.ts'), 'utf8').replaceAll('\r\n', '\n');
function patchSearch(before, after) {
  if (themeSource.split(before).length !== 2) {
    throw new Error('DoIt 搜索实现已变化，请复核搜索链接和 Fuse 加载修复。');
  }
  themeSource = themeSource.replace(before, after);
}
patchSearch('<a href=${uri}><span class="suggestion-title">', '<a href="${uri}"><span class="suggestion-title">');

// 首次输入期间共享同一个加载和建索引任务，失败后允许下一次查询重试。
patchSearch('fetch(searchConfig.fuseIndexURL)', 'window._fuseReady ??= fetch(searchConfig.fuseIndexURL)');
patchSearch(
  'window._fuseIndex = new Fuse(data, options);\n                  finish(search());',
  `window._fuseIndex = new Fuse(data, options);
                }).finally(() => { window._fuseReady = undefined; });
              window._fuseReady.then(() => {
                  if (searchInput.value === query) finish(search());`,
);
const themeOverlay = path.join(root, '.tools', 'doit');
mkdirSync(themeOverlay, { recursive: true });
writeFileSync(path.join(themeOverlay, 'theme.ts'), themeSource);

const env = { ...process.env };
const pathKey = Object.keys(env).find(key => key.toLowerCase() === 'path') || 'PATH';
env[pathKey] = `${sassDirectory}${path.delimiter}${env[pathKey] || ''}`;

const result = spawnSync(hugo, process.argv.slice(2), { cwd: root, env, stdio: 'inherit' });
if (result.error) {
  console.error(`无法启动 Hugo：${result.error.message}\n请安装 Hugo Extended 0.168.0，或通过 HUGO 环境变量指定程序路径。`);
  process.exit(1);
}
process.exit(result.status ?? 1);
