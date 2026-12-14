import { Hono } from 'hono';
import inventory from '../data/inventory.json';
import posts from '../data/posts.json';
import { renderAboutPage } from './pages/about';
import { renderContactPage } from './pages/contact';

type Bindings = Record<string, string | undefined>;

const app = new Hono<{ Bindings: Bindings }>();

const UPCOMING_DATES = [
  { value: '2026-05-02', label: 'May 2 — Spring Open House', time: '10:00 AM - 1:00 PM' },
  { value: '2026-05-16', label: 'May 16 — Weekend Workshop', time: '2:00 PM - 4:30 PM' },
  { value: '2026-06-06', label: 'June 6 — Summer Kickoff', time: '6:00 PM - 8:00 PM' },
];

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

app.get('/', (c) => {
  const dateItemsHtml = UPCOMING_DATES.map(
    (item) => `
      <li class="date-item">
        <strong>${escapeHtml(item.label)}</strong>
        <span>${escapeHtml(item.time)}</span>
      </li>`,
  ).join('');

  const dateOptionsHtml = UPCOMING_DATES.map(
    (item) => `<option value="${escapeHtml(item.value)}">${escapeHtml(item.label)}</option>`,
  ).join('');

  const inventoryCardsHtml = inventory
    .map((unit) => {
      const priceText = `$${Number(unit.price || 0).toLocaleString('en-US')}`;
      const statusLabel =
        unit.status === 'sold' ? 'Sold' : unit.status === 'pending' ? 'Pending' : 'In Stock';
      const statusClass =
        unit.status === 'sold' ? 'sold' : unit.status === 'pending' ? 'pending' : 'in-stock';
      const specsObj = (unit as any).specs && typeof (unit as any).specs === 'object' ? (unit as any).specs : {};
      const quickSpecs = Object.values(specsObj).slice(0, 2);
      return `
      <article class="inv-card">
        <a href="/inventory/${encodeURIComponent(unit.id)}" style="display:block;">
          <img src="${escapeHtml(unit.image || '')}" alt="${escapeHtml(unit.title || '')}" />
        </a>
        <div class="inv-body">
          <div class="inv-top">
            <span class="inv-cat">${escapeHtml(unit.category || 'Item')}</span>
            <span class="inv-badge ${statusClass}">${statusLabel}</span>
          </div>
          <h3><a href="/inventory/${encodeURIComponent(unit.id)}" style="color:inherit;text-decoration:none;">${escapeHtml(unit.title || '')}</a></h3>
          <div class="inv-price">${priceText}</div>
          <p class="inv-desc">${escapeHtml(unit.description || '')}</p>
          <div class="inv-specs">
            ${quickSpecs.map((val) => `<span>${escapeHtml(String(val))}</span>`).join('')}
          </div>
          <a class="inv-cta" href="/inventory/${encodeURIComponent(unit.id)}">View Details &rarr;</a>
        </div>
      </article>`;
    })
    .join('');

  return c.html(`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Northside Workshop — Demo Site</title>
  <style>
    :root { color-scheme: light; font-family: system-ui, -apple-system, sans-serif; }
    * { box-sizing: border-box; }
    body { margin: 0; background: #f8fafc; color: #0f172a; line-height: 1.5; }
    .wrap { max-width: 920px; margin: 0 auto; padding: 2.5rem 1.25rem 4rem; }
    header { margin-bottom: 2rem; }
    header h1 { margin: 0 0 0.4rem; font-size: 2rem; letter-spacing: -0.02em; }
    header p { margin: 0; color: #475569; }
    .card { background: #fff; border: 1px solid #e2e8f0; border-radius: 12px; padding: 1.5rem; margin-bottom: 1.5rem; }
    .card h2 { margin: 0 0 0.35rem; font-size: 1.2rem; }
    .card p.sub { margin: 0 0 1rem; color: #64748b; font-size: 0.9rem; }
    .dates { list-style: none; padding: 0; margin: 0; display: grid; gap: 0.6rem; }
    .date-item { display: flex; justify-content: space-between; align-items: center; gap: 1rem; padding: 0.75rem 1rem; border-radius: 8px; background: #f1f5f9; }
    .date-item span { color: #475569; font-size: 0.9rem; }
    .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 1.5rem; }
    form { display: grid; gap: 0.85rem; }
    label { display: grid; gap: 0.3rem; font-size: 0.875rem; font-weight: 500; color: #334155; }
    input, select, textarea { width: 100%; padding: 0.55rem 0.75rem; border: 1px solid #cbd5e1; border-radius: 8px; font: inherit; background: #fff; }
    button { padding: 0.65rem 1rem; border: none; border-radius: 8px; background: #0f172a; color: #fff; font: inherit; font-weight: 600; cursor: pointer; }
    button:hover { background: #1e293b; }
    .status { font-size: 0.875rem; min-height: 1.25rem; color: #15803d; }
    .status.error { color: #b91c1c; }
    .inv-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 1.15rem; }
    .inv-card { border: 1px solid #e2e8f0; border-radius: 10px; overflow: hidden; background: #fff; display: flex; flex-direction: column; }
    .inv-card img { width: 100%; height: 165px; object-fit: cover; background: #e2e8f0; }
    .inv-body { padding: 1rem; display: grid; gap: 0.45rem; }
    .inv-top { display: flex; justify-content: space-between; align-items: center; font-size: 0.75rem; }
    .inv-cat { color: #64748b; font-weight: 600; text-transform: uppercase; letter-spacing: 0.04em; }
    .inv-badge { padding: 0.15rem 0.5rem; border-radius: 999px; font-weight: 600; }
    .inv-badge.in-stock { background: #dcfce7; color: #166534; }
    .inv-badge.pending { background: #fef3c7; color: #92400e; }
    .inv-badge.sold { background: #f1f5f9; color: #475569; }
    .inv-body h3 { margin: 0; font-size: 1rem; }
    .inv-price { font-size: 1.15rem; font-weight: 700; color: #0f172a; }
    .inv-desc { margin: 0; font-size: 0.84rem; color: #475569; }
    .inv-specs { display: flex; flex-wrap: wrap; gap: 0.4rem; margin-top: 0.25rem; }
    .inv-specs span { font-size: 0.75rem; padding: 0.2rem 0.5rem; background: #f1f5f9; border-radius: 6px; color: #334155; }
    .inv-cta { display: inline-block; margin-top: 0.5rem; font-size: 0.85rem; font-weight: 600; color: #0f172a; text-decoration: none; }
    .inv-cta:hover { text-decoration: underline; }
  </style>
</head>
<body>
  <div class="wrap">
    <header>
      <h1>Northside Workshop</h1>
      <p>Simple single-page site with upcoming dates and two forms for testing Motorfeen.</p>
    </header>

    <section class="card">
      <h2>Featured ATVs For Sale</h2>
      <p class="sub">Current powersports inventory ready for trail or ranch work.</p>
      <div class="inv-grid">${inventoryCardsHtml}</div>
    </section>

    <section class="card">
      <h2>Dates for Events</h2>
      <p class="sub">Pick a date below to RSVP or reach out with questions.</p>
      <ul class="dates">${dateItemsHtml}</ul>
    </section>

    <div class="grid">
      <section class="card">
        <h2>Event RSVP</h2>
        <p class="sub">Reserve your spot for an upcoming session.</p>
        <form id="rsvp-form" action="/api/rsvp" method="POST">
          <label>Name <input type="text" name="name" required placeholder="Alex Rivera" /></label>
          <label>Email <input type="email" name="email" required placeholder="alex@example.com" /></label>
          <label>Session Date
            <select name="event_date" required>${dateOptionsHtml}</select>
          </label>
          <label>Guests <input type="number" name="guests" min="1" max="10" value="1" /></label>
          <button type="submit">Reserve Spot</button>
          <div class="status" id="rsvp-status"></div>
        </form>
      </section>

      <section class="card">
        <h2>Contact Us TODAY!</h2>
        <p class="sub">Have a question? Send us a quick note.</p>
        <form id="contact-form" action="/api/contact" method="POST">
          <label>Name <input type="text" name="name" required placeholder="Jordan Lee" /></label>
          <label>Email <input type="email" name="email" required placeholder="jordan@example.com" /></label>
          <label>Phone <input type="tel" name="phone" placeholder="512-555-0142" /></label>
          <label>Message <textarea name="message" rows="3" required placeholder="How can we help?"></textarea></label>
          <button type="submit">Send Message</button>
          <div class="status" id="contact-status"></div>
        </form>
      </section>
    </div>
  </div>

  <script>
    function wireForm(formId, statusId) {
      const form = document.getElementById(formId);
      const status = document.getElementById(statusId);
      if (!form || !status) return;
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        status.className = 'status';
        status.textContent = 'Sending...';
        const data = Object.fromEntries(new FormData(form).entries());
        try {
          const res = await fetch(form.action, {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify(data),
          });
          const body = await res.json();
          if (!res.ok) throw new Error(body.error || 'Submission failed');
          status.textContent = body.message || 'Thanks! We got your submission.';
          form.reset();
        } catch (err) {
          status.className = 'status error';
          status.textContent = err.message || 'Something went wrong.';
        }
      });
    }
    wireForm('rsvp-form', 'rsvp-status');
    wireForm('contact-form', 'contact-status');
  </script>
</body>
</html>`);
});

app.get('/inventory/:id', (c) => {
  const id = c.req.param('id');
  const unit = inventory.find((u) => u.id === id);
  if (!unit) {
    return c.html('<h1>Item not found</h1><p><a href="/">Back to inventory</a></p>', 404);
  }
  const priceText = `$${Number(unit.price || 0).toLocaleString('en-US')}`;
  const statusLabel =
    unit.status === 'sold' ? 'Sold' : unit.status === 'pending' ? 'Pending' : 'In Stock';
  const specsObj = (unit as any).specs && typeof (unit as any).specs === 'object' ? (unit as any).specs : {};
  const specsRows = Object.entries(specsObj)
    .map(
      ([k, v]) => `<tr><th>${escapeHtml(k.replace(/[_-]+/g, ' ').replace(/\b\w/g, (ch) => ch.toUpperCase()))}</th><td>${escapeHtml(String(v))}</td></tr>`,
    )
    .join('');
  const featuresList = Array.isArray((unit as any).features)
    ? (unit as any).features.map((f: string) => `<li>${escapeHtml(f)}</li>`).join('')
    : '';
  const galleryImgs = Array.isArray((unit as any).gallery) && (unit as any).gallery.length > 0
    ? (unit as any).gallery
    : unit.image
      ? [unit.image]
      : [];

  return c.html(`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${escapeHtml(unit.title)} — Northside Workshop</title>
  <style>
    :root { color-scheme: light; font-family: system-ui, -apple-system, sans-serif; }
    * { box-sizing: border-box; }
    body { margin: 0; background: #f8fafc; color: #0f172a; line-height: 1.5; }
    .wrap { max-width: 920px; margin: 0 auto; padding: 2rem 1.25rem 4rem; }
    .back { display: inline-block; margin-bottom: 1.25rem; color: #475569; text-decoration: none; font-size: 0.9rem; }
    .back:hover { color: #0f172a; }
    .hero { display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 1.5rem; margin-bottom: 1.5rem; }
    .hero img.main { width: 100%; height: 280px; object-fit: cover; border-radius: 12px; border: 1px solid #e2e8f0; }
    .thumbs { display: flex; gap: 0.5rem; margin-top: 0.6rem; flex-wrap: wrap; }
    .thumbs img { width: 72px; height: 52px; object-fit: cover; border-radius: 6px; border: 1px solid #cbd5e1; }
    .card { background: #fff; border: 1px solid #e2e8f0; border-radius: 12px; padding: 1.5rem; margin-bottom: 1.5rem; }
    .price { font-size: 1.65rem; font-weight: 700; margin: 0.5rem 0; }
    .pill { display: inline-block; padding: 0.2rem 0.6rem; border-radius: 999px; font-size: 0.78rem; font-weight: 600; background: #dcfce7; color: #166534; }
    table { width: 100%; border-collapse: collapse; font-size: 0.9rem; }
    th, td { text-align: left; padding: 0.6rem 0.5rem; border-bottom: 1px solid #e2e8f0; }
    th { color: #64748b; font-weight: 500; width: 42%; }
    ul { margin: 0.5rem 0 0; padding-left: 1.2rem; display: grid; gap: 0.35rem; }
  </style>
</head>
<body>
  <div class="wrap">
    <a class="back" href="/">&larr; Back to all inventory</a>
    <div class="hero">
      <div>
        ${galleryImgs[0] ? `<img class="main" src="${escapeHtml(galleryImgs[0])}" alt="${escapeHtml(unit.title)}" />` : ''}
        ${galleryImgs.length > 1 ? `<div class="thumbs">${galleryImgs.map((src: string) => `<img src="${escapeHtml(src)}" alt="" />`).join('')}</div>` : ''}
      </div>
      <div class="card" style="margin:0;">
        <span class="pill">${escapeHtml(statusLabel)}</span>
        <h1 style="margin:0.5rem 0 0;font-size:1.6rem;">${escapeHtml(unit.title)}</h1>
        <div class="price">${priceText}</div>
        <p style="color:#475569;margin:0.5rem 0 1rem;">${escapeHtml(unit.description || '')}</p>
        ${unit.sku ? `<div style="font-size:0.82rem;color:#64748b;">SKU: <code>${escapeHtml(unit.sku)}</code></div>` : ''}
      </div>
    </div>

    ${specsRows ? `<section class="card"><h2 style="margin:0 0 0.75rem;font-size:1.15rem;">Specifications</h2><table><tbody>${specsRows}</tbody></table></section>` : ''}
    ${featuresList ? `<section class="card"><h2 style="margin:0 0 0.5rem;font-size:1.15rem;">Highlights &amp; Features</h2><ul>${featuresList}</ul></section>` : ''}
  </div>
</body>
</html>`);
});

app.get('/about', (c) => c.html(renderAboutPage()));
app.get('/contact', (c) => c.html(renderContactPage()));

app.get('/blog', (c) => {
  const published = (posts as any[]).filter((p) => String(p.status ?? 'published').toLowerCase() !== 'draft');
  const cardsHtml = published
    .map(
      (post) => `
      <article class="card" style="display:grid;gap:0.75rem;">
        ${post.coverImage ? `<a href="/blog/${encodeURIComponent(post.slug)}"><img src="${escapeHtml(post.coverImage)}" alt="${escapeHtml(post.title)}" style="width:100%;height:220px;object-fit:cover;border-radius:8px;" /></a>` : ''}
        <div style="font-size:0.82rem;color:#64748b;">${escapeHtml(post.publishedAt || '')}${post.author ? ` · ${escapeHtml(post.author)}` : ''}</div>
        <h2 style="margin:0;"><a href="/blog/${encodeURIComponent(post.slug)}" style="color:inherit;text-decoration:none;">${escapeHtml(post.title)}</a></h2>
        <p style="margin:0;color:#475569;">${escapeHtml(post.excerpt || '')}</p>
        <a href="/blog/${encodeURIComponent(post.slug)}" style="font-weight:600;color:#0f172a;text-decoration:none;">Read Article &rarr;</a>
      </article>`,
    )
    .join('');

  return c.html(`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Blog — Northside Workshop</title>
  <style>
    :root { color-scheme: light; font-family: system-ui, -apple-system, sans-serif; }
    body { margin: 0; background: #f8fafc; color: #0f172a; line-height: 1.6; }
    .wrap { max-width: 820px; margin: 0 auto; padding: 2.5rem 1.25rem 4rem; }
    nav { display: flex; gap: 1rem; margin-bottom: 1.75rem; font-size: 0.9rem; }
    nav a { color: #334155; text-decoration: none; font-weight: 500; }
    .card { background: #fff; border: 1px solid #e2e8f0; border-radius: 12px; padding: 1.5rem; margin-bottom: 1.25rem; }
  </style>
</head>
<body>
  <div class="wrap">
    <nav>
      <a href="/">Home</a>
      <a href="/about">About</a>
      <a href="/blog">Blog</a>
      <a href="/contact">Contact</a>
    </nav>
    <h1 style="margin:0 0 1.25rem;">Blog &amp; Trail Guides</h1>
    ${cardsHtml || '<p>No articles published yet.</p>'}
  </div>
</body>
</html>`);
});

app.get('/blog/:slug', (c) => {
  const slug = c.req.param('slug');
  const post = (posts as any[]).find((p) => p.slug === slug || p.id === slug);
  if (!post) return c.html('<h1>Article not found</h1><p><a href="/blog">Back to Blog</a></p>', 404);

  const paragraphs = String(post.body || '')
    .split(/\n{2,}/)
    .map((block) => {
      const trimmed = block.trim();
      if (!trimmed) return '';
      if (trimmed.startsWith('## ')) return `<h2>${escapeHtml(trimmed.slice(3))}</h2>`;
      const imgMatch = trimmed.match(/^!\[([^\]]*)\]\(([^)]+)\)$/);
      if (imgMatch) {
        return `<figure style="margin:1.25rem 0;"><img src="${escapeHtml(imgMatch[2])}" alt="${escapeHtml(imgMatch[1])}" style="width:100%;border-radius:10px;" /></figure>`;
      }
      return `<p>${escapeHtml(trimmed)}</p>`;
    })
    .join('');

  return c.html(`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${escapeHtml(post.title)} — Northside Workshop</title>
  <style>
    :root { color-scheme: light; font-family: system-ui, -apple-system, sans-serif; }
    body { margin: 0; background: #f8fafc; color: #0f172a; line-height: 1.7; }
    .wrap { max-width: 760px; margin: 0 auto; padding: 2.5rem 1.25rem 4rem; }
    .card { background: #fff; border: 1px solid #e2e8f0; border-radius: 12px; padding: 2rem; }
    h1 { margin: 0.4rem 0 0.75rem; font-size: 1.9rem; line-height: 1.25; }
    h2 { margin: 1.5rem 0 0.5rem; font-size: 1.2rem; }
    p { margin: 0 0 1rem; color: #334155; }
  </style>
</head>
<body>
  <div class="wrap">
    <p style="margin-bottom:1.25rem;"><a href="/blog" style="color:#475569;text-decoration:none;">&larr; Back to Blog</a></p>
    <article class="card">
      <div style="font-size:0.85rem;color:#64748b;">${escapeHtml(post.publishedAt || '')}${post.author ? ` · ${escapeHtml(post.author)}` : ''}</div>
      <h1>${escapeHtml(post.title)}</h1>
      ${post.coverImage ? `<img src="${escapeHtml(post.coverImage)}" alt="${escapeHtml(post.title)}" style="width:100%;height:300px;object-fit:cover;border-radius:10px;margin-bottom:1.5rem;" />` : ''}
      ${paragraphs}
    </article>
  </div>
</body>
</html>`);
});

app.post('/api/rsvp', async (c) => {
  const body = await c.req.json().catch(() => null);
  if (!body?.name || !body?.email) {
    return c.json({ error: 'Name and email are required.' }, 400);
  }
  const { name, email, event_date, guests } = body;
  console.log('New RSVP:', { name, email, event_date, guests });
  return c.json({ ok: true, message: 'Spot reserved! See you there.' }, 201);
});

app.post('/api/contact', async (c) => {
  const body = await c.req.json().catch(() => null);
  if (!body?.name || !body?.email || !body?.message) {
    return c.json({ error: 'Name, email, and message are required.' }, 400);
  }
  const { name, email, phone, message } = body;
  console.log('New Contact:', { name, email, phone, message });
  return c.json({ ok: true, message: 'Thanks for reaching out! We will reply soon.' }, 201);
});

export default app;
