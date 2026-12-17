(function () {
  document.documentElement.classList.add('js-ready');
  document.querySelectorAll('link[data-async-css]').forEach((el) => {
    el.media = 'all';
  });
})();

(function () {
  const $ = (id) => document.getElementById(id);

  // Terapkan warna dot palet dari atribut data-swatch
  document.querySelectorAll('[data-swatch]').forEach((dot) => {
    dot.style.backgroundColor = dot.dataset.swatch;
  });

  // 1. Sinkronisasi rilis bulanan Hero <-> Monthly Ledger
  function selectMonth(tag) {
    const tab = document.querySelector(`#monthPills [data-tag="${tag}"]`);
    if (!tab) return;

    document.querySelectorAll('#monthPills [data-tag]').forEach((b) => {
      const on = b === tab;
      b.classList.toggle('active', on);
      b.setAttribute('aria-selected', String(on));
    });

    document.querySelectorAll('#monthlyList [data-sync-tag]').forEach((b) => {
      const on = b.dataset.syncTag === tag;
      b.classList.toggle('active', on);
      b.classList.toggle('is-ghost', !on);
      b.textContent = on ? 'Aktif di Hero ✓' : 'Pakai di Hero';
    });

    const d = tab.dataset;
    if ($('isoSpec')) $('isoSpec').textContent = `${d.iso} · ${d.size} · Kernel ${d.kernel}`;
    if ($('downloadText')) $('downloadText').textContent = `Download ISO (${d.tag})`;
    if ($('downloadBtn')) $('downloadBtn').href = `../../../downloads/${d.iso}`;
  }

  $('monthPills')?.addEventListener('click', (e) => {
    const tab = e.target.closest('[data-tag]');
    if (tab) selectMonth(tab.dataset.tag);
  });

  $('monthlyList')?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-sync-tag]');
    if (!btn) return;
    selectMonth(btn.dataset.syncTag);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  // 2. Galeri Wallpaper Statis
  $('wpThumbs')?.addEventListener('click', (e) => {
    const thumb = e.target.closest('[data-src]');
    const img = $('wpMainImg');
    if (!thumb || !img) return;
    img.src = thumb.dataset.src;
    img.alt = thumb.dataset.title || '';
    if ($('wpActiveTitle')) $('wpActiveTitle').textContent = thumb.dataset.title || '';
    $('wpThumbs').querySelectorAll('[data-src]').forEach((b) => {
      const on = b === thumb;
      b.classList.toggle('active', on);
      b.setAttribute('aria-selected', String(on));
    });
  });

  // 3. Split-Console Switcher (Culture -> Kernel Patch)
  $('bridgeConsole')?.addEventListener('click', (e) => {
    const tab = e.target.closest('[data-bridge-idx]');
    if (!tab) return;
    const idx = tab.dataset.bridgeIdx;
    $('bridgeConsole').querySelectorAll('[data-bridge-idx]').forEach((b) => {
      const on = b === tab;
      b.classList.toggle('active', on);
      b.setAttribute('aria-selected', String(on));
    });
    $('bridgeConsole').querySelectorAll('[data-bridge-panel]').forEach((p) => {
      if (p.dataset.bridgePanel !== idx) { p.setAttribute('data-panel-hidden', 'true'); } else { p.removeAttribute('data-panel-hidden'); }
    });
  });

  // 4. Salin HEX & Konfigurasi (1 handler delegasi)
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-copy]');
    if (!btn || !navigator.clipboard) return;
    const orig = btn.textContent;
    navigator.clipboard.writeText(btn.dataset.copy).then(() => {
      btn.textContent = 'Tersalin ✓';
      setTimeout(() => { btn.textContent = orig; }, 1400);
    });
  });
})();
