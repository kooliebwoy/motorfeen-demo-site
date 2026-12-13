export function renderAboutPage(): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>About — Northside Workshop</title>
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
    p { margin: 0 0 0.85rem; color: #475569; }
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
      <h1>About Northside Powersports &amp; Workshop</h1>
      <p>Family-owned since 2014, we build, service, and stock trail-ready ATVs and side-by-sides for riders across Central Texas.</p>
    </div>
    <div class="card">
      <h2>Our Promise</h2>
      <p>Every machine on our floor passes a 40-point inspection before it ever hits the showroom. No hidden dealer fees and honest service turnaround times.</p>
    </div>
  </div>
</body>
</html>`;
}
