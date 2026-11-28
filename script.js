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
