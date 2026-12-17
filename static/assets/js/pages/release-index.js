(function () {
  document.documentElement.classList.add('js-ready');
  document.querySelectorAll('link[data-async-css]').forEach((el) => {
    el.media = 'all';
  });
})();

(function () {
  document.documentElement.classList.add('js-ready');
  const PAGE_SIZE = 4;
  const spine = document.getElementById('spineList');
  const rows = spine ? Array.from(spine.querySelectorAll('.spine-row')) : [];
  if (!rows.length) return;

  const $ = (id) => document.getElementById(id);
  const pad = (n) => String(n).padStart(2, '0');
  const pagWrap = $('pagBtns');
  const prevBtn = pagWrap?.querySelector('[data-page-nav="prev"]');
  const nextBtn = pagWrap?.querySelector('[data-page-nav="next"]');
  const pageBtns = pagWrap ? Array.from(pagWrap.querySelectorAll('[data-page]')) : [];

  let channel = 'all';
  let page = 1;

  function setActiveBtn(btn, on) {
    btn.classList.toggle('active', on);
    btn.classList.toggle('is-ghost', !on);
  }

  function inspect(row) {
    rows.forEach((r) => r.classList.toggle('focused', r === row));
    const d = row.dataset;
    if ($('inspBadge')) $('inspBadge').textContent = d.badge || '';
    if ($('inspCode')) $('inspCode').textContent = `${d.code || ''} // ${(d.island || '').toUpperCase()}`;
    if ($('inspTitle')) $('inspTitle').textContent = `Chapter ${d.num || ''} — ${d.island || ''}`;
    if ($('inspDesc')) $('inspDesc').textContent = d.summary || '';
    if ($('inspLatest')) $('inspLatest').textContent = d.latest || '';
    if ($('inspFocus')) $('inspFocus').textContent = d.focus || '';
    if ($('inspCulture')) $('inspCulture').textContent = d.essence || '';
    if ($('inspLink')) $('inspLink').href = row.getAttribute('href') || '#';
    $('inspSvg')?.querySelector('path')?.setAttribute('d', d.svg || '');
  }

  function render() {
    const visible = rows.filter((r) => channel === 'all' || r.dataset.channel === channel);
    const pages = Math.max(1, Math.ceil(visible.length / PAGE_SIZE));
    page = Math.max(1, Math.min(page, pages));
    const start = (page - 1) * PAGE_SIZE;

    rows.forEach((r) => { if (true) { r.setAttribute('data-panel-hidden', 'true'); } else { r.removeAttribute('data-panel-hidden'); } });
    visible.slice(start, start + PAGE_SIZE).forEach((r) => { if (false) { r.setAttribute('data-panel-hidden', 'true'); } else { r.removeAttribute('data-panel-hidden'); } });

    if ($('pagRange')) {
      $('pagRange').textContent = `CH.${pad(start + 1)}–${pad(Math.min(start + PAGE_SIZE, visible.length))} DARI ${pad(visible.length)}`;
    }

    pageBtns.forEach((btn) => {
      const p = Number(btn.dataset.page);
      const current = p === page;
      if (p > pages) { btn.setAttribute('data-panel-hidden', 'true'); } else { btn.removeAttribute('data-panel-hidden'); }
      setActiveBtn(btn, current);
      btn.setAttribute('aria-current', current ? 'page' : 'false');
    });

    if (prevBtn) prevBtn.disabled = page <= 1;
    if (nextBtn) nextBtn.disabled = page >= pages;
  }

  spine.addEventListener('mouseover', (e) => {
    const row = e.target.closest('.spine-row');
    if (row) inspect(row);
  });

  spine.addEventListener('focusin', (e) => {
    const row = e.target.closest('.spine-row');
    if (row) inspect(row);
  });

  pagWrap?.addEventListener('click', (e) => {
    const nav = e.target.closest('[data-page-nav]');
    if (nav && !nav.disabled) {
      page += nav.dataset.pageNav === 'next' ? 1 : -1;
      render();
      return;
    }
    const numBtn = e.target.closest('[data-page]');
    if (numBtn) {
      page = Number(numBtn.dataset.page);
      render();
    }
  });

  $('filterBar')?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-channel]');
    if (!btn) return;
    channel = btn.dataset.channel;
    page = 1;
    $('filterBar').querySelectorAll('[data-channel]').forEach((b) => setActiveBtn(b, b === btn));
    const first = rows.find((r) => channel === 'all' || r.dataset.channel === channel);
    if (first) inspect(first);
    render();
  });

  render();
})();
