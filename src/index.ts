import { Hono } from 'hono';
import inventory from '../data/inventory.json';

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
      return `
      <article class="inv-card">
        <img src="${escapeHtml(unit.image || '')}" alt="${escapeHtml(unit.title || '')}" />
        <div class="inv-body">
          <div class="inv-top">
            <span class="inv-cat">${escapeHtml(unit.category || 'ATV')}</span>
            <span class="inv-badge ${statusClass}">${statusLabel}</span>
          </div>
          <h3>${escapeHtml(unit.title || '')}</h3>
          <div class="inv-price">${priceText}</div>
          <p class="inv-desc">${escapeHtml(unit.description || '')}</p>
          <div class="inv-specs">
            <span>${escapeHtml(unit.engine || '')}</span>
            <span>${escapeHtml(unit.drivetrain || '')}</span>
          </div>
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
      <h2>Upcoming Dates</h2>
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
