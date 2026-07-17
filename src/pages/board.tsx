import { Badges, Runway } from './layout';
import { COMPENSATION_OPTIONS, STATUS_OPTIONS, csv, type BoardFilters, type Member, type Project } from '../db';

export function Board(props: { projects: Project[]; filters: BoardFilters; roles: string[]; viewer: Member | null }) {
  const { projects, filters, roles, viewer } = props;
  return (
    <>
      <section class="board-head">
        <p class="eyebrow">Formidable Founders</p>
        <div class="board-head-row">
          <div>
            <h1>
              Projects close to launch need the right <em>people</em>.
            </h1>
            <p class="lede">Projects from the group that are nearly done. See what help they still need.</p>
          </div>
          <div class="board-actions">
            <button class="btn" data-dialog-open="filters" type="button">
              Filters
            </button>
            {viewer?.approved ? (
              <a class="btn btn-primary" href="/projects/new">
                Post a project
              </a>
            ) : viewer ? (
              <span class="notice notice-compact">Access pending. You can still browse.</span>
            ) : (
              <a class="btn btn-primary" href="/sign-in">
                Sign in to post
              </a>
            )}
          </div>
        </div>
      </section>

      <div class="search-summary">
        <span>{projects.length} projects in view</span>
        <span>Search by product, pitch, or stack</span>
      </div>

      <dialog aria-labelledby="filters-title" class="sheet sheet-filter" id="filters">
        <div class="sheet-head">
          <div>
            <p class="sheet-kicker">Board controls</p>
            <h2 id="filters-title">Refine the board</h2>
          </div>
          <button aria-label="Close filters" class="icon-button" data-dialog-close type="button">
            Close
          </button>
        </div>
        <form class="stack-form sheet-form" method="get" action="/board">
          <label>
            Search
            <input type="search" name="q" placeholder="Title, pitch, or stack" value={filters.q ?? ''} />
          </label>
          <label>
            Missing role
            <select name="role">
              <option value="">Any missing role</option>
              {roles.map((r) => (
                <option value={r} selected={filters.role === r}>
                  {r}
                </option>
              ))}
            </select>
          </label>
          <label>
            Compensation
            <select name="comp">
              <option value="">Any compensation</option>
              {COMPENSATION_OPTIONS.map((cOpt) => (
                <option value={cOpt} selected={filters.comp === cOpt}>
                  {cOpt}
                </option>
              ))}
            </select>
          </label>
          <label>
            Project status
            <select name="status">
              <option value="">Any status</option>
              {STATUS_OPTIONS.map((s) => (
                <option value={s} selected={filters.status === s}>
                  {s}
                </option>
              ))}
            </select>
          </label>
          <div class="sheet-actions">
            <a class="btn btn-ghost" href="/board">
              Clear filters
            </a>
            <button class="btn btn-primary" type="submit">
              Show projects
            </button>
          </div>
        </form>
      </dialog>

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
