(() => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const easeOut = t => 1 - Math.pow(1 - t, 3);
  const easeInOut = t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  /* ---------- SMOOTH SCROLL (inertia, like the reel) ---------- */
  // Wheel input eases toward its target; keyboard, touch and scrollbar stay native.
  const smooth = { on: !reduceMotion && !window.matchMedia('(pointer: coarse)').matches, target: 0, y: 0, active: false };
  const maxScroll = () => document.documentElement.scrollHeight - window.innerHeight;
  if (smooth.on) {
    document.documentElement.style.scrollBehavior = 'auto';
    smooth.target = smooth.y = window.scrollY;
    window.addEventListener('wheel', e => {
      if (e.ctrlKey || e.defaultPrevented) return;
      if (e.target.closest && e.target.closest('.table-wrap') && Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      e.preventDefault();
      if (!smooth.active) smooth.target = smooth.y = window.scrollY;
      const unit = e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? window.innerHeight : 1;
      smooth.target = clamp(smooth.target + e.deltaY * unit * 0.9, 0, maxScroll());
      smooth.active = true;
    }, { passive: false });
    window.addEventListener('scroll', () => { if (!smooth.active) smooth.target = smooth.y = window.scrollY; }, { passive: true });
    document.querySelectorAll('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
      const id = a.getAttribute('href');
      const el = id === '#top' ? null : document.querySelector(id);
      if (id !== '#top' && !el) return;
      e.preventDefault();
      smooth.y = window.scrollY;
      smooth.target = clamp(el ? el.getBoundingClientRect().top + window.scrollY - 70 : 0, 0, maxScroll());
      smooth.active = true;
    }));
  }
  function stepSmooth() {
    if (!smooth.active) return;
    smooth.y = lerp(smooth.y, smooth.target, 0.085);
    if (Math.abs(smooth.target - smooth.y) < 0.5) { smooth.y = smooth.target; smooth.active = false; }
    window.scrollTo(0, smooth.y);
  }

  /* ---------- RIBBON FIELD: fixed behind the page, reshapes with scroll ---------- */
  const cv = document.getElementById('ribbons');
  const ctx = cv.getContext('2d');
  let W = 0, H = 0, DPR = 1;
  const LINES = 64, STEPS = 60;
  const seeds = Array.from({ length: LINES }, (_, i) => ({
    s: (i / (LINES - 1)) * 2 - 1,
    ph: Math.random() * Math.PI * 2,
    sp: 0.25 + Math.random() * 0.35,
    teal: Math.random() > 0.72,
  }));
  // One ribbon shape per section; the field eases between them as you scroll.
  const SHAPES = [
    { sel: '.hero',     fx: .40, fy: .60, rot: -.50, bend: -.30, spread: .60, pinch: .010, amp: .010, bright: 1.0 },
    { sel: '#makers',   fx: .66, fy: .26, rot: -1.2, bend: .50,  spread: .42, pinch: .030, amp: .020, bright: .65 },
    { sel: '#compare',  fx: .22, fy: .52, rot: -.22, bend: .25,  spread: .72, pinch: .050, amp: .030, bright: .32 },
    { sel: '#npu',      fx: .82, fy: .64, rot: .38,  bend: -.30, spread: .58, pinch: .030, amp: .030, bright: .55 },
    { sel: '#pin',      fx: .50, fy: .50, rot: .02,  bend: 0,    spread: .38, pinch: .020, amp: .020, bright: .18 },
    { sel: '#anatomy',  fx: .70, fy: .40, rot: -.85, bend: .35,  spread: .50, pinch: .040, amp: .040, bright: .45 },
    { sel: '#tiers',    fx: .45, fy: .58, rot: .08,  bend: .15,  spread: .55, pinch: .060, amp: .060, bright: .60 },
    { sel: '#chooser',  fx: .55, fy: .30, rot: -.06, bend: -.12, spread: .50, pinch: .050, amp: .050, bright: .50 },
  ];
  const KEYS = ['fx', 'fy', 'rot', 'bend', 'spread', 'pinch', 'amp', 'bright'];
  const cur = { ...SHAPES[0] };
  let shapeY = [];

  function measure() {
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth; H = window.innerHeight;
    cv.width = W * DPR; cv.height = H * DPR;
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    shapeY = SHAPES.map(s => {
      const el = document.querySelector(s.sel);
      return el ? el.getBoundingClientRect().top + window.scrollY - H * 0.35 : 0;
    });
    shapeY[0] = 0;
    srEls.forEach(o => { o.last = -1; });
  }

  function targetShape() {
    const y = window.scrollY;
    let k = 0;
    while (k < shapeY.length - 1 && y >= shapeY[k + 1]) k++;
    if (k >= SHAPES.length - 1) return SHAPES[SHAPES.length - 1];
    const span = Math.max(1, shapeY[k + 1] - shapeY[k]);
    const t = easeInOut(clamp((y - shapeY[k]) / span));
    const out = {};
    KEYS.forEach(key => { out[key] = lerp(SHAPES[k][key], SHAPES[k + 1][key], t); });
    return out;
  }

  const introStart = performance.now();
  function drawRibbons(now) {
    const tgt = targetShape();
    const follow = reduceMotion ? 1 : 0.07;
    KEYS.forEach(key => { cur[key] = lerp(cur[key], tgt[key], follow); });

    const reveal = reduceMotion ? 1 : easeOut(clamp((now - introStart - 150) / 1900));
    const time = reduceMotion ? 0 : now * 0.001;
    const narrow = W < 720;
    const fx = W * (narrow ? Math.max(cur.fx, 0.55) : cur.fx);
    const fy = H * cur.fy;
    const D = Math.hypot(W, H) * 0.62;
    const cos = Math.cos(cur.rot), sin = Math.sin(cur.rot);

    ctx.clearRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'lighter';
    const lastStep = Math.max(2, Math.round(STEPS * reveal));

    for (const L of seeds) {
      const center = 1 - Math.min(1, Math.abs(L.s) * 1.3);
      const a = (0.05 + center * 0.36) * cur.bright * reveal;
      if (a < 0.004) continue;
      const pts = [];
      for (let j = 0; j <= lastStep; j++) {
        const x = -0.6 + (j / STEPS) * 1.6;
        const ax = Math.abs(x);
        const wave = Math.sin(x * 3.2 + time * L.sp + L.ph) * cur.amp * (0.4 + ax);
        const ly = (L.s * (cur.pinch + cur.spread * Math.pow(ax, 1.6)) + cur.bend * x * x + wave) * D * 0.5;
        const lx = x * D;
        pts.push([fx + lx * cos - ly * sin, fy + lx * sin + ly * cos]);
      }
      const p0 = pts[0], p1 = pts[pts.length - 1];
      const g = ctx.createLinearGradient(p0[0], p0[1], p1[0], p1[1]);
      const tint = L.teal ? '79,209,197' : '198,242,78';
      g.addColorStop(0, `rgba(${tint},0)`);
      g.addColorStop(0.28, `rgba(${tint},${a})`);
      g.addColorStop(0.4, `rgba(236,255,190,${Math.min(1, a * 1.6)})`);
      g.addColorStop(0.7, `rgba(${tint},${a * 0.8})`);
      g.addColorStop(1, `rgba(${tint},0)`);
      ctx.strokeStyle = g;
      ctx.lineWidth = 0.6 + center * 1.5;
      ctx.beginPath();
      ctx.moveTo(p0[0], p0[1]);
      for (let j = 1; j < pts.length; j++) ctx.lineTo(pts[j][0], pts[j][1]);
      ctx.stroke();
    }

    // glowing knot where the ribbons pinch
    const r = Math.max(W, H) * 0.26;
    const glow = ctx.createRadialGradient(fx, fy, 0, fx, fy, r);
    glow.addColorStop(0, `rgba(220,255,150,${(0.2 + Math.sin(time * 0.9) * 0.03) * cur.bright * reveal})`);
    glow.addColorStop(1, 'rgba(198,242,78,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'source-over';
  }

  /* ---------- DIE MAP ---------- */
  const info = {
    pcore: ['P‑cores', 'Performance cores. Big, fast, power-hungry. They take bursty work like opening apps, compiling and game logic.'],
    ecore: ['E‑cores', 'Efficiency cores. Smaller and slower each, but cheap on power. Background tasks and multithreaded work spread across them.'],
    cache: ['Cache', 'Fast on-chip memory shared by the cores. More cache means fewer slow trips out to RAM, which helps games and compilers in particular.'],
    gpu: ['Integrated GPU', 'Graphics and parallel compute. Rated in GPU cores (Apple), Xe cores (Intel) or compute units (AMD). Bigger means better games and faster renders.'],
    npu: ['NPU', 'Neural processing unit. Runs AI work like background blur, transcription and small local models at a fraction of the CPU or GPU power. Rated in TOPS.'],
    media: ['Media engine', 'Fixed-function video encode and decode (H.264, HEVC, AV1, ProRes on Mac). It\'s why 4K playback barely touches the battery.'],
    mem: ['Memory controller', 'Connects the chip to RAM. Wider buses and faster LPDDR5X mean more bandwidth, which matters most for the GPU and AI models.'],
    io: ['I/O', 'Thunderbolt / USB4, PCIe for SSDs, display outputs and wireless. It decides what the laptop can plug into.'],
  };
  const die = document.getElementById('die');
  const rk = document.querySelector('#readout .readout-k');
  const rv = document.querySelector('#readout .readout-v');
  function show(k) {
    rk.textContent = info[k][0]; rv.textContent = info[k][1];
    die.querySelectorAll('.blk').forEach(b => b.classList.toggle('active', b.dataset.k === k));
  }
  ['mouseover', 'focusin', 'click'].forEach(ev => die.addEventListener(ev, e => {
    const b = e.target.closest('.blk'); if (b) show(b.dataset.k);
  }));
  show('pcore');

  /* ---------- SPEC DATA ---------- */
  const chips = [
    { maker: 'Apple', name: 'Apple M4', fam: 'MacBook Air · MacBook Pro', cores: 10, layout: '4P + 6E', gpu: '10‑core GPU', tops: 38, node: 'TSMC 3 nm', best: 'Battery, everyday' },
    { maker: 'Apple', name: 'Apple M4 Max', fam: 'MacBook Pro 14 / 16', cores: 16, layout: '12P + 4E', gpu: 'Up to 40‑core GPU', tops: 38, node: 'TSMC 3 nm', best: 'Pro video, 3D' },
    { maker: 'Apple', name: 'Apple M5', fam: 'MacBook Pro 14', cores: 10, layout: '4P + 6E', gpu: '10‑core GPU, neural accel.', tops: null, node: 'TSMC 3 nm', best: 'On-device AI on Mac' },
    { maker: 'Intel', name: 'Core Ultra 7 258V', fam: 'Lunar Lake', cores: 8, layout: '4P + 4LP‑E', gpu: 'Arc 140V (8 Xe2)', tops: 47, node: 'TSMC N3B', best: 'Thin & light, battery' },
    { maker: 'Intel', name: 'Core Ultra 9 285H', fam: 'Arrow Lake‑H', cores: 16, layout: '6P + 8E + 2LP‑E', gpu: 'Arc 140T', tops: 13, node: 'TSMC N3B', best: 'CPU power + dGPU' },
    { maker: 'Intel', name: 'Core Ultra X9 388H', fam: 'Panther Lake', cores: 16, layout: '4P + 8E + 4LP‑E', gpu: 'Arc B390 (12 Xe3)', tops: 50, node: 'Intel 18A', best: 'Balanced, strong iGPU' },
    { maker: 'AMD', name: 'Ryzen AI 9 HX 370', fam: 'Strix Point', cores: 12, layout: '4 Zen 5 + 8 Zen 5c', gpu: 'Radeon 890M (16 CU)', tops: 50, node: 'TSMC 4 nm', best: 'Multithreaded, gaming' },
    { maker: 'AMD', name: 'Ryzen AI Max+ 395', fam: 'Strix Halo', cores: 16, layout: '16 Zen 5', gpu: 'Radeon 8060S (40 CU)', tops: 50, node: 'TSMC 4 nm', best: 'Local LLMs, workstation' },
    { maker: 'Qualcomm', name: 'Snapdragon X Elite', fam: 'X1E‑84‑100', cores: 12, layout: '12 Oryon', gpu: 'Adreno X1‑85', tops: 45, node: 'TSMC 4 nm', best: 'Windows battery life' },
    { maker: 'Qualcomm', name: 'Snapdragon X2 Elite Extreme', fam: 'X2E‑96‑100', cores: 18, layout: '12 Prime + 6 Perf', gpu: 'Adreno X2‑90', tops: 80, node: 'TSMC 3 nm', best: 'ARM Windows flagship' },
  ];
  const maxTops = Math.max(...chips.map(c => c.tops || 0));

  /* ---------- TABLE (rows cascade in) ---------- */
  const tbody = document.querySelector('#specs tbody');
  let filter = 'all', sortKey = null, sortDir = -1, tableSeen = reduceMotion;

  function renderTable() {
    let rows = chips.filter(c => filter === 'all' || c.maker === filter);
    if (sortKey) rows = [...rows].sort((a, b) => ((a[sortKey] ?? -1) - (b[sortKey] ?? -1)) * sortDir);
    tbody.innerHTML = rows.map((c, i) => `
      <tr class="${tableSeen ? 'row-in' : ''}" style="animation-delay:${i * 55}ms">
        <td class="name">${esc(c.name)}<small>${esc(c.fam)}</small></td>
        <td class="num">${c.cores}</td>
        <td><span class="pill">${esc(c.layout)}</span></td>
        <td>${esc(c.gpu)}</td>
        <td class="num"><span class="tops-cell">${c.tops ?? '<span title="Apple has not published a TOPS figure for M5">n/a</span>'}<span class="tops-bar"><i style="width:${((c.tops || 0) / maxTops) * 100}%"></i></span></span></td>
        <td>${esc(c.node)}</td>
        <td>${esc(c.best)}</td>
      </tr>`).join('');
  }
  document.querySelectorAll('.controls .chip').forEach(btn => btn.addEventListener('click', () => {
    filter = btn.dataset.f;
    document.querySelectorAll('.controls .chip').forEach(b => b.classList.toggle('on', b === btn));
    renderTable();
  }));
  document.querySelectorAll('#specs th.sortable').forEach(th => {
    th.tabIndex = 0;
    const go = () => {
      const k = th.dataset.s;
      sortDir = sortKey === k ? -sortDir : -1;
      sortKey = k;
      document.querySelectorAll('#specs th').forEach(x => x.classList.toggle('sorted', x === th));
      renderTable();
    };
    th.addEventListener('click', go);
    th.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
  });
  renderTable();
  if (!reduceMotion) {
    tbody.querySelectorAll('tr').forEach(tr => { tr.style.opacity = 0; });
    new IntersectionObserver(([e], o) => {
      if (!e.isIntersecting) return;
      tableSeen = true; o.disconnect();
      tbody.querySelectorAll('tr').forEach(tr => { tr.style.opacity = ''; tr.classList.add('row-in'); });
    }, { threshold: 0.2 }).observe(tbody);
  }

  /* ---------- NPU CUBES (staggered rise + count-up) ---------- */
  const cubes = document.getElementById('cubes');
  const plotted = chips.filter(c => c.tops).sort((a, b) => a.tops - b.tops);
  const chartMax = 90;
  cubes.innerHTML = plotted.map(c => `
    <div class="cube ${c.tops >= 40 ? 'hi' : ''}" title="${esc(c.name)}: ${c.tops} TOPS">
      <span class="cube-val" data-v="${c.tops}">${reduceMotion ? c.tops : 0}</span>
      <div class="cube-col" data-h="${(c.tops / chartMax) * 100}"></div>
      <span class="cube-name">${esc(c.name.replace('Snapdragon ', 'SD ').replace('Core Ultra ', 'CU ').replace('Apple ', '').replace(' Extreme', ''))}</span>
    </div>`).join('') + `<div class="threshold"><span>40 TOPS</span></div>`;

  function placeThreshold() {
    const name = cubes.querySelector('.cube-name');
    const area = cubes.clientHeight - name.offsetHeight - 8 - 26;
    cubes.querySelector('.threshold').style.bottom = (name.offsetHeight + 8 + area * (40 / chartMax)) + 'px';
    cubes.querySelectorAll('.cube-col').forEach(c => { c.dataset.px = area * c.dataset.h / 100; });
  }
  function growCubes(animate) {
    cubes.querySelectorAll('.cube').forEach((cube, i) => {
      const col = cube.querySelector('.cube-col');
      const val = cube.querySelector('.cube-val');
      col.style.transitionDelay = animate ? `${i * 110}ms` : '0ms';
      col.style.height = col.dataset.px + 'px';
      if (!animate) { val.textContent = val.dataset.v; return; }
      const v = +val.dataset.v, t0 = performance.now() + i * 110;
      const tick = now => {
        const p = clamp((now - t0) / 1000);
        val.textContent = Math.round(easeOut(p) * v);
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
  }
  placeThreshold();
  if (reduceMotion) { cubes.dataset.grown = '1'; growCubes(false); }
  else new IntersectionObserver(([e], o) => {
    if (e.isIntersecting) { cubes.dataset.grown = '1'; growCubes(true); o.disconnect(); }
  }, { threshold: 0.35 }).observe(cubes);

  /* ---------- PINNED LIME STAGE: square → full card (words light up) → square ---------- */
  const pin = document.getElementById('pin');
  const morph = document.getElementById('morph');
  const bandBtn = document.getElementById('band-btn');
  const bandH2 = document.getElementById('band-words');
  const bandK = morph.querySelector('.band-k');
  (function splitWords(node) {
    [...node.childNodes].forEach(n => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach(part => {
          if (!part) return;
          if (/^\s+$/.test(part)) frag.appendChild(document.createTextNode(part));
          else { const s = document.createElement('span'); s.className = 'w'; s.textContent = part; frag.appendChild(s); }
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1) splitWords(n);
    });
  })(bandH2);
  const words = [...bandH2.querySelectorAll('.w')];
  let lastPinQ = -1;

  function updatePin() {
    const total = pin.offsetHeight - window.innerHeight;
    const q = reduceMotion ? 0.5 : clamp(-pin.getBoundingClientRect().top / Math.max(1, total));
    if (Math.abs(q - lastPinQ) < 0.0005) return;
    lastPinQ = q;
    const grow = easeInOut(clamp(q / 0.3));
    const shrink = easeInOut(clamp((q - 0.76) / 0.24));
    const open = grow * (1 - shrink);
    const MW = morph.offsetWidth, MH = morph.offsetHeight;
    const bx = bandBtn.offsetLeft + bandBtn.offsetWidth / 2;
    const by = bandBtn.offsetTop + bandBtn.offsetHeight / 2;
    const sq = 76, k = 1 - open;
    morph.style.clipPath =
      `inset(${(by - sq / 2) * k}px ${(MW - bx - sq / 2) * k}px ${(MH - by - sq / 2) * k}px ${(bx - sq / 2) * k}px round ${lerp(20, 24, open)}px)`;
    const lit = Math.round(clamp((q - 0.22) / 0.42) * words.length);
    words.forEach((w, i) => w.classList.toggle('on', reduceMotion || i < lit));
    bandH2.style.opacity = clamp(open * 1.6 - 0.4);
    bandK.style.opacity = clamp(open * 1.6 - 0.6);
  }

  /* ---------- SCROLL-LINKED REVEALS: rise + unblur as they enter ---------- */
  const srEls = [];
  const groups = [
    ['.strip', 0], ['.section-head > *', 70], ['.maker', 70], ['.table-wrap', 0], ['#compare > .fine', 0],
    ['.split-copy > *', 60], ['.chart-panel', 0], ['.bento .b', 60], ['.tier', 80],
    ['.chooser > *', 90], ['.foot', 0],
  ];
  if (!reduceMotion) {
    groups.forEach(([sel, step]) => document.querySelectorAll(sel).forEach(el => {
      const idx = [...el.parentElement.children].indexOf(el);
      el.dataset.sr = '';
      srEls.push({ el, delay: step * (idx % 4), ty: 0, last: -1 });
    }));
    // hero entrance on load
    [...document.querySelectorAll('.hero-copy > *'), document.querySelector('.die-panel')].forEach((el, i) => {
      el.classList.add('hero-in');
      el.style.animationDelay = `${250 + i * 110}ms`;
    });
  }
  function updateSR() {
    const vh = window.innerHeight;
    for (const o of srEls) {
      const top = o.el.getBoundingClientRect().top - o.ty;
      if (top > vh + 80 && o.last === 0) continue;
      const p = easeOut(clamp((vh - top - o.delay) / (vh * 0.32)));
      if (Math.abs(p - o.last) < 0.003) continue;
      o.last = p;
      o.ty = (1 - p) * 56;
      if (p >= 1) {
        o.el.style.opacity = ''; o.el.style.transform = ''; o.el.style.filter = ''; o.ty = 0;
      } else {
        o.el.style.opacity = p.toFixed(3);
        o.el.style.transform = `translate3d(0,${o.ty.toFixed(1)}px,0)`;
        o.el.style.filter = `blur(${((1 - p) * 9).toFixed(1)}px)`;
      }
    }
  }

  /* ---------- CHOOSER ---------- */
  function recommend(task, os, pri) {
    const mac = os === 'mac', win = os === 'win';
    const pick = (name, alt, why) => ({ name, alt, why });
    switch (task) {
      case 'everyday':
        if (mac) return pick('Apple M4', 'or M5', 'More speed than you\'ll need, with a fanless MacBook Air option and battery life that lasts the day.');
        if (pri === 'battery') return win
          ? pick('Core Ultra 7 258V', 'or Snapdragon X Elite', 'Lunar Lake and Snapdragon both last all day on Windows. Pick Intel if you need every legacy app to run natively.')
          : pick('Apple M4', 'or Core Ultra 7 258V', 'The M4 MacBook Air is hard to beat for battery. On Windows, Lunar Lake comes closest.');
        return pick('Ryzen AI 9 HX 370', 'or Core Ultra X9 388H', 'Extra cores and a strong iGPU, so it stays quick with many tabs and apps open.');
      case 'creative':
        if (mac || (!win && pri === 'battery')) return pri === 'power'
          ? pick('Apple M4 Max', 'up to 40‑core GPU', 'Large unified memory and ProRes media engines. It holds full speed on battery too.')
          : pick('Apple M4 Pro', 'MacBook Pro 14', 'Pro media engines and plenty of GPU for photo and 4K video, at a sensible price.');
        return pri === 'power'
          ? pick('Ryzen AI 9 HX 370', '+ RTX graphics', 'Twelve cores for exports, paired with a discrete NVIDIA GPU for CUDA-accelerated effects.')
          : pick('Core Ultra X9 388H', 'or Snapdragon X2 Elite', 'Panther Lake\'s Arc B390 handles editing without a discrete GPU draining the battery.');
      case 'code':
        if (mac) return pick('Apple M4 Pro', '24 GB+ RAM', 'Fast builds, Unix tooling and long battery life. Docker runs ARM images natively.');
        return pri === 'power'
          ? pick('Ryzen AI 9 HX 370', 'or Core Ultra 9 285H', 'Lots of threads for parallel builds and containers, with full x86 compatibility.')
          : pick('Core Ultra X9 388H', 'or Apple M4 Pro', 'Good multicore speed, long battery life, and no ARM surprises in your toolchain.');
      case 'games':
        if (mac) return pick('Apple M4 Pro', 'check your games first', 'Capable GPU, but the Mac game library is limited. Make sure your games run on macOS before you buy.');
        return pri === 'power'
          ? pick('Core Ultra 9 285H', '+ RTX 50‑series', 'For serious gaming, the discrete GPU matters most. Pair a fast x86 CPU with an RTX card.')
          : pick('Core Ultra X9 388H', 'or Ryzen AI 9 HX 370', 'Integrated graphics that play many games at 1080p, with no dGPU draining the battery.');
      case 'ai':
        if (mac) return pick('Apple M4 Max', '64–128 GB memory', 'Unified memory lets the GPU load large local models a gaming laptop\'s VRAM can\'t fit.');
        if (win) return pick('Ryzen AI Max+ 395', 'up to 128 GB', 'Strix Halo gives its 40‑CU GPU a huge shared memory pool, so 70B-class models fit on a laptop.');
        return pri === 'power'
          ? pick('Ryzen AI Max+ 395', 'or Apple M4 Max', 'Both pair a big GPU with up to 128 GB of unified memory, which large local models need most.')
          : pick('Apple M4 Max', 'or Ryzen AI Max+ 395', 'Large models with good efficiency, and it stays fast unplugged.');
    }
  }
  const quiz = document.getElementById('quiz');
  const result = document.getElementById('result');
  function update() {
    const f = new FormData(quiz);
    const r = recommend(f.get('task'), f.get('os'), f.get('pri'));
    result.innerHTML = `
      <span class="r-k">recommendation</span>
      <span class="r-name">${esc(r.name)}</span>
      <span class="r-alt">${esc(r.alt)}</span>
      <span class="r-why">${esc(r.why)}</span>`;
    result.classList.remove('flash'); void result.offsetWidth; result.classList.add('flash');
  }
  quiz.addEventListener('change', update);
  update();

  /* ---------- MAIN LOOP ---------- */
  measure();
  window.addEventListener('resize', () => {
    measure(); placeThreshold(); lastPinQ = -1;
    if (cubes.dataset.grown) growCubes(false);
  });
  window.addEventListener('load', measure);

  function frame(now) {
    stepSmooth();
    updateSR();
    updatePin();
    drawRibbons(now);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
