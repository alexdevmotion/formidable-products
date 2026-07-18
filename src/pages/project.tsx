import { Avatar, Badges, Runway } from './layout';
import { COMPENSATION_OPTIONS, STATUS_OPTIONS, TIMELINE_OPTIONS, csv, type Interest, type Member, type Project } from '../db';

const COMPENSATION_LABELS = {
  fixed: 'Fixed fee',
  hourly: 'Hourly',
  'rev-share': 'Revenue share',
  equity: 'Equity',
  negotiable: 'Negotiable',
} as const;

const DEFAULT_TIMELINE_INDEX = 4;

export function ProjectMedia(props: { project: Project }) {
  const { image_url: imageUrl, favicon_url: faviconUrl, title } = props.project;
  if (!imageUrl && !faviconUrl) return null;
  return (
    <div class="project-media">
      {imageUrl ? <img alt={`Preview of ${title}`} class="project-cover" decoding="async" onerror="this.remove()" src={imageUrl} /> : null}
      {faviconUrl ? <img alt="" aria-hidden="true" class="project-favicon" decoding="async" onerror="this.remove()" src={faviconUrl} /> : null}
    </div>
  );
}

function ChipInput(props: { label: string; name: 'stack' | 'missing_roles'; value: string; placeholder: string }) {
  const labelId = `${props.name}-chip-label`;
  return (
    <div class="chip-field" data-chip-input>
      <span class="chip-label" id={labelId}>{props.label}</span>
      <div aria-labelledby={labelId} class="chip-input" role="group">
        <span class="chip-list" data-chip-list></span>
        <input aria-labelledby={labelId} data-chip-value name={props.name} value={props.value} placeholder={props.placeholder} />
      </div>
    </div>
  );
}

export function ProjectDetail(props: { project: Project; interests: Interest[]; viewer: Member | null }) {
  const { project: p, interests, viewer } = props;
  const isOwner = viewer?.email === p.owner_email;
  const mine = viewer ? interests.find((i) => i.member_email === viewer.email) : undefined;
  return (
    <article class="detail">
      <div class="detail-head">
        <div>
          <span class={`card-status status-${p.status}`}>{p.status}</span>
          <h1>{p.title}</h1>
          <p class="lede">{p.pitch}</p>
          <p class="detail-meta">
            <Avatar
              member={{ name: p.owner_name ?? '', email: p.owner_email, avatar_url: p.owner_avatar_url ?? '' }}
              size={28}
            />
            by {p.owner_name} · posted {p.created_at.slice(0, 10)}
            {p.timeline ? ` · target: ${p.timeline}` : ''}
          </p>
        </div>
        {isOwner ? (
          <div class="detail-actions">
            <button class="btn" data-dialog-open="project-actions" type="button">
              Manage project
            </button>
          </div>
        ) : null}
      </div>

      {isOwner ? (
        <dialog aria-labelledby="project-actions-title" class="sheet sheet-project" id="project-actions">
          <div class="sheet-head">
            <div>
              <p class="sheet-kicker">Project controls</p>
              <h2 id="project-actions-title">{p.title}</h2>
            </div>
            <button aria-label="Close project controls" class="icon-button" data-dialog-close type="button">
              Close
            </button>
          </div>
          <div class="stack-form sheet-form">
            <a class="btn" href={`/projects/${p.id}/edit`}>
              Edit project details
            </a>
            <form class="stack-form" method="post" action={`/projects/${p.id}/status`}>
              <label>
                Project status
                <select name="status">
                  {STATUS_OPTIONS.map((s) => (
                    <option value={s} selected={p.status === s}>
                      {s}
                    </option>
                  ))}
                </select>
              </label>
              <button class="btn btn-primary" type="submit">
                Update status
              </button>
            </form>
          </div>
        </dialog>
      ) : null}

      <ProjectMedia project={p} />
      <Runway pct={p.progress_pct} />

      {p.description ? <p class="detail-desc">{p.description}</p> : null}

      <dl class="detail-facts">
        {csv(p.stack).length > 0 ? (
          <>
            <dt>Stack</dt>
            <dd>
              <Badges items={csv(p.stack)} kind="stack" />
            </dd>
          </>
        ) : null}
        {csv(p.missing_roles).length > 0 ? (
          <>
            <dt>Open seats</dt>
            <dd>
              <Badges items={csv(p.missing_roles)} kind="role" />
            </dd>
          </>
        ) : null}
        {csv(p.compensation).length > 0 ? (
          <>
            <dt>Compensation</dt>
            <dd>
              <Badges items={csv(p.compensation)} kind="comp" />
            </dd>
          </>
        ) : null}
        {p.demo_url ? (
          <>
            <dt>Demo</dt>
            <dd>
              <a href={p.demo_url} rel="noopener noreferrer" target="_blank">
                {p.demo_url}
              </a>
            </dd>
          </>
        ) : null}
      </dl>

      <section class="interest">
        <h2>{interests.length ? `Interested (${interests.length})` : 'No one is interested yet'}</h2>
        <ul class="interest-list">
          {interests.map((i) => (
            <li>
              <Avatar
                member={{ name: i.member_name ?? '', email: i.member_email, avatar_url: i.member_avatar_url ?? '' }}
                size={36}
              />
              <strong>{i.member_name}</strong>
              {i.role ? <span class="badge badge-role">{i.role}</span> : null}
              {i.note ? <p>{i.note}</p> : null}
              {i.contact_url ? (
                <a href={i.contact_url} rel="noopener noreferrer" target="_blank">
                  Contact
                </a>
              ) : null}
            </li>
          ))}
        </ul>
        {isOwner ? null : !viewer ? (
          <a class="btn btn-primary" href="/sign-in">
            Sign in to get involved
          </a>
        ) : !viewer.approved ? (
          <p class="notice">You can get involved once your access is approved.</p>
        ) : mine ? (
          <p class="notice">You're interested in this one{mine.role ? ` as ${mine.role}` : ''}.</p>
        ) : (
          <form class="stack-form" method="post" action={`/projects/${p.id}/interest`}>
            <h3>I can help</h3>
            <label>
              Role you'd take
              <input name="role" placeholder="e.g. marketing, backend, sales" />
            </label>
            <label>
              Note to {p.owner_name}
              <textarea name="note" rows={3} placeholder="What you'd bring, and how to reach you"></textarea>
            </label>
            <button class="btn btn-primary" type="submit">
              I'm interested
            </button>
          </form>
        )}
      </section>
    </article>
  );
}

export function ProjectForm(props: { project?: Project; action: string }) {
  const p = props.project;
  const selectedTimelineIndex = TIMELINE_OPTIONS.findIndex((timeline) => timeline === p?.timeline);
  const timelineIndex = selectedTimelineIndex >= 0 ? selectedTimelineIndex : DEFAULT_TIMELINE_INDEX;
  const timelineLabel = TIMELINE_OPTIONS.at(timelineIndex) ?? TIMELINE_OPTIONS[DEFAULT_TIMELINE_INDEX];
  return (
    <form class="stack-form form-page" data-project-media method="post" action={props.action}>
      <h1>{p ? 'Edit project' : 'Post a project'}</h1>
      <label>
        Title
        <input name="title" required value={p?.title ?? ''} placeholder="What is it called?" />
      </label>
      <label>
        One-line pitch
        <input name="pitch" required value={p?.pitch ?? ''} placeholder="What does it do, for whom?" />
      </label>
      <label>
        Details
        <textarea name="description" rows={5} placeholder="Where it stands, what's left, links">
          {p?.description ?? ''}
        </textarea>
      </label>
      <label>
        How complete is it? <output id="pct-out">{p?.progress_pct ?? 85}%</output>
        <input
          type="range"
          name="progress_pct"
          min={50}
          max={99}
          value={String(p?.progress_pct ?? 85)}
          oninput="document.getElementById('pct-out').textContent = this.value + '%'"
        />
      </label>
      <ChipInput label="Stack" name="stack" value={p?.stack ?? ''} placeholder="Add a technology" />
      <ChipInput label="Missing roles" name="missing_roles" value={p?.missing_roles ?? ''} placeholder="Add a role" />
      <fieldset class="compensation-picker" data-compensation-picker>
        <legend>Compensation on offer</legend>
        <p class="form-help">Select every option that applies.</p>
        <div aria-label="Compensation options" class="compensation-toggle-group">
          {COMPENSATION_OPTIONS.map((cOpt) => (
            <label class="compensation-toggle">
              <input type="checkbox" name="compensation" value={cOpt} checked={csv(p?.compensation ?? '').includes(cOpt)} />
              <span aria-hidden="true" class="compensation-indicator">
                <svg fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" viewBox="0 0 24 24">
                  <path d="m5 12 4 4L19 6" />
                </svg>
              </span>
              <span>{COMPENSATION_LABELS[cOpt]}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <div class="timeline-field" data-timeline-labels={JSON.stringify(TIMELINE_OPTIONS)} data-timeline-slider>
        <label for="timeline-range">Launch timeline</label>
        <output aria-live="polite" data-timeline-output id="timeline-output">{timelineLabel}</output>
        <input aria-describedby="timeline-scale" aria-valuetext={timelineLabel} class="timeline-range" data-timeline-range id="timeline-range" max={String(TIMELINE_OPTIONS.length - 1)} min="0" name="timeline" step="1" type="range" value={String(timelineIndex)} />
        <div aria-hidden="true" class="timeline-scale" id="timeline-scale">
          <span>Less than 1 week</span>
          <span>More than 1 year</span>
        </div>
      </div>
      <label>
        Demo URL
        <input type="url" name="demo_url" value={p?.demo_url ?? ''} placeholder="https://…" />
      </label>
      <fieldset class="project-media-picker">
        <legend>Card image</legend>
        <p class="form-help">We’ll use the site’s link preview and favicon when you add a demo URL. Replace the image with a link or upload.</p>
        <div class="project-media-preview" data-project-media-preview>
          <img alt="Project card preview" class="project-cover" data-project-image-preview src={p?.image_url ?? ''} />
          <img alt="" aria-hidden="true" class="project-favicon" data-project-favicon-preview src={p?.favicon_url ?? ''} />
        </div>
        <label>
          Image URL
          <input data-project-image-url name="image_url" type="url" value={p?.image_url ?? ''} placeholder="Taken from the site automatically" />
        </label>
        <label>
          Upload a replacement
          <input data-project-image-upload type="file" accept="image/*" />
        </label>
        <input data-project-favicon-url name="favicon_url" type="hidden" value={p?.favicon_url ?? ''} />
        <div class="project-media-actions">
          <button class="btn" data-project-media-refresh type="button">Use site preview</button>
          <span aria-live="polite" class="form-help" data-project-media-status></span>
        </div>
      </fieldset>
      <button class="btn btn-primary" type="submit">
        {p ? 'Save changes' : 'Publish to the board'}
      </button>
    </form>
  );
}
