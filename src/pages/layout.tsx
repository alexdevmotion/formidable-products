import type { Child } from 'hono/jsx';
import type { Member } from '../db';

export function Layout(props: { title?: string; member: Member | null; children: Child }) {
  const { title, member, children } = props;
  return (
    <html lang="en">
      <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>{title ? `${title} — Formidable Products` : 'Formidable Products'}</title>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin="" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,500;12..96,700;12..96,800&family=IBM+Plex+Mono:wght@400;600&display=swap"
        />
        <link rel="stylesheet" href="/styles.css" />
      </head>
      <body>
        <header class="topbar">
          <a class="wordmark" href="/">
            Formidable<span>Products</span>
          </a>
          {member ? (
            <nav class="nav">
              <a href="/">Board</a>
              <a href="/members">Members</a>
              <a href="/me">My profile</a>
              {member.is_admin ? <a href="/admin">Admin</a> : null}
              <a class="nav-quiet" href="/signout-with-chatgpt">
                Sign out
              </a>
            </nav>
          ) : (
            <nav class="nav">
              <a class="btn btn-primary" href="/signin-with-chatgpt">
                Sign in with ChatGPT
              </a>
            </nav>
          )}
        </header>
        <main class="main">{children}</main>
        <footer class="footer">Formidable Founders — finish together, launch faster.</footer>
      </body>
    </html>
  );
}

export function Runway(props: { pct: number }) {
  const pct = Math.max(0, Math.min(100, props.pct));
  return (
    <div class="runway" role="img" aria-label={`${pct}% complete`}>
      <div class="runway-track">
        <div class="runway-fill" style={`width:${pct}%`}></div>
        <div class="runway-marker" style={`left:${pct}%`}></div>
      </div>
      <span class="runway-pct">{pct}%</span>
    </div>
  );
}

export function Badges(props: { items: string[]; kind: 'role' | 'comp' | 'stack' }) {
  return (
    <span class="badges">
      {props.items.map((item) => (
        <span class={`badge badge-${props.kind}`}>{item}</span>
      ))}
    </span>
  );
}
