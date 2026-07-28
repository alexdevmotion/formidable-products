import { Avatar, Badges, ChipInput, Runway } from './layout';
import { csv, type Member } from '../db';
import { gravatarUrl } from '../avatar';

export function ProfileForm(props: { member: Member }) {
  const m = props.member;
  return (
    <form class="stack-form form-page" method="post" action="/me">
      <h1>My profile</h1>
      <p class="lede">This is what members see on your profile.</p>
      <fieldset class="avatar-picker" data-avatar-fallback={gravatarUrl(m.email, 296)} data-avatar-picker>
        <legend>Photo</legend>
        <div class="avatar-stage">
          <div class="avatar-frame">
            <Avatar member={m} size={148} class="avatar-preview" />
            <canvas class="avatar-canvas" data-avatar-canvas hidden></canvas>
          </div>
          <div class="avatar-controls">
            <p class="form-help">
              Your <a href="https://gravatar.com" rel="noopener noreferrer" target="_blank">Gravatar</a> is used by
              default. Upload a photo to replace it.
            </p>
            <label class="avatar-zoom" data-avatar-zoom-field hidden>
              Zoom
              <input data-avatar-zoom max="300" min="100" step="1" type="range" value="100" />
            </label>
            <div class="avatar-actions">
              <label class="btn avatar-choose">
                Choose photo
                <input accept="image/*" data-avatar-file type="file" />
              </label>
              <button class="btn btn-ghost" data-avatar-reset hidden type="button">
                Use my Gravatar
              </button>
            </div>
            <p aria-live="polite" class="form-help avatar-status" data-avatar-status></p>
          </div>
        </div>
        <input data-avatar-value name="avatar_url" type="hidden" value={m.avatar_url} />
      </fieldset>
      <label>
        Name
        <input name="name" required value={m.name} />
      </label>
      <label>
        Headline
        <input name="headline" value={m.headline} placeholder="e.g. Full-stack dev, ex-fintech" />
      </label>
      <ChipInput label="Skills" name="skills" value={m.skills} placeholder="Add a skill" />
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
            <Avatar member={m} size={44} />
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
        <svg
          aria-hidden="true"
          class="heritage-map"
          preserveAspectRatio="xMidYMid slice"
          viewBox="0 0 720 560"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <pattern height="40" id="archive-grid" patternUnits="userSpaceOnUse" width="40">
              <path class="map-grid-line" d="M40 0H0V40" fill="none" />
              <rect class="map-grid-node" height="2" width="2" x="2" y="2" />
            </pattern>
          </defs>
          <rect class="map-grid" height="560" width="720" />
          <path class="map-axis" d="M0 104H264M544 456H720M616 0V88" />
          <path class="map-signal" d="M72 120H184V160H304V112H448V168H608" />
          <path class="map-route-shadow" d="M56 472H152V408H272V336H416V256H544V176H672" />
          <path class="map-route" d="M56 472H152V408H272V336H416V256H544V176H672" />
          <path class="map-route-complete" d="M56 472H152V408H272V336H416V256H544V176" />
          <g class="map-fragments">
            <path d="M88 224h12v12H88zM112 224h8v8h-8zM88 248h8v8h-8z" />
            <path d="M336 64h8v8h-8zM352 72h12v12h-12zM376 56h8v8h-8z" />
            <path d="M480 400h12v12h-12zM504 384h8v8h-8zM520 408h8v8h-8z" />
            <path d="M624 296h8v8h-8zM640 304h12v12h-12zM664 288h8v8h-8z" />
          </g>
          <g class="map-checkpoints">
            <rect height="14" width="14" x="145" y="401" />
            <rect height="14" width="14" x="265" y="329" />
            <rect height="14" width="14" x="409" y="249" />
          </g>
          <g class="map-threshold">
            <rect height="26" width="26" x="531" y="163" />
            <rect height="8" width="8" x="540" y="172" />
          </g>
          <g class="map-output">
            <path d="M656 160h32v32h-32zM664 168h16v16h-16z" />
            <path d="M672 144v-16M672 224v-16M640 176h-16M720 176h-16" />
          </g>
          <text class="map-label map-label-start" x="56" y="505">PROJECT / 00</text>
          <text class="map-label map-label-threshold" x="522" y="214">85% / ACTIVE</text>
          <text class="map-label map-label-output" text-anchor="end" x="684" y="118">OUTPUT / 100</text>
        </svg>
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
