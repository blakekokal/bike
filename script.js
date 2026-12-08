// Trail Reports (customer reviews). Add them in reviews.js.
(function renderReviews() {
  const grid = document.getElementById('review-grid');
  if (!grid) return;
  const esc = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const list = (window.REVIEWS || []).slice(0, 6);
  if (!list.length) {
    // Placeholder slots until real Trail Reports are added.
    grid.innerHTML = [1, 2, 3].map(() => `
      <div class="rv empty" aria-hidden="true"><div class="ph">Customer photo</div>
        <div class="b"><div class="s">★★★★★</div><p>Customer review goes here.</p><b>Name · Vehicle</b></div></div>`).join('');
    return;
  }
  grid.innerHTML = list.map((r) => {
    const n = r.stars ? Math.max(1, Math.min(5, Math.round(r.stars))) : 0;
    const stars = n ? `<div class="s" aria-label="${n} out of 5 stars">${'★'.repeat(n)}${'☆'.repeat(5 - n)}</div>` : '';
    const photo = r.photo ? `<div class="ph"><img src="${esc(r.photo)}" alt="${esc(r.name)}'s BikeEmblem" loading="lazy"></div>` : '';
    return `
      <div class="rv">${photo}
        <div class="b">${stars}
          <p>“${esc(r.text)}”</p><b>${esc(r.name)}${r.where ? ' · ' + esc(r.where) : ''}</b>${r.source ? `<span class="src">${esc(r.source)}</span>` : ''}</div></div>`;
  }).join('');
})();

// Store listing: photo gallery, 3D view, color picker and size options.
(function shop() {
  const main = document.getElementById('main');
  if (!main) return;
  const thumbs = document.querySelectorAll('.thumbs button');
  const colorThumb = document.getElementById('thumb-color');
  const v3d = document.getElementById('v3d');
  const tag = document.getElementById('main-tag');
  const btnPhoto = document.getElementById('view-photo');
  const btn3d = document.getElementById('view-3d');
  const state = { color: '#151515', colorName: 'Black', size: 'original', widthMm: 127, heightMm: 114.3, unit: 'in' };
  const IN = 25.4;
  const fmtIn = (mm) => `${(Math.round(mm / IN * 100) / 100).toString()}"`;   // 2 decimals so 1/4" steps show exactly
  const fmtMm = (mm) => `${Math.round(mm)} mm`;
  const fmt = (mm) => (state.unit === 'in' ? fmtIn(mm) : fmtMm(mm));
  const dims = () => state.unit === 'in' ? `${fmtIn(state.widthMm)} × ${fmtIn(state.heightMm)}` : `${Math.round(state.widthMm)} × ${Math.round(state.heightMm)} mm`;
  const emit = (type, detail) => document.dispatchEvent(new CustomEvent(type, { detail }));

  // ----- Photo / 3D -----
  let viewer = null;
  const showPhoto = () => {
    v3d.hidden = true; main.hidden = false; tag.hidden = false;
    btnPhoto.classList.add('on'); btn3d.classList.remove('on');
  };
  const show3d = async () => {
    v3d.hidden = false; main.hidden = true; tag.hidden = true;
    btn3d.classList.add('on'); btnPhoto.classList.remove('on');
    thumbs.forEach((x) => x.classList.remove('on'));
    if (viewer) return;
    const msg = document.getElementById('v3d-msg');
    try {
      const mod = await import('./' + btn3d.dataset.module);
      viewer = await mod.mount(v3d, { stl: 'media/emblem-original.stl', color: state.color, bg: state.bg, widthMm: state.widthMm, heightMm: state.heightMm, unit: state.unit });
      msg.hidden = true;
      updateNote();
    } catch (err) {
      console.error(err);
      msg.textContent = "3D view isn't available on this device. The photos show the real emblem.";
    }
  };
  btnPhoto.addEventListener('click', () => { showPhoto(); select(document.querySelector('.thumbs button.on') || colorThumb); });
  btn3d.addEventListener('click', show3d);
  // AR: see it on your car at real size (phone camera)
  const btnAr = document.getElementById('view-ar');
  if (btnAr) btnAr.addEventListener('click', async () => {
    try {
      const mod = await import('./' + btnAr.dataset.module);
      mod.open({ viewerModule: './' + btn3d.dataset.module, stl: 'media/emblem-original.stl', color: state.color, colorName: state.colorName, widthMm: state.widthMm, heightMm: state.heightMm, label: dims() });
    } catch (err) { console.error(err); }
  });
  const note = document.getElementById('v3d-note');
  const updateNote = () => { note.textContent = `${state.colorName} · ${dims()} · grid squares are 1 ${state.unit === 'in' ? 'in' : 'cm'} · drag to turn`; };

  const select = (btn) => {
    showPhoto();
    thumbs.forEach((x) => x.classList.toggle('on', x === btn));
    main.src = btn.dataset.src;
  };
  thumbs.forEach((b) => b.addEventListener('click', () => select(b)));
  const sizeBtn = document.getElementById('show-size');
  const sizeThumb = document.querySelector('.thumbs button[data-src="images/size-original.jpg"]');
  if (sizeBtn && sizeThumb) sizeBtn.addEventListener('click', () => {
    select(sizeThumb);
    main.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });

  // ----- Color -----
  const swatches = document.querySelectorAll('#sw button');
  const name = document.getElementById('cname');
  swatches.forEach((b) => b.addEventListener('click', () => {
    swatches.forEach((x) => x.classList.toggle('on', x === b));
    const img = b.dataset.img;
    name.textContent = b.dataset.n;
    state.color = getComputedStyle(b).getPropertyValue('--c').trim() || '#151515';
    state.colorName = b.dataset.n;
    colorThumb.dataset.src = img;
    colorThumb.querySelector('img').src = img;
    if (v3d.hidden) select(colorThumb);        // in 3D, recolor the model and stay in 3D
    emit('emblem:color', { hex: state.color });
    updateNote(); updateBuy();
  }));

  // ----- Background color (behind the emblem cutouts and in 3D) -----
  // Drag the square for lighter/darker and more/less color, slide the bar for the hue, or type a hex code.
  const gal = document.querySelector('.gal');
  const sv = document.getElementById('bg-sv');
  const svKnob = document.getElementById('bg-sv-knob');
  const hueIn = document.getElementById('bg-hue');
  const hexIn = document.getElementById('bg-hex');
  const bgName = document.getElementById('bg-name');
  const presets = document.querySelectorAll('#bg-presets button');
  const bg = { h: 80, s: 0, v: 0 };
  const hsvToHex = (h, s, v) => {
    const f = (n) => { const k = (n + h / 60) % 6; return v - v * s * Math.max(0, Math.min(k, 4 - k, 1)); };
    return '#' + [f(5), f(3), f(1)].map((x) => Math.round(x * 255).toString(16).padStart(2, '0')).join('').toUpperCase();
  };
  const hexToHsv = (hex) => {
    const n = parseInt(hex.slice(1), 16), r = (n >> 16) / 255, g = ((n >> 8) & 255) / 255, b = (n & 255) / 255;
    const max = Math.max(r, g, b), d = max - Math.min(r, g, b);
    let h = bg.h;                                          // greys keep the current hue
    if (d) h = 60 * (max === r ? ((g - b) / d + 6) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4);
    return { h, s: max ? d / max : 0, v: max };
  };
  function applyBg(fromHex) {
    const hex = fromHex || hsvToHex(bg.h, bg.s, bg.v);
    state.bg = hex;
    gal.style.setProperty('--stage', hex);
    document.getElementById('bg-opt').style.setProperty('--stage', hex);
    sv.style.setProperty('--h', Math.round(bg.h));
    svKnob.style.left = `${bg.s * 100}%`; svKnob.style.top = `${(1 - bg.v) * 100}%`;
    hueIn.value = Math.round(bg.h);
    if (document.activeElement !== hexIn) hexIn.value = hex;
    hexIn.classList.remove('bad');
    bgName.textContent = hex;
    sv.setAttribute('aria-valuetext', hex);
    presets.forEach((p) => p.classList.toggle('on', p.dataset.hex === hex));
    emit('emblem:bg', { hex });
    try { localStorage.setItem('emblemBg', hex); } catch (e) { /* private mode */ }
  }
  const setHex = (hex) => { Object.assign(bg, hexToHsv(hex)); applyBg(hex); };
  const svFrom = (e) => {
    const r = sv.getBoundingClientRect();
    bg.s = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
    bg.v = 1 - Math.min(1, Math.max(0, (e.clientY - r.top) / r.height));
    applyBg();
  };
  sv.addEventListener('pointerdown', (e) => { sv.setPointerCapture(e.pointerId); svFrom(e); });
  sv.addEventListener('pointermove', (e) => { if (sv.hasPointerCapture(e.pointerId)) svFrom(e); });
  sv.addEventListener('keydown', (e) => {
    const step = e.shiftKey ? 0.1 : 0.02;
    const moves = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, step], ArrowDown: [0, -step] };
    if (!moves[e.key]) return;
    e.preventDefault();
    bg.s = Math.min(1, Math.max(0, bg.s + moves[e.key][0])); bg.v = Math.min(1, Math.max(0, bg.v + moves[e.key][1]));
    applyBg();
  });
  hueIn.addEventListener('input', () => { bg.h = +hueIn.value; applyBg(); });
  hexIn.addEventListener('input', () => {
    let t = hexIn.value.trim().replace(/^#?/, '#');
    if (/^#[0-9a-f]{3}$/i.test(t)) t = '#' + [...t.slice(1)].map((c) => c + c).join('');
    if (/^#[0-9a-f]{6}$/i.test(t)) setHex(t.toUpperCase()); else hexIn.classList.add('bad');
  });
  hexIn.addEventListener('blur', () => { hexIn.value = state.bg; hexIn.classList.remove('bad'); });
  // the picker stays folded away until "Change" is tapped
  const bgToggle = document.getElementById('bg-toggle');
  const bgPanel = document.getElementById('bgpick');
  bgToggle.addEventListener('click', () => {
    const open = bgPanel.hidden;
    bgPanel.hidden = !open;
    bgToggle.setAttribute('aria-expanded', String(open));
    document.getElementById('bg-toggle-label').textContent = open ? 'Done' : 'Change';
  });
  presets.forEach((p) => { p.style.setProperty('--p', p.dataset.hex); p.addEventListener('click', () => setHex(p.dataset.hex)); });
  let savedBg = null;
  try { savedBg = localStorage.getItem('emblemBg'); } catch (e) { /* private mode */ }
  setHex(/^#[0-9A-F]{6}$/.test(savedBg || '') ? savedBg : '#C9CBC6');

  // ----- Rider: Original or Pony Tail -----
  const models = document.querySelectorAll('#models button');
  const mname = document.getElementById('mname');
  const pname = document.getElementById('pname');
  const btnAr3 = document.getElementById('view-ar');
  const TITLES = { original: ['Original', 'The Original Rider'], pony: ['Pony Tail', 'The Pony Tail Rider'] };
  models.forEach((m) => m.addEventListener('click', () => {
    const kind = m.dataset.model;
    models.forEach((x) => x.classList.toggle('on', x === m));
    mname.textContent = TITLES[kind][0]; pname.textContent = TITLES[kind][1];
    swatches.forEach((x) => { x.hidden = x.dataset.model !== kind; });
    // the 3D model and AR are made from the Original's shape only
    btn3d.hidden = kind !== 'original'; if (btnAr3) btnAr3.hidden = kind !== 'original';
    if (kind !== 'original' && !v3d.hidden) showPhoto();
    const first = [...swatches].find((x) => !x.hidden);
    if (first) first.click();
  }));

  // ----- Size -----
  const SIZES = { original: { w: 127, h: 114.3, price: '$15', label: 'Original' }, xl: { w: 304.8, h: 304.8, price: '$25', label: 'XL' } };
  const ASPECT = 4.5 / 5;
  const QUARTER = IN / 4;   // slider steps are 1/4 inch
  const sizeBtns = document.querySelectorAll('#sizes button');
  const sname = document.getElementById('sname');
  const custom = document.getElementById('custom-size');
  const range = document.getElementById('size-range');
  const out = document.getElementById('size-out');
  const boxSize = document.getElementById('box-size');
  const price = document.getElementById('price');
  const buy = document.getElementById('buy-btn');
  const buyLabel = document.getElementById('buy-label');
  const ETSY = buy.getAttribute('href');

  function updateBuy() {
    if (state.size === 'custom') {
      const subject = `Custom size BikeEmblem: ${fmtIn(state.widthMm)} wide, ${state.colorName}`;
      const body = `Hi! I'd like a custom size emblem.\n\nColor: ${state.colorName}\nSize: ${fmtIn(state.widthMm)} wide x ${fmtIn(state.heightMm)} tall (${Math.round(state.widthMm)} x ${Math.round(state.heightMm)} mm)\nQuantity: 1\n\nShip to (city/state):\n`;
      buy.href = `mailto:BikeEmblem@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      buy.removeAttribute('target');
      buyLabel.textContent = 'Request this size';
      price.textContent = 'Quote';
    } else {
      const s = SIZES[state.size];
      buy.href = ETSY; buy.target = '_blank';
      buyLabel.textContent = `Buy on Etsy · ${s.price}`;
      price.textContent = s.price;
    }
  }
  function setSize(kind, quarters) {
    state.size = kind;
    if (kind === 'custom') { state.widthMm = quarters * QUARTER; state.heightMm = state.widthMm * ASPECT; }
    else { state.widthMm = SIZES[kind].w; state.heightMm = SIZES[kind].h; }
    sizeBtns.forEach((x) => x.classList.toggle('on', x.dataset.size === kind));
    custom.hidden = kind !== 'custom';
    showSize();
    emit('emblem:size', { widthMm: state.widthMm, heightMm: state.heightMm });
    updateBuy();
  }
  function showSize() {
    sname.textContent = `${state.size === 'custom' ? 'Custom' : SIZES[state.size].label} · ${dims()}`;
    out.textContent = `${fmt(state.widthMm)} wide`;
    if (boxSize) boxSize.innerHTML = `Size: ${fmtIn(state.widthMm)} wide × ${fmtIn(state.heightMm)} tall <small class="mm">(${Math.round(state.widthMm)} × ${Math.round(state.heightMm)} mm)</small>`;
    updateNote();
  }
  sizeBtns.forEach((b) => b.addEventListener('click', () => setSize(b.dataset.size, +range.value)));
  range.addEventListener('input', () => setSize('custom', +range.value));
  // inches / millimeters
  const unitBtns = document.querySelectorAll('.units button');
  unitBtns.forEach((b) => b.addEventListener('click', () => {
    state.unit = b.dataset.unit;
    unitBtns.forEach((x) => x.classList.toggle('on', x === b));
    showSize();
    emit('emblem:units', { unit: state.unit });
  }));
})();
