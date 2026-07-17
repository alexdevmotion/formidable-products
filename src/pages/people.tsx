import { Badges, Runway } from './layout';
import { csv, type Member } from '../db';

export function ProfileForm(props: { member: Member }) {
  const m = props.member;
  return (
    <form class="stack-form form-page" method="post" action="/me">
      <h1>My profile</h1>
      <p class="lede">This is what members see on your profile.</p>
      <label>
        Name
        <input name="name" required value={m.name} />
      </label>
      <label>
        Headline
        <input name="headline" value={m.headline} placeholder="e.g. Full-stack dev, ex-fintech" />
      </label>
      <label>
        Skills (comma-separated)
        <input name="skills" value={m.skills} placeholder="react, growth, sales, design" />
      </label>
      <label>
        Contact link
        <input name="contact_url" value={m.contact_url} placeholder="WhatsApp / LinkedIn / mailto: link" />
      </label>
      <button class="btn btn-primary" type="submit">
        Save changes
      </button>
    </form>
  );
}

export function MembersPage(props: { members: Member[] }) {
  return (
    <section>
      <h1>Members</h1>
      <ul class="member-list">
        {props.members.map((m) => (
          <li class="member-row">
            <div>
              <strong>{m.name || m.email}</strong>
              {m.headline ? <p>{m.headline}</p> : null}
              {csv(m.skills).length > 0 ? <Badges items={csv(m.skills)} kind="stack" /> : null}
            </div>
            {m.contact_url ? (
              <a class="btn" href={m.contact_url} rel="noopener noreferrer" target="_blank">
                Contact
              </a>
            ) : null}
          </li>
        ))}
      </ul>
    </section>
  );
}

export function AdminPage(props: { pending: Member[]; approved: Member[] }) {
  return (
    <section>
      <h1>Admin</h1>
      <h2>Waiting for approval ({props.pending.length})</h2>
      {props.pending.length === 0 ? <p class="lede">No one is waiting.</p> : null}
      <ul class="member-list">
        {props.pending.map((m) => (
          <li class="member-row">
            <div>
              <strong>{m.name || m.email}</strong> <span class="card-owner">{m.email}</span>
              {m.headline ? <p>{m.headline}</p> : null}
            </div>
            <form method="post" action="/admin">
              <input type="hidden" name="email" value={m.email} />
              <button class="btn btn-primary" name="action" value="approve" type="submit">
                Approve
              </button>
              <button class="btn" name="action" value="reject" type="submit">
                Remove
              </button>
            </form>
          </li>
        ))}
      </ul>
      <h2>Members ({props.approved.length})</h2>
      <ul class="member-list">
        {props.approved.map((m) => (
          <li class="member-row">
            <div>
              <strong>{m.name || m.email}</strong> <span class="card-owner">{m.email}</span>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function Landing(props: { projectCount: number }) {
  return (
    <section class="hero landing">
      <div class="landing-copy">
        <h1>
          Your project is <em>85% done</em>.<br />
          Find who you need to reach <em class="hero-progress">100%</em>.
        </h1>
        <p class="lede">
          Share a product that is close to launch. Find people in the group who can help get it launched. Paid work,
          revenue share, or equity.
        </p>
        <div class="landing-runway">
          <Runway fromPct={85} pct={100} />
        </div>
        <div class="landing-cta">
          <a class="btn btn-primary btn-big" href="/sign-in">
            Post your project
          </a>
          <a class="btn btn-big" href="/board">
            {props.projectCount > 0 ? `Browse ${props.projectCount} project${props.projectCount === 1 ? '' : 's'}` : 'Browse the board'}
          </a>
        </div>
      </div>
      <figure class="landing-visual">
        <img alt="A lit runway leading toward a green launch beacon." decoding="async" fetchpriority="high" height="630" src="/formidable-products-og.png" width="1200" />
        <figcaption><span>Project runway</span><strong>The last 15%</strong></figcaption>
      </figure>
    </section>
  );
}

export function Pending(props: { member: Member }) {
  return (
    <section class="hero">
      <h1>Waiting for approval.</h1>
      <p class="lede">
        An admin needs to approve your request. You'll get access once {props.member.name || 'you'} are confirmed as a
        Formidable Founders member.
      </p>
    </section>
  );
}
