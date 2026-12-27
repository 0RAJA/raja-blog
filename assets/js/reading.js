(() => {
  function initReading() {
    // Let the browser zoom the original diagram without losing the reading position.
    document.querySelectorAll('article.single #content img[src]').forEach(image => {
      if (image.closest('a, button, pre, code')) return;
      if (!/^https?:\/\//.test(image.src)) return;
      const link = document.createElement('a');
      link.className = 'original-image';
      link.href = image.src;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.title = '在新标签页查看原图';
      link.setAttribute('aria-label', [link.title, image.alt].filter(Boolean).join(' · '));
      const picture = image.closest('picture') || image;
      picture.replaceWith(link);
      link.append(picture);
    });

    // Hugo adds an empty parent list when the first content heading is H2.
    // Remove that placeholder so the theme can show the top-level TOC links.
    document.querySelectorAll('.toc-content nav').forEach(nav => {
      let list = nav.firstElementChild;
      while (list?.tagName === 'UL' && list.children.length === 1) {
        const item = list.firstElementChild;
        const nested = item.firstElementChild;
        if (item.tagName !== 'LI' || item.children.length !== 1 || nested?.tagName !== 'UL') break;
        list.replaceWith(nested);
        list = nested;
      }
    });
    const toc = document.getElementById('toc-auto');
    const article = document.querySelector('article.page.single');
    const storageKey = 'raja-blog:toc-collapsed';

    if (toc?.querySelector('a[href^="#"]') && article) {
      const toolbar = document.createElement('div');
      toolbar.className = 'reading-tools';
      toolbar.setAttribute('role', 'group');
      toolbar.setAttribute('aria-label', '阅读布局');

      const toggle = document.createElement('button');
      toggle.id = 'reading-toc-toggle';
      toggle.type = 'button';
      toggle.setAttribute('aria-controls', 'toc-auto');
      toolbar.append(toggle);
      article.prepend(toolbar);

      const restore = document.createElement('button');
      restore.id = 'reading-toc-restore';
      restore.type = 'button';
      restore.textContent = '展开目录';
      restore.setAttribute('aria-controls', 'toc-auto');
      restore.setAttribute('aria-expanded', 'false');
      document.body.append(restore);

      let collapsed = false;
      try { collapsed = localStorage.getItem(storageKey) === 'true'; } catch { /* Reading still works without storage. */ }

      function apply(save = false) {
        document.documentElement.classList.toggle('blog-toc-collapsed', collapsed);
        toggle.textContent = collapsed ? '展开目录' : '收起目录';
        toggle.setAttribute('aria-expanded', String(!collapsed));
        if (window.scrollEventSet && window._tocOnScroll) {
          if (collapsed) window.scrollEventSet.delete(window._tocOnScroll);
          else {
            window.scrollEventSet.add(window._tocOnScroll);
            window._tocOnScroll();
          }
        }
        if (save) {
          try { localStorage.setItem(storageKey, String(collapsed)); } catch { /* Keep the session preference. */ }
        }
      }

      toggle.addEventListener('click', () => { collapsed = !collapsed; apply(true); });
      restore.addEventListener('click', () => { collapsed = false; apply(true); toggle.focus({ preventScroll: true }); });
      apply();
    }

    const staticToc = document.getElementById('toc-static');
    const summary = staticToc?.querySelector('.details-summary');
    if (summary) {
      summary.setAttribute('role', 'button');
      summary.tabIndex = 0;
      summary.setAttribute('aria-controls', 'toc-content-static');
      const update = () => summary.setAttribute('aria-expanded', String(staticToc.classList.contains('open')));
      summary.addEventListener('click', update);
      summary.addEventListener('keydown', event => {
        if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); summary.click(); }
      });
      update();
    }

    const dialog = document.getElementById('toc-dialog');
    const drawer = document.getElementById('toc-drawer-button');
    if (dialog && drawer) {
      dialog.setAttribute('aria-label', '文章目录');
      drawer.setAttribute('aria-label', '打开文章目录');
      drawer.setAttribute('aria-controls', 'toc-dialog');
      drawer.setAttribute('aria-expanded', 'false');
      const close = document.createElement('button');
      close.type = 'button';
      close.className = 'toc-dialog-close';
      close.textContent = '关闭目录';
      close.addEventListener('click', event => { event.stopPropagation(); dialog.close(); drawer.focus(); });
      dialog.prepend(close);
      drawer.addEventListener('click', () => drawer.setAttribute('aria-expanded', String(dialog.open)));
      dialog.addEventListener('close', () => drawer.setAttribute('aria-expanded', 'false'));
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initReading, { once: true });
  else initReading();
})();
