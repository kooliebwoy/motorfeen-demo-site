import { Hono } from 'hono';
import { getMotorfeenContent, forwardLeadToMotorfeen, type MotorfeenEnv } from "./motorfeen";

type Bindings = Record<string, string | undefined>;

const app = new Hono<{ Bindings: Bindings }>();


/* __motorfeen_content_middleware__ */
app.use("*", async (c, next) => {
  if (c.req.path === "/" || c.req.path.startsWith("/signup") || c.req.path === "/api/signup") {
    const mfContent = await getMotorfeenContent(c.env);
    if (Array.isArray((mfContent as any)["upcoming_dates"])) UPCOMING_DATES = (mfContent as any)["upcoming_dates"];
    if (Array.isArray((mfContent as any)["page_copy"])) __inline_html__ = (mfContent as any)["page_copy"];
  }
  await next();
});
let UPCOMING_DATES = [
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
  </style>
</head>
<body>
  <div class="wrap">
    <header>
      <h1>Northside Workshop</h1>
      <p>Simple single-page site with upcoming dates and two forms for testing Motorfeen.</p>
    </header>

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
        <h2>Contact Us</h2>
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
