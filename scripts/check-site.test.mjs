import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

function check(t, html, extraFiles = {}) {
  const root = mkdtempSync(path.join(tmpdir(), 'blog-check-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  mkdirSync(path.join(root, '笔记'));
  writeFileSync(path.join(root, '笔记/index.html'), '<h2 id="标题">标题</h2>');
  writeFileSync(path.join(root, 'A B.png'), '');
  writeFileSync(path.join(root, 'index.html'), '<link rel="canonical" href="https://blog.example/">' + html);
  for (const [file, content] of Object.entries(extraFiles)) writeFileSync(path.join(root, file), content);
  return spawnSync(process.execPath, [fileURLToPath(new URL('check-site.mjs', import.meta.url)), root], { encoding: 'utf8' });
}

test('中文路径、编码锚点、外链、内嵌图片和教学代码不误报', t => {
  const result = check(t, `
    <a href="https://blog.example/笔记/?q=test#%E6%A0%87%E9%A2%98">标题</a>
    <a href="http://example.org/">历史资料</a>
    <a href="https://example.invalid/source.png">原图出处</a>
    <img src="https://blog.example/A%20B.png">
    <picture><source srcset="data:image/png;base64,AAAA 1x, /A%20B.png 2x"><img src="/A%20B.png"></picture>
    <code>http://127.0.0.1:10000/debug/pprof/</code>
    <pre>&lt;img src="file:///example"&gt;</pre>
    <style>p { background: url('A B.png?v=1') }</style>`);
  assert.equal(result.status, 0, result.stderr);
});

test('页面图片、响应式图片、分享图和 CSS 配图须由本站提供', t => {
  const result = check(t, `
    <img src="https://example.invalid/remote.png">
    <picture><source srcset="/A%20B.png 1x, //example.invalid/b.webp 2x"></picture>
    <meta property="og:image" content="https://example.invalid/social">
    <style>p { background: url(https://example.invalid/bg.jpg?v=2) }</style>
    <script>window.config={"search":{"type":"fuse","fuseIndexURL":"/missing.json"}};</script>`);
  assert.equal(result.status, 1);
  for (const address of ['remote.png', 'b.webp', '/social', 'bg.jpg', 'missing.json']) {
    assert.ok(result.stderr.includes(address), result.stderr);
  }
});

test('站点清单、外部样式表和搜索索引按各自所在目录解析', t => {
  const result = check(t, '', {
    'site.webmanifest': JSON.stringify({ start_url: '/gone/', icons: [{ src: '/missing-icon.png' }] }),
    '笔记/main.css': 'a { background: url(../A%20B.png) } b { background: url(lost.svg) }',
    'index.json': JSON.stringify([{ uri: '/笔记/#标题' }, { uri: '/笔记/#old' }]),
  });
  assert.equal(result.status, 1);
  for (const address of ['/gone/', '/missing-icon.png', 'lost.svg', '#old']) {
    assert.ok(result.stderr.includes(address), result.stderr);
  }
  assert.doesNotMatch(result.stderr, /A%20B|#标题/);
});

test('不可发布的地址、资源和锚点会阻止构建', t => {
  const result = check(t, `
    <img src="https://127.0.0.1:57868/assets/a.png"><a href="//localhost:8000/">调试</a>
    <a href="siyuan://blocks/test">笔记</a><img src="file:///tmp/a.png">
    <source srcset="/A%20B.png 1x, /a%20b.png 2x"><img src="http://example.org/img.png">
    <a href="/笔记/#missing">错误标题</a><a href="https://blog.example/deleted/">旧地址</a>
    <link href="/%ZZ" rel="stylesheet"><div style="background:url(/lost.png)"></div>
    <script>window.config={"autocomplete.min.js":"/missing.js"};</script>
    <script>navigator.serviceWorker
      .register('/sw.min.js', { scope: '/' })</script>`);
  assert.equal(result.status, 1);
  for (const address of ['127.0.0.1', 'localhost', 'siyuan:', 'file:', 'a%20b.png', 'http://example.org',
    '#missing', '/deleted/', '/%ZZ', '/lost.png', '/missing.js', '/sw.min.js']) {
    assert.ok(result.stderr.includes(address), result.stderr);
  }
});
