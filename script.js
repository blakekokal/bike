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

// Store listing: photo gallery + color picker.
(function shop() {
  const main = document.getElementById('main');
  if (!main) return;
  const thumbs = document.querySelectorAll('.thumbs button');
  const colorThumb = document.getElementById('thumb-color');
  const select = (btn) => {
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

  const swatches = document.querySelectorAll('#sw button');
  const name = document.getElementById('cname');
  swatches.forEach((b) => b.addEventListener('click', () => {
    swatches.forEach((x) => x.classList.toggle('on', x === b));
    name.textContent = b.dataset.n;
    // Show that color's emblem as the main photo.
    colorThumb.dataset.src = b.dataset.img;
    colorThumb.querySelector('img').src = b.dataset.img;
    select(colorThumb);
  }));
})();
