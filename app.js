/* ABOOD AYISH — the two identities, the case file, the content, the five-card game. No libraries. */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const wait = ms => new Promise(r => setTimeout(r, reduce ? 0 : ms));
  const EASE = 'cubic-bezier(.16,1,.3,1)';

  /* An email can be added here later; the contact card appears by itself when it is filled in. */
  const EMAIL = '';
  if (EMAIL) { const c = $('[data-email-card]'); c.hidden = false; c.href = 'mailto:' + EMAIL; $('[data-email]').textContent = EMAIL; }

  /* ---------------- header ---------------- */
  const top = $('[data-top]');
  const onScroll = () => top.classList.toggle('is-scrolled', scrollY > 30);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* ---------------- hero entrance ---------------- */
  const hero = $('#hero');
  const heroImg = $('.hero__photo img');
  const ready = () => hero.classList.add('is-ready');
  if (heroImg.complete) ready(); else { heroImg.addEventListener('load', ready, { once: true }); setTimeout(ready, 1800); }

  /* ---------------- THE TRANSFORMATION ----------------
     1 the warm room darkens · 2 red light spreads from where you clicked · 3 the whole site changes colour underneath
     4 "Content Creator & TV Host" appears · 5 a red marker crosses it out, left to right · 6 "I'm MAFIA." slams in
     7 the stage opens on the masked Abood. */
  const tx = $('[data-tx]'), txDark = $('.tx__dark', tx), txRed = $('[data-tx-red]'), txWas = $('[data-tx-was]'), txIm = $('[data-tx-im]');
  const marks = $$('.tx__was .marker path');
  const creatorBox = $('[data-hero-creator]'), mafiaBox = $('[data-hero-mafia]');
  let busy = false;

  function setMode(mode) {
    root.dataset.mode = mode;
    $('meta[name="theme-color"]').content = mode === 'mafia' ? '#0a0808' : '#3a2a20';
    creatorBox.setAttribute('aria-hidden', mode === 'mafia' ? 'true' : 'false');
    mafiaBox.setAttribute('aria-hidden', mode === 'mafia' ? 'false' : 'true');
    creatorBox.inert = mode === 'mafia'; mafiaBox.inert = mode !== 'mafia';
    try { sessionStorage.setItem('abood-mode', mode); } catch (_) {}
  }
  setMode('creator');

  async function toMafia(ev) {
    if (busy || root.dataset.mode === 'mafia') return;
    busy = true;
    const x = ev && ev.clientX ? (ev.clientX / innerWidth * 100) + '%' : '30%';
    const y = ev && ev.clientY ? (ev.clientY / innerHeight * 100) + '%' : '45%';
    tx.style.setProperty('--x', x); tx.style.setProperty('--y', y);
    if (scrollY > innerHeight * .5) scrollTo({ top: 0, behavior: 'auto' });
    root.classList.add('is-locked');
    tx.classList.add('is-on');
    if (reduce) {
      setMode('mafia'); hero.classList.add('is-entered');
      tx.classList.remove('is-on'); root.classList.remove('is-locked'); busy = false; $('.hero__back').focus(); return;
    }
    marks.forEach(p => p.style.strokeDashoffset = '1');
    // 1 darken
    txDark.animate([{ opacity: 0 }, { opacity: .92 }], { duration: 1100, easing: 'ease-in', fill: 'forwards' });
    await wait(550);
    // 2 red light spreads
    txRed.animate([{ clipPath: `circle(0% at ${x} ${y})` }, { clipPath: `circle(150% at ${x} ${y})` }], { duration: 1700, easing: 'cubic-bezier(.6,0,.2,1)', fill: 'forwards' });
    await wait(900);
    // 3 the whole site changes underneath
    setMode('mafia');
    // 4 the old title
    txWas.animate([{ opacity: 0, transform: 'translateY(20px)', filter: 'blur(6px)' }, { opacity: 1, transform: 'none', filter: 'blur(0)' }], { duration: 700, easing: EASE, fill: 'forwards' });
    await wait(800);
    // 5 the marker, drawn left to right (a quick first stroke, then a lighter second pass)
    marks[0].animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: 620, easing: 'cubic-bezier(.45,.05,.35,1)', fill: 'forwards' });
    await wait(380);
    marks[1].animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: 520, easing: 'cubic-bezier(.45,.05,.35,1)', fill: 'forwards' });
    await wait(650);
    txWas.animate([{ opacity: 1, transform: 'none' }, { opacity: .45, transform: 'translateY(-6px) scale(.94)' }], { duration: 500, easing: EASE, fill: 'forwards' });
    // 6 I'm MAFIA.
    txIm.animate([
      { opacity: 0, transform: 'scale(1.6)', filter: 'blur(14px)', letterSpacing: '.2em' },
      { opacity: 1, transform: 'scale(.97)', filter: 'blur(0)', letterSpacing: '0em', offset: .6 },
      { opacity: 1, transform: 'scale(1)', filter: 'blur(0)', letterSpacing: '0em' }
    ], { duration: 900, easing: 'cubic-bezier(.2,.9,.2,1)', fill: 'forwards' });
    $('.tx__words', tx).animate([{ translate: '0 0' }, { translate: '-4px 3px' }, { translate: '4px -2px' }, { translate: '-2px 1px' }, { translate: '0 0' }], { duration: 300, delay: 520 });
    await wait(1700);
    hero.classList.add('is-flying');
    // 7 the words travel to their places in the new hero while the stage opens around them
    const fly = (wrap, from, to) => {
      const P = wrap.getBoundingClientRect(), A = from.getBoundingClientRect(), T = to.getBoundingClientRect();
      const s = T.height / A.height;
      const pcx = P.left + P.width / 2, pcy = P.top + P.height / 2, acx = A.left + A.width / 2, acy = A.top + A.height / 2;
      const tx_ = (T.left + T.width / 2) - pcx - s * (acx - pcx), ty_ = (T.top + T.height / 2) - pcy - s * (acy - pcy);
      const cur = getComputedStyle(wrap).transform;
      return wrap.animate([{ transform: cur === 'none' ? 'none' : cur }, { transform: `translate(${tx_}px, ${ty_}px) scale(${s})` }], { duration: 1000, easing: 'cubic-bezier(.7,0,.2,1)', fill: 'forwards' });
    };
    const f1 = fly(txIm, $('b', txIm), $('.hero__im b'));
    txWas.animate([{ opacity: .45, transform: 'translateY(-6px) scale(.94)' }, { opacity: 0, transform: 'translateY(-30px) scale(.9)' }], { duration: 500, easing: 'ease-in', fill: 'forwards' });
    await wait(250);
    hero.classList.remove('is-entered'); void hero.offsetWidth; hero.classList.add('is-entered');
    txDark.animate([{ opacity: .92 }, { opacity: 0 }], { duration: 1000, easing: 'ease-in-out', fill: 'forwards' });
    txRed.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 1000, easing: 'ease-in-out', fill: 'forwards' });
    await f1.finished;
    await wait(120);
    hero.classList.remove('is-flying');
    const out = tx.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 250, fill: 'forwards' });
    await out.finished;
    [tx, txDark, txRed, txWas, txIm].forEach(el => el.getAnimations().forEach(a => a.cancel()));
    marks.forEach(p => p.getAnimations().forEach(a => a.cancel()));
    tx.classList.remove('is-on'); root.classList.remove('is-locked');
    busy = false;
    $('.hero__back').focus({ preventScroll: true });
  }

  async function toCreator() {
    if (busy || root.dataset.mode === 'creator') return;
    busy = true;
    const go = () => { setMode('creator'); hero.classList.remove('is-entered'); };
    if (reduce) { go(); busy = false; return; }
    // a soft warm dissolve back to the original Abood
    const veil = document.createElement('div');
    veil.style.cssText = 'position:fixed;inset:0;z-index:1000;pointer-events:none;background:radial-gradient(80% 90% at 60% 40%,#7a573f,#2d211a);opacity:0';
    document.body.appendChild(veil);
    await veil.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 600, easing: 'ease-in', fill: 'forwards' }).finished;
    go();
    if (scrollY > innerHeight * .5) scrollTo({ top: 0, behavior: 'auto' });
    hero.classList.remove('is-ready'); void hero.offsetWidth; hero.classList.add('is-ready');
    await veil.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 900, easing: 'ease-out', fill: 'forwards' }).finished;
    veil.remove();
    busy = false;
    $('[data-reveal]').focus({ preventScroll: true });
  }

  $('[data-reveal]').addEventListener('click', toMafia);
  $('[data-mode-back]').addEventListener('click', toCreator);
  $('[data-mode-toggle]').addEventListener('click', e => (root.dataset.mode === 'mafia' ? toCreator() : toMafia(e)));
  $$('[data-scroll]').forEach(a => a.addEventListener('click', e => {
    const t = $(a.getAttribute('href')); if (!t) return;
    e.preventDefault(); t.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  }));

  /* ---------------- reveals + counters ---------------- */
  const counted = new WeakSet();
  const count = el => {
    if (counted.has(el)) return; counted.add(el);
    const to = +el.dataset.count;
    if (reduce) { el.textContent = to; return; }
    const t0 = performance.now(), d = 1600;
    const step = t => { const k = Math.min(1, (t - t0) / d); el.textContent = Math.round(to * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  };
  const io = new IntersectionObserver(entries => entries.forEach(en => {
    if (!en.isIntersecting) return;
    en.target.classList.add('in');
    $$('[data-count]', en.target).forEach(count);
    if (en.target.matches('[data-board]')) drawStrings();
    io.unobserve(en.target);
  }), { threshold: .18, rootMargin: '0px 0px -6% 0px' });
  $$('.reveal, [data-reels], .ad, .stat').forEach(el => io.observe(el));

  /* ---------------- case file: red strings from Abood to every piece of evidence ---------------- */
  const board = $('[data-board]'), strings = $('[data-strings]');
  function drawStrings() {
    if (!board) return;
    const b = board.getBoundingClientRect();
    const pin = el => { const r = el.getBoundingClientRect(); return [r.left + r.width / 2 - b.left, r.top - b.top + 2]; };
    const center = $('.pola--main', board);
    const [cx, cy] = pin(center);
    strings.setAttribute('viewBox', `0 0 ${b.width} ${b.height}`);
    strings.innerHTML = '';
    $$('[data-pin]', board).filter(el => el !== center).forEach(el => {
      const [x, y] = pin(el);
      const l = document.createElementNS('http://www.w3.org/2000/svg', 'line');
      l.setAttribute('x1', cx); l.setAttribute('y1', cy); l.setAttribute('x2', x); l.setAttribute('y2', y);
      l.style.setProperty('--len', Math.hypot(x - cx, y - cy).toFixed(0));
      strings.appendChild(l);
    });
  }
  let rT = 0;
  addEventListener('resize', () => { clearTimeout(rT); rT = setTimeout(() => { if (board.classList.contains('in')) drawStrings(); }, 150); });

  /* ---------------- content: 9:16 cards, preview on hover, full video with sound on click ---------------- */
  $$('[data-video]').forEach((b, i) => {
    const id = b.dataset.video;
    b.innerHTML = `<img src="media/${id}.webp" alt="" loading="lazy" decoding="async"><video muted loop playsinline preload="none" aria-hidden="true"></video>
      <span class="reel__play" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M8 5.5v13l10.5-6.5z"/></svg></span>
      <span class="reel__meta"><span>${String(i + 1).padStart(2, '0')} / 05</span><b>${b.dataset.dur}</b></span>`;
    const v = $('video', b);
    const start = () => { if (!v.src) v.src = `media/${id}-prev.mp4`; v.play().then(() => b.classList.add('is-preview')).catch(() => {}); };
    const stop = () => { b.classList.remove('is-preview'); v.pause(); };
    b.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') start(); });
    b.addEventListener('pointerleave', stop);
    b.addEventListener('click', () => { stop(); openVideo(id, b); });
  });
  const vp = $('[data-vp]'), vv = $('[data-vp-video]');
  let vpFrom = null;
  function openVideo(id, from) {
    vpFrom = from; vv.src = `media/${id}.mp4`; vv.poster = `media/${id}.webp`;
    vp.hidden = false; root.classList.add('is-locked');
    vv.play().catch(() => {}); $('[data-vp-close]').focus({ preventScroll: true });
  }
  function closeVideo() {
    vv.pause(); vv.removeAttribute('src'); vv.load(); vp.hidden = true; root.classList.remove('is-locked');
    if (vpFrom) vpFrom.focus({ preventScroll: true });
  }
  $('[data-vp-close]').addEventListener('click', closeVideo);
  vp.addEventListener('click', e => { if (e.target === vp) closeVideo(); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && !vp.hidden) closeVideo(); });

  /* ---------------- brand campaigns: the real ads play silently while on screen; Watch opens them with sound ---------------- */
  const adIO = new IntersectionObserver(es => es.forEach(en => {
    const v = en.target;
    if (en.isIntersecting && !reduce) { if (v.preload === 'none') v.preload = 'auto'; v.play().catch(() => {}); } else v.pause();
  }), { threshold: .35 });
  $$('[data-ad-video]').forEach(v => adIO.observe(v));
  $$('[data-ad-full]').forEach(b => b.addEventListener('click', () => { $$('[data-ad-video]').forEach(v => v.pause()); openVideo(b.dataset.adFull, b); }));

  /* ---------------- THE GAME: five cards, one Mafia ---------------- */
  const cardsBox = $('[data-cards]'), msg = $('[data-msg]'), game = $('[data-game]');
  const CITIZEN_SVG = '<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="20" r="11"/><path d="M10 58c0-13 10-22 22-22s22 9 22 22z"/></svg>';
  const CITIZEN_LINES = [
    'Innocent. Just a <b>citizen</b>. The Mafia is still at the table.',
    'Another <b>citizen</b>. Someone here is lying.',
    'Clean. A <b>citizen</b>. Keep your eyes open.',
    'Wrong suspect. An innocent <b>citizen</b>.'
  ];
  let roles = [], flips = 0, over = false, shuffling = false;

  function build() {
    cardsBox.innerHTML = '';
    for (let i = 0; i < 5; i++) {
      const li = document.createElement('li');
      li.innerHTML = `<button type="button" class="card" aria-label="Card ${i + 1}, face down">
        <span class="card__in">
          <span class="card__back"><span class="card__emblem">M</span></span>
          <span class="card__face card__face--citizen"><small>Identity</small>${CITIZEN_SVG}<strong>Citizen</strong></span>
        </span></button>`;
      cardsBox.appendChild(li);
      $('.card', li).addEventListener('click', () => flip(i));
    }
  }
  function deal() {
    const m = Math.floor(Math.random() * 5);
    roles = [0, 1, 2, 3, 4].map(i => (i === m ? 'mafia' : 'citizen'));
    $$('.card', cardsBox).forEach((c, i) => {
      c.className = 'card'; c.disabled = false;
      c.setAttribute('aria-label', `Card ${i + 1}, face down`);
      const face = $('.card__face', c);
      face.className = 'card__face card__face--' + roles[i];
      face.innerHTML = roles[i] === 'mafia'
        ? '<small>Identity</small><img src="img/mask-face.webp" alt=""><strong>Mafia</strong>'
        : `<small>Identity</small>${CITIZEN_SVG}<strong>Citizen</strong>`;
    });
    flips = 0; over = false;
  }
  function flip(i) {
    const c = $$('.card', cardsBox)[i];
    if (over || shuffling || c.classList.contains('is-open')) return;
    c.classList.add('is-open'); c.disabled = true; flips++;
    c.setAttribute('aria-label', `Card ${i + 1}: ${roles[i]}`);
    if (roles[i] === 'mafia') {
      over = true; c.classList.add('is-mafia');
      game.classList.remove('is-caught'); void game.offsetWidth; game.classList.add('is-caught');
      msg.innerHTML = flips === 1
        ? '<b>You found the Mafia.</b><br>First card. Nobody saw that coming.'
        : `<b>You found the Mafia.</b><br>It took you ${flips} cards. Trust no one.`;
      setTimeout(() => $$('.card', cardsBox).forEach((o, j) => { if (!o.classList.contains('is-open')) setTimeout(() => { o.classList.add('is-open'); o.disabled = true; o.setAttribute('aria-label', `Card ${j + 1}: citizen`); }, j * 120); }), 1300);
    } else {
      const left = 5 - flips;
      msg.innerHTML = CITIZEN_LINES[(flips - 1) % CITIZEN_LINES.length] + (left > 1 ? ` ${left} cards left.` : '');
    }
  }
  async function shuffle() {
    if (shuffling) return;
    shuffling = true;
    const cards = $$('.card', cardsBox);
    cards.forEach(c => { c.classList.remove('is-open'); c.disabled = true; });
    msg.textContent = 'Shuffling the identities...';
    await wait(cards.some(c => c.classList.contains('is-mafia')) ? 700 : 500);
    const box = cardsBox.getBoundingClientRect(), cx = box.left + box.width / 2, cy = box.top + box.height / 2;
    const offs = cards.map(c => { const r = c.getBoundingClientRect(); return [cx - (r.left + r.width / 2), cy - (r.top + r.height / 2)]; });
    if (!reduce) {
      // gather into one pile, riffle, then deal back out
      await Promise.all(cards.map((c, i) => c.animate([{ transform: 'none' }, { transform: `translate(${offs[i][0]}px, ${offs[i][1]}px) rotate(${(i - 2) * 4}deg)` }], { duration: 520, easing: EASE, fill: 'forwards' }).finished));
      for (let k = 0; k < 3; k++) {
        await Promise.all(cards.map((c, i) => c.animate([
          { transform: `translate(${offs[i][0]}px, ${offs[i][1]}px) rotate(${(i - 2) * 4}deg)` },
          { transform: `translate(${offs[i][0] + (i % 2 ? 26 : -26)}px, ${offs[i][1] - 6}px) rotate(${(i % 2 ? 8 : -8)}deg)` },
          { transform: `translate(${offs[i][0]}px, ${offs[i][1]}px) rotate(${(2 - i) * 4}deg)` }
        ], { duration: 260, easing: 'ease-in-out', fill: 'forwards' }).finished));
      }
    }
    deal();
    if (!reduce) {
      await Promise.all(cards.map((c, i) => c.animate([{ transform: `translate(${offs[i][0]}px, ${offs[i][1]}px)` }, { transform: 'none' }], { duration: 700, delay: i * 70, easing: EASE, fill: 'forwards' }).finished));
      cards.forEach(c => c.getAnimations().forEach(a => a.cancel()));
    }
    cards.forEach(c => { c.disabled = false; });
    msg.innerHTML = 'Five cards. One of them is the <b>Mafia</b>. Pick a card.';
    shuffling = false;
  }
  build(); deal();
  $('[data-shuffle]').addEventListener('click', shuffle);

  /* ---------------- contact: copy the number ---------------- */
  $$('[data-copy]').forEach(b => b.addEventListener('click', async () => {
    const lab = $('[data-copy-label]', b), old = lab.textContent;
    try { await navigator.clipboard.writeText(b.dataset.copy); lab.textContent = 'Copied ✓'; }
    catch (_) {
      const t = document.createElement('textarea'); t.value = b.dataset.copy; t.style.position = 'fixed'; t.style.opacity = '0'; document.body.appendChild(t); t.select();
      try { document.execCommand('copy'); lab.textContent = 'Copied ✓'; } catch (__) { lab.textContent = b.dataset.copy; }
      t.remove();
    }
    setTimeout(() => { lab.textContent = old; }, 2000);
  }));
})();
