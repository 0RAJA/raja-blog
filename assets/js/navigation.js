(() => {
  function initNavigation() {
    // DoIt opens mobile search on input focus, but its icon has no click handler.
    document.getElementById('search-toggle-mobile')?.addEventListener('click', () => {
      document.getElementById('search-input-mobile')?.focus();
    });

    const groups = [...document.querySelectorAll('.nav-group')];
    const closeAll = except => groups.forEach(group => { if (group !== except) group.open = false; });
    groups.forEach(group => {
      group.addEventListener('toggle', () => {
        if (group.open) closeAll(group);
      });
      group.addEventListener('keydown', event => {
        if (event.key === 'Escape' && group.open) {
          event.preventDefault();
          event.stopPropagation();
          group.open = false;
          group.querySelector('summary').focus();
        }
      });
      group.querySelectorAll('a').forEach(link => link.addEventListener('click', () => { group.open = false; }));
    });
    document.addEventListener('click', event => {
      const active = event.target.closest('.nav-group');
      closeAll(active);
    });
    document.addEventListener('focusin', event => {
      if (!event.target.closest('.nav-group')) closeAll();
    });
    window.matchMedia('(max-width: 680px)').addEventListener('change', () => closeAll());
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initNavigation, { once: true });
  else initNavigation();
})();
