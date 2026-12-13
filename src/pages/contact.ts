export function renderContactPage(): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Contact — Northside Workshop</title>
  <style>
    :root { color-scheme: light; font-family: system-ui, -apple-system, sans-serif; }
    body { margin: 0; background: #f8fafc; color: #0f172a; line-height: 1.6; }
    .wrap { max-width: 820px; margin: 0 auto; padding: 2.5rem 1.25rem 4rem; }
    nav { display: flex; gap: 1rem; margin-bottom: 1.75rem; font-size: 0.9rem; }
    nav a { color: #334155; text-decoration: none; font-weight: 500; }
    nav a:hover { color: #0f172a; }
    .card { background: #fff; border: 1px solid #e2e8f0; border-radius: 12px; padding: 1.75rem; margin-bottom: 1.25rem; }
    h1 { margin: 0 0 0.5rem; font-size: 2rem; }
    h2 { margin: 0 0 0.5rem; font-size: 1.2rem; }
    p { margin: 0 0 0.75rem; color: #475569; }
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
    <div class="card">
      <h1>Visit Our Showroom</h1>
      <p>Stop by for a test ride, parts pickup, or service drop-off. Walk-ins are always welcome Tuesday through Saturday.</p>
    </div>
    <div class="card">
      <h2>Hours &amp; Location</h2>
      <p>Tuesday – Friday: 9:00 AM to 6:00 PM | Saturday: 9:00 AM to 4:00 PM | Sunday &amp; Monday: Closed.</p>
      <p>1420 Northside Industrial Blvd, Austin, TX 78758 — Call us at (512) 555-0148.</p>
    </div>
  </div>
</body>
</html>`;
}
