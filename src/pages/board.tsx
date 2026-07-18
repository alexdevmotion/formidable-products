import { Badges, Runway } from './layout';
import { COMPENSATION_OPTIONS, STATUS_OPTIONS, csv, type BoardFilters, type Member, type Project } from '../db';
import { ProjectMedia } from './project';

function FilterSelect(props: { name: string; label: string; placeholder: string; options: readonly string[]; value?: string }) {
  return (
    <div class="select" data-select>
      <select aria-label={props.label} data-placeholder={props.placeholder} name={props.name}>
        <option value="">{props.placeholder}</option>
        {props.options.map((opt) => (
          <option value={opt} selected={props.value === opt}>
            {opt}
          </option>
        ))}
      </select>
    </div>
  );
}

export function Board(props: { projects: Project[]; filters: BoardFilters; roles: string[]; viewer: Member | null }) {
  const { projects, filters, roles, viewer } = props;
  const hasFilters = Boolean(filters.q || filters.role || filters.comp || filters.status);
  return (
    <>
      <section class="board-head">
        <div class="board-head-row">
          <div>
            <h1>
              Projects close to launch need the right <em>people</em>.
            </h1>
            <p class="lede">Projects from the group that are nearly done. See what help they still need.</p>
          </div>
          <div class="board-actions">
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

      <section aria-label="Filter projects" class="filterbar" data-filterbar>
        <form method="get" action="/board">
          <div class="filter-search">
            <svg aria-hidden="true" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" viewBox="0 0 24 24">
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.4-3.4" />
            </svg>
            <input aria-label="Search projects" type="search" name="q" placeholder="Search product, pitch, or stack" value={filters.q ?? ''} />
          </div>
          <FilterSelect label="Missing role" name="role" options={roles} placeholder="Any missing role" value={filters.role} />
          <FilterSelect label="Compensation" name="comp" options={COMPENSATION_OPTIONS} placeholder="Any compensation" value={filters.comp} />
          <FilterSelect label="Project status" name="status" options={STATUS_OPTIONS} placeholder="Any status" value={filters.status} />
          <button class="btn filter-apply" type="submit">
            Apply
          </button>
          {hasFilters ? (
            <a class="filter-clear" href="/board">
              Clear filters
            </a>
          ) : null}
        </form>
      </section>

      <div class="search-summary">
        <span>
          <strong>{projects.length}</strong> project{projects.length === 1 ? '' : 's'} in view
        </span>
        <span>{hasFilters ? 'Filtered board' : 'Full board'}</span>
      </div>

      {projects.length === 0 ? (
        <div class="empty">
          <p>No projects match. Post a project when it is close to launch.</p>
        </div>
      ) : (
        <div class="grid">
          {projects.map((p) => (
            <a class={`card status-${p.status}`} href={`/projects/${p.id}`}>
              <ProjectMedia project={p} />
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
