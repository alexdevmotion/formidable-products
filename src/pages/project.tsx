import { Badges, Runway } from './layout';
import { COMPENSATION_OPTIONS, STATUS_OPTIONS, csv, type Interest, type Member, type Project } from '../db';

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
  return (
    <form class="stack-form form-page" method="post" action={props.action}>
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
      <label>
        Stack (comma-separated)
        <input name="stack" value={p?.stack ?? ''} placeholder="Next.js, Postgres, Stripe" />
      </label>
      <label>
        Missing roles (comma-separated)
        <input name="missing_roles" value={p?.missing_roles ?? ''} placeholder="marketing, mobile dev, sales" />
      </label>
      <fieldset>
        <legend>Compensation on offer</legend>
        {COMPENSATION_OPTIONS.map((cOpt) => (
          <label class="check">
            <input type="checkbox" name="compensation" value={cOpt} checked={csv(p?.compensation ?? '').includes(cOpt)} />
            {cOpt}
          </label>
        ))}
      </fieldset>
      <label>
        Launch timeline
        <input name="timeline" value={p?.timeline ?? ''} placeholder="e.g. 6 weeks" />
      </label>
      <label>
        Demo URL
        <input type="url" name="demo_url" value={p?.demo_url ?? ''} placeholder="https://…" />
      </label>
      <button class="btn btn-primary" type="submit">
        {p ? 'Save changes' : 'Publish to the board'}
      </button>
    </form>
  );
}
