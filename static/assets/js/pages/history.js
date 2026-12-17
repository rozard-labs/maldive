// text this script writes, in the page's language (<html lang>)
  // Timeline: filter by year/month/day, then lay the visible milestones out left/right.
(() => {
  const tr = (en, id, ar) => { const l = document.documentElement.lang; return l === 'id' ? id : l === 'ar' ? ar : en; };
  const list = document.querySelector('.timeline');
  const form = document.querySelector('.tl-filter');
  const count = form.querySelector('.tl-count');
  const items = [...list.children];
  const monthFmt = new Intl.DateTimeFormat(document.documentElement.lang || 'en', { month: 'long' });
      const MONTHS = [...Array(12)].map((_, m) => monthFmt.format(new Date(2000, m, 1)));

  const dates = items.map((li) => {
    const time = li.querySelector('time');
    const [y, m, d] = time.dateTime.split('-').map(Number);
    return { y, m, d, end: Number(time.dataset.end) || y };
  });

  const fill = (name, values, label) => {
    [...new Set(values)].sort((a, b) => a - b)
      .forEach((v) => form.elements[name].add(new Option(label(v), v)));
  };
  fill('year', dates.flatMap(({ y, end }) => Array.from({ length: end - y + 1 }, (_, i) => y + i)), String);
  fill('month', dates.map(({ m }) => m), (m) => MONTHS[m - 1]);
  fill('day', dates.map(({ d }) => d), String);

  // Wide screens: two columns placed by measuring each card instead of a shared row grid, so a short card
  // never inherits the height of a tall one beside it. Each card goes on the side where it can sit highest:
  // one --tl-gap under that side's last card, and at least one --tl-stagger under the milestone before it, so the
  // order still reads top to bottom. Cards of similar height therefore alternate left/right; when one side runs
  // much longer (a busy milestone), the next cards fill the shorter side instead of leaving holes.
  const wide = matchMedia('(min-width: 1024px)'); // keep in sync with the two-column media query in about.css
  const cssPx = (name) => {
    const v = getComputedStyle(list).getPropertyValue(name).trim();
    return parseFloat(v) * (v.endsWith('rem') ? parseFloat(getComputedStyle(document.documentElement).fontSize) : 1);
  };
  let packedWidth = 0;
  const pack = (reassign = false) => {
    reassign ||= list.clientWidth !== packedWidth; // a new width changes every card's height: re-decide the sides
    packedWidth = list.clientWidth;
    const shown = [...list.children].filter((li) => !li.hidden);
    if (!wide.matches) { // one column: normal flow
      list.style.height = '';
      shown.forEach((li) => { li.style.top = ''; });
      return;
    }
    const gap = cssPx('--tl-gap');
    const stagger = cssPx('--tl-stagger');
    const heights = shown.map((li) => li.getBoundingClientRect().height); // read all, then write
    const bottom = { left: -gap, right: -gap };
    let prevTop = -stagger;
    let prevSide = 'right'; // so the first card goes left
    shown.forEach((li, i) => {
      const at = (s) => Math.max(bottom[s] + gap, prevTop + stagger);
      let side = li.dataset.side;
      if (reassign || !side) {
        const alt = prevSide === 'left' ? 'right' : 'left';
        side = at(prevSide) < at(alt) ? prevSide : alt; // higher spot wins; a tie alternates
        li.dataset.side = side;
      }
      // a mere height change (a chip expanding on hover) keeps the sides, so nothing jumps under the cursor
      const top = at(side);
      li.style.top = `${top}px`;
      bottom[side] = top + heights[i];
      prevTop = top;
      prevSide = side;
    });
    list.style.height = `${Math.max(bottom.left, bottom.right, 0)}px`;
  };
  // re-pack whenever any card changes size: window resize, a chip expanding on hover, filtering
  let frame = 0;
  const schedule = () => { cancelAnimationFrame(frame); frame = requestAnimationFrame(() => pack()); };
  const resizes = new ResizeObserver(schedule);
  items.forEach((li) => resizes.observe(li));
  wide.addEventListener('change', schedule);
  document.fonts.ready.then(() => pack(true)); // web fonts change text heights: decide the sides again once loaded

  // Phones: the filter folds behind a button; picks only take effect on "Apply" (wider screens apply on change).
  const phone = matchMedia('(max-width: 767px)'); // keep in sync with the 767px media query in about.css
  const toggle = form.querySelector('.tl-filter-toggle');
  const KEYS = ['year', 'month', 'day'];
  let applied = KEYS.map(() => '');
  const setOpen = (open) => {
    form.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', open);
  };

  const apply = () => {
    applied = KEYS.map((k) => form.elements[k].value);
    const active = applied.filter(Boolean).length;
    toggle.querySelector('.tl-filter-n').textContent = active || '';
    toggle.classList.toggle('is-active', active > 0);
    const [year, month, day] = applied.map(Number);
    let shown = 0;
    items.forEach((li, i) => {
      const { y, m, d, end } = dates[i];
      const match = (!year || (year >= y && year <= end)) && (!month || month === m) && (!day || day === d);
      li.hidden = !match;
      if (!match) return;
      shown++;
    });
    count.textContent = shown
      ? tr(`${shown} milestone${shown === 1 ? '' : 's'}`, `${shown} tonggak`, `عدد المحطات: ${shown}`)
      : tr('No milestones match these filters.', 'Tidak ada tonggak yang cocok dengan filter ini.', 'لا توجد محطات تطابق عوامل التصفية هذه.');
    pack(true); // a different set of milestones: decide the sides again
  };

  // documentation thumbnails (photos and videos) open in a pop-up gallery:
  // ‹ › buttons, arrow keys or a swipe move through the media of the same milestone
  const box = document.querySelector('.tl-lightbox');
  const bigImg = box.querySelector('img');
  const bigVid = box.querySelector('video');
  const caption = box.querySelector('.tl-lb-caption');
  const counter = box.querySelector('.tl-lb-count');
  let gallery = [];
  let current = 0;
  let opener = null;

  // people chips show only the photo; a tooltip (photo, name, role from data-role) appears on hover,
  // keyboard focus or tap. The visually hidden .member-name keeps name and role for screen readers.
  list.querySelectorAll('.member').forEach((m) => {
    m.tabIndex = 0;
    const name = m.querySelector('.member-name');
    const tip = document.createElement('span');
    tip.className = 'member-tip';
    tip.setAttribute('aria-hidden', 'true');
    const text = document.createElement('span');
    const strong = document.createElement('strong');
    strong.textContent = name.textContent;
    text.append(strong);
    if (m.dataset.role) {
      const role = document.createElement('span');
      role.textContent = m.dataset.role;
      text.append(role);
      name.append(`, ${m.dataset.role}`);
    }
    tip.append(m.querySelector('.avatar').cloneNode(true), text);
    m.append(tip);
  });

  const thumbs = [...list.querySelectorAll('.tl-media :is(img, video)')].map((el) => {
    const isVideo = el.tagName === 'VIDEO';
    const name = isVideo ? el.title : el.alt;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = isVideo ? 'tl-thumb is-video' : 'tl-thumb';
    btn.setAttribute('aria-label', `${isVideo ? tr('Play video', 'Putar video', 'تشغيل الفيديو') : tr('Enlarge photo', 'Perbesar foto', 'تكبير الصورة')}${name ? `: ${name}` : ''}`);
    if (isVideo) el.removeAttribute('controls'); // the thumbnail is just the poster; it plays in the pop-up
    el.replaceWith(btn);
    btn.append(el);
    return { btn, el, isVideo, name };
  });

  const stopVideo = () => {
    bigVid.pause();
    bigVid.removeAttribute('src');
    bigVid.load(); // stop downloading the clip
  };

  const show = (i) => {
    current = (i + gallery.length) % gallery.length;
    const { el, isVideo, name } = gallery[current];
    stopVideo();
    bigImg.hidden = isVideo;
    bigVid.hidden = !isVideo;
    if (isVideo) {
      bigVid.src = el.currentSrc || el.src;
      bigVid.play().catch(() => {}); // autoplay can be refused; the controls still work
    } else {
      bigImg.src = el.dataset.full || el.currentSrc || el.src; // tiles show a small copy
      bigImg.alt = el.alt;
    }
    caption.textContent = name;
    counter.textContent = `${current + 1} / ${gallery.length}`;
    box.classList.toggle('is-single', gallery.length < 2);
  };

  thumbs.forEach((t) => t.btn.addEventListener('click', () => {
    const milestone = t.btn.closest('.timeline > li');
    gallery = thumbs.filter((x) => x.btn.closest('.timeline > li') === milestone); // next/prev stay inside this milestone
    opener = t.btn;
    box.showModal();
    show(gallery.indexOf(t));
  }));

  box.querySelector('.tl-prev').addEventListener('click', () => show(current - 1));
  box.querySelector('.tl-next').addEventListener('click', () => show(current + 1));
  box.addEventListener('keydown', (e) => {
    if (e.target === bigVid) return; // arrows seek inside the video player
    if (e.key === 'ArrowRight') show(current + 1);
    if (e.key === 'ArrowLeft') show(current - 1);
  });
  let swipeX = null;
  box.addEventListener('touchstart', (e) => { swipeX = e.touches[0].clientX; }, { passive: true });
  box.addEventListener('touchend', (e) => {
    const dx = e.changedTouches[0].clientX - swipeX;
    if (Math.abs(dx) > 50) show(current + (dx < 0 ? 1 : -1));
  });
  box.addEventListener('click', (e) => { if (e.target === box) box.close(); });
  box.addEventListener('close', () => {
    stopVideo();
    opener?.focus(); // Safari doesn't focus buttons on click, so restore it ourselves
  });

  form.addEventListener('change', () => { if (!phone.matches) apply(); });
  form.addEventListener('reset', () => { if (!phone.matches) setTimeout(apply); }); // values reset after the event
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    apply();
    setOpen(false);
    toggle.focus();
  });
  toggle.addEventListener('click', () => {
    const open = !form.classList.contains('is-open');
    // closing without "Apply" drops the unapplied picks, so the selects match what the timeline shows
    if (!open) KEYS.forEach((k, i) => { form.elements[k].value = applied[i]; });
    setOpen(open);
    if (open) form.elements.year.focus();
  });
  phone.addEventListener('change', () => { setOpen(false); apply(); }); // leaving phone width: show pending picks live
  form.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && form.classList.contains('is-open')) { toggle.click(); toggle.focus(); }
  });
  form.hidden = false;
  list.classList.add('is-split');
  apply();
})();
