// Customer reviews (edit reviews.js to add them)
(function renderReviews() {
  const grid = document.getElementById('review-grid');
  if (!grid) return;
  const esc = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const list = (window.REVIEWS || []).slice(0, 6);
  if (!list.length) {
    // Empty slots shown until real reviews are added.
    grid.innerHTML = [1, 2, 3].map(() => `
      <article class="review review-empty" aria-hidden="true">
        <div class="photo"><span>Customer photo</span></div>
        <div class="review-body">
          <div class="stars"><span class="off">★★★★★</span></div>
          <div class="bar" style="width:92%"></div>
          <div class="bar" style="width:76%"></div>
          <div class="bar" style="width:40%"></div>
          <strong>Customer review goes here</strong>
        </div>
      </article>`).join('');
    return;
  }
  grid.innerHTML = list.map((r) => {
    const n = Math.max(0, Math.min(5, Math.round(r.stars || 5)));
    const photo = r.photo
      ? `<figure class="photo" data-label="Customer photo"><img src="${esc(r.photo)}" alt="${esc(r.name)}'s BikeEmblem" loading="lazy"></figure>`
      : '';
    return `
      <article class="review">
        ${photo}
        <div class="review-body">
          <div class="stars" aria-label="${n} out of 5 stars">${'★'.repeat(n)}<span class="off">${'★'.repeat(5 - n)}</span></div>
          <blockquote>${esc(r.text)}</blockquote>
          <cite>${esc(r.name)}${r.where ? `<span>${esc(r.where)}</span>` : ''}</cite>
        </div>
      </article>`;
  }).join('');
})();

// Show a labeled placeholder wherever a photo hasn't been added yet.
document.querySelectorAll('.photo img').forEach((img) => {
  const mark = () => img.closest('.photo').classList.add('missing');
  if (img.complete && img.naturalWidth === 0) mark();
  img.addEventListener('error', mark);
});

// Mobile nav toggle
const toggle = document.querySelector('.nav-toggle');
const nav = document.getElementById('nav');
toggle.addEventListener('click', () => {
  const open = nav.classList.toggle('open');
  toggle.setAttribute('aria-expanded', String(open));
});
nav.querySelectorAll('a').forEach((a) =>
  a.addEventListener('click', () => {
    nav.classList.remove('open');
    toggle.setAttribute('aria-expanded', 'false');
  })
);

// Custom order form → pre-filled email
document.getElementById('custom-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const f = new FormData(e.target);
  const subject = `Custom order request from ${f.get('name')}`;
  const body = [
    `Name: ${f.get('name')}`,
    `Email: ${f.get('email')}`,
    `Size: ${f.get('size')}`,
    `Color: ${f.get('color') || '-'}`,
    `Quantity: ${f.get('qty')}`,
    '',
    f.get('details') || '',
  ].join('\n');
  window.location.href =
    `mailto:BikeEmblem@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
});

// Light / dark toggle (dark by default; choice is remembered on this device)
(function themeToggle() {
  const btn = document.getElementById('theme-toggle');
  const root = document.documentElement;
  const meta = document.querySelector('meta[name="theme-color"]');
  const sync = () => {
    const light = root.dataset.theme === 'light';
    btn.setAttribute('aria-label', light ? 'Switch to dark mode' : 'Switch to light mode');
    if (meta) meta.content = light ? '#f6f4ef' : '#0f1113';
  };
  btn.addEventListener('click', () => {
    if (root.dataset.theme === 'light') delete root.dataset.theme;
    else root.dataset.theme = 'light';
    try { localStorage.setItem('theme', root.dataset.theme || 'dark'); } catch (e) {}
    sync();
  });
  sync();
})();
