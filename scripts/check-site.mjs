// Check the rendered site, including theme output and standalone HTML handbooks.
// Never fetch a URL. External availability must not gate a release.
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { parse } from 'parse5';

const root = process.argv[2] || 'public';
const read = file => readFileSync(path.join(root, file), 'utf8');
const files = new Set();
const anchors = new Map();
const references = [];
let home;
let images = 0;

function collect(dir = '') {
  for (const entry of readdirSync(path.join(root, dir), { withFileTypes: true })) {
    const file = dir + entry.name.normalize('NFC');
    if (entry.isDirectory()) collect(file + '/');
    if (entry.isFile()) files.add(file);
  }
}

function css(file, text) {
  const urls = /url\(\s*(?:"([^"]*)"|'([^']*)'|([^\s)'"]+))\s*\)/gi;
  for (const match of text.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(urls)) {
    const url = match[1] ?? match[2] ?? match[3];
    if (!url.startsWith('#')) references.push([file, url, 'url']);
  }
}

function inspect(file, node) {
  const tag = node.tagName;
  if (tag) {
    const attrs = Object.fromEntries(node.attrs.map(a => [a.name, a.value]));
    const add = (url, kind) => references.push([file, url, kind]);
    if (attrs.id) anchors.get(file).add(attrs.id);
    if (tag === 'a' && attrs.name) anchors.get(file).add(attrs.name);
    if (tag === 'img') images++;
    if (file === 'index.html' && tag === 'link' && attrs.rel === 'canonical') {
      home = new URL(attrs.href);
    }
    for (const key of ['src', 'href', 'poster', 'data-src']) {
      if (!(key in attrs)) continue;
      const isImage = tag === 'img' || tag === 'image' || key === 'poster' ||
        (tag === 'input' && attrs.type === 'image') ||
        (tag === 'source' && node.parentNode?.tagName === 'picture') ||
        (tag === 'link' && (attrs.as === 'image' || /\b(icon|image_src)\b/.test(attrs.rel)));
      if (isImage) add(attrs[key], 'image');
      else add(attrs[key], tag === 'a' && key === 'href' ? 'link' : key);
    }
    if (tag === 'object' && attrs.data) add(attrs.data, 'data');
    // A URL (including a data URI) may contain commas. Descriptors end at the next comma.
    for (const list of [attrs.srcset, attrs['data-srcset'], attrs.imagesrcset]) {
      if (!list) continue;
      for (const match of list.matchAll(/(?:^|,)[\s,]*([^\s,]\S*?)(?:\s+[^,]*|(?=,(?:\s|$))|$)/g)) {
        add(match[1], 'srcset');
      }
    }
    if (tag === 'meta' && ['og:image', 'twitter:image'].includes(attrs.property || attrs.name)) {
      add(attrs.content, 'image');
    }
    if (tag === 'meta' && attrs['http-equiv']?.toLowerCase() === 'refresh') {
      const dest = attrs.content?.match(/;\s*url=(.+)/i);
      if (dest) add(dest[1], 'link');
    }
    if (attrs.style) css(file, attrs.style);
    if (tag === 'style') css(file, node.childNodes[0]?.value || '');
    // DoIt declares search dependencies and the service worker in inline scripts.
    if (tag === 'script') {
      const script = node.childNodes[0]?.value || '';
      const worker = script.match(/navigator\.serviceWorker\s*\.register\(\s*['"]([^'"]+)['"]/);
      if (worker) add(worker[1], 'serviceWorker');
      const config = script.match(/^window\.config=(\{.*\});$/s);
      if (config) {
        const settings = JSON.parse(config[1]);
        if (settings.search?.type === 'fuse') add(settings.search.fuseIndexURL, 'fuseIndexURL');
        for (const [name, url] of Object.entries(settings)) {
          if (name.endsWith('.js') && typeof url === 'string') add(url, name);
        }
      }
    }
  }
  for (const child of node.childNodes || []) inspect(file, child);
}

function check(file, raw, kind) {
  const value = raw?.trim();
  if (!value) return kind === 'link' ? null : '资源地址为空';
  if (/^(file:|siyuan:|[a-z]:[\\/]|\\\\)/i.test(value)) return '本机路径';
  const url = new URL(value, new URL('/' + file, home));
  if (!['http:', 'https:'].includes(url.protocol)) return;
  if (/^(?:127\.|0\.0\.0\.0$|\[::1?\]$)|(?:^|\.)localhost\.?$/.test(url.hostname)) return '本机地址';
  if (url.protocol === 'http:' && kind !== 'link') return '非 HTTPS 资源';
  // Readers should fetch images from this deployment. Ordinary outbound links stay valid.
  if (url.origin !== home.origin && (['image', 'srcset', 'icon'].includes(kind) ||
      (kind === 'url' && /\.(?:avif|webp|png|jpe?g|gif|svg|ico)$/i.test(url.pathname)))) {
    return '图片须存入博客仓库并使用本站地址';
  }
  if (url.hostname !== home.hostname) return;
  const name = decodeURIComponent(url.pathname).slice(1).normalize('NFC');
  const target = files.has(name) ? name : path.posix.join(name, 'index.html');
  if (!files.has(target)) return '站内目标不存在或大小写不符';
  if (url.hash && anchors.has(target)) {
    const id = decodeURIComponent(url.hash.slice(1).split(':~:')[0]);
    if (id && id.toLowerCase() !== 'top' && !anchors.get(target).has(id)) return '锚点不存在';
  }
}

collect();
for (const file of files) {
  if (file.endsWith('.html')) {
    anchors.set(file, new Set());
    inspect(file, parse(read(file), { scriptingEnabled: false }));
  } else if (file.endsWith('.css')) css(file, read(file));
  else if (file.endsWith('.webmanifest')) {
    const manifest = JSON.parse(read(file));
    if ('start_url' in manifest) references.push([file, manifest.start_url, 'start_url']);
    for (const icon of manifest.icons || []) references.push([file, icon.src, 'icon']);
  }
}
if (!home) throw new Error('找不到首页或生产 canonical URL');
if (files.has('index.json')) {
  for (const item of JSON.parse(read('index.json'))) {
    if (item.uri) references.push(['index.json', item.uri, 'link']);
  }
}
const errors = new Set();
for (const [file, raw, kind] of references) {
  let error;
  try { error = check(file, raw, kind); }
  catch { error = 'URL 或编码无效'; }
  if (error) errors.add(`${file} [${kind}] ${error}：${raw}`);
}
for (const message of errors) console.error(message);
console.log(`已检查 ${anchors.size} 个 HTML 文件，共 ${references.length} 处引用（含 ${images} 张图片），发现 ${errors.size} 个问题。`);
if (errors.size) process.exitCode = 1;
