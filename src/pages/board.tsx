import { Badges, Runway } from './layout';
import { COMPENSATION_OPTIONS, STATUS_OPTIONS, csv, type BoardFilters, type Member, type Project } from '../db';

export function Board(props: { projects: Project[]; filters: BoardFilters; roles: string[]; viewer: Member | null }) {
  const { projects, filters, roles, viewer } = props;
  return (
    <>
      <section class="board-head">
        <h1>
          Projects close to launch need the right <em>people</em>.
        </h1>
        <p class="lede">Projects from the group that are nearly done. See what help they still need.</p>
        {viewer?.approved ? (
          <a class="btn btn-primary" href="/projects/new">
            Post a project
          </a>
        ) : viewer ? (
          <span class="notice">Your access request is pending — you can browse meanwhile.</span>
        ) : (
          <a class="btn btn-primary" href="/sign-in">
            Sign in to post
          </a>
        )}
      </section>

      <form class="filters" method="get" action="/">
        <input type="search" name="q" placeholder="Search title, pitch, stack" value={filters.q ?? ''} />
        <select name="role">
          <option value="">Any missing role</option>
          {roles.map((r) => (
            <option value={r} selected={filters.role === r}>
              {r}
            </option>
          ))}
        </select>
        <select name="comp">
          <option value="">Any compensation</option>
          {COMPENSATION_OPTIONS.map((cOpt) => (
            <option value={cOpt} selected={filters.comp === cOpt}>
              {cOpt}
            </option>
          ))}
        </select>
        <select name="status">
          <option value="">Any status</option>
          {STATUS_OPTIONS.map((s) => (
            <option value={s} selected={filters.status === s}>
              {s}
            </option>
          ))}
        </select>
        <button class="btn" type="submit">
          Filter
        </button>
      </form>

      {projects.length === 0 ? (
        <div class="empty">
          <p>No projects match. Post a project when it is close to launch.</p>
        </div>
      ) : (
        <div class="grid">
          {projects.map((p) => (
            <a class={`card status-${p.status}`} href={`/projects/${p.id}`}>
              <div class="card-top">
                <span class="card-status">{p.status}</span>
                <span class="card-owner">{p.owner_name}</span>
              </div>
              <h2>{p.title}</h2>
              <p class="card-pitch">{p.pitch}</p>
              <Runway pct={p.progress_pct} />
              {csv(p.missing_roles).length > 0 ? (
                <div class="card-roles">
                  <span class="card-label">Open seats</span>
                  <Badges items={csv(p.missing_roles)} kind="role" />
                </div>
              ) : null}
              <div class="card-foot">
                <Badges items={csv(p.compensation)} kind="comp" />
                <span class="card-interest">
                  {p.interest_count ? `${p.interest_count} interested` : 'be the first to get involved'}
                </span>
              </div>
            </a>
          ))}
        </div>
      )}
    </>
  );
}
