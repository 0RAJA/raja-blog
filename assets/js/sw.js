// DoIt's default worker requires a missing /offline page. Keep the fallback
// self-contained and leave asset requests, HTTP errors and other caches alone.
self.addEventListener('fetch', event => {
  const { request } = event;
  if (request.mode !== 'navigate' || request.method !== 'GET' ||
      new URL(request.url).origin !== self.location.origin) return;

  event.respondWith(fetch(request).catch(() => new Response(
    `<!doctype html><html lang="zh-CN"><meta charset="utf-8">
    <meta name="viewport" content="width=device-width,initial-scale=1">
    <meta name="color-scheme" content="light dark">
    <title>连接中断 · Raja's Blog</title>
    <main><h1>暂时无法连接博客</h1><p>请检查网络连接，然后<a href="">重新加载</a>。</p></main></html>`,
    { status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8' } }
  )));
});
