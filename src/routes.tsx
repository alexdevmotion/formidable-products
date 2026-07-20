import { Hono } from 'hono';
import type { Context } from 'hono';
import { clerkGate, withMember, requireApproved, requireAdmin, type Env } from './auth';
import { TIMELINE_OPTIONS, csv, getProject, listInterests, listProjects, query, queryOne, type Member, type Project } from './db';
import { Layout } from './pages/layout';
import { Board } from './pages/board';
import { ProjectDetail, ProjectForm } from './pages/project';
import { AdminPage, MembersPage, Pending, ProfileForm, Landing } from './pages/people';
import { SignInPage, SignOutPage } from './pages/auth';
import { externalHttpUrl, getSitePreview } from './site-preview';
import { sendDecisionEmail } from './email';
import { avatarFromForm } from './avatar';

const app = new Hono<Env>();
const DATA_IMAGE_URL = /^data:image\/(?:avif|gif|jpeg|png|svg\+xml|webp);base64,[a-z0-9+/]+={0,2}$/i;

app.use('*', clerkGate);
app.use('*', withMember);

const page = (c: Context<Env>, title: string | undefined, body: any) =>
  c.html(
    <Layout title={title} member={c.get('member')} publishableKey={process.env.CLERK_PUBLISHABLE_KEY}>
      {body}
    </Layout>
  );

app.get('/sign-in', (c) => {
  if (c.get('member')) return c.redirect('/');
  return page(c, 'Sign in', <SignInPage />);
});

app.get('/sign-out', (c) => page(c, 'Sign out', <SignOutPage />));

app.get('/welcome', (c) => c.redirect('/'));

app.get('/pending', (c) => {
  const member = c.get('member');
  if (!member) return c.redirect('/');
  if (member.approved) return c.redirect('/board');
  return page(c, 'Pending', <Pending member={member} />);
});

// Public: landing for visitors, board for signed-in members.
app.get('/', async (c) => {
  const member = c.get('member');
  if (member) return c.redirect('/board');
  const [{ n }] = await query<{ n: number }>('SELECT COUNT(*)::int AS n FROM projects WHERE hidden = 0');
  return page(c, undefined, <Landing projectCount={n} />);
});

// Public: the board is browsable by everyone; posting stays gated.
app.get('/board', async (c) => {
  const filters = {
    q: c.req.query('q') || undefined,
    role: c.req.query('role') || undefined,
    comp: c.req.query('comp') || undefined,
    status: c.req.query('status') || undefined,
  };
  const [projects, roleRows] = await Promise.all([
    listProjects(filters),
    query<{ missing_roles: string }>('SELECT missing_roles FROM projects WHERE hidden = 0'),
  ]);
  const roles = [...new Set(roleRows.flatMap((r) => csv(r.missing_roles)))].sort();
  return page(c, 'Board', <Board projects={projects} filters={filters} roles={roles} viewer={c.get('member')} />);
});

function projectFromForm(form: FormData): Omit<Project, 'id' | 'owner_email' | 'status' | 'hidden' | 'created_at'> {
  const text = (k: string) => String(form.get(k) ?? '').trim();
  const imageUrl = text('image_url');
  const faviconUrl = text('favicon_url');
  return {
    title: text('title'),
    pitch: text('pitch'),
    description: text('description'),
    progress_pct: Math.max(50, Math.min(99, Number(text('progress_pct')) || 85)),
    stack: text('stack'),
    demo_url: text('demo_url'),
    image_url: DATA_IMAGE_URL.test(imageUrl) && imageUrl.length <= 1_400_000 ? imageUrl : externalHttpUrl(imageUrl)?.toString() ?? '',
    favicon_url: externalHttpUrl(faviconUrl)?.toString() ?? '',
    missing_roles: text('missing_roles'),
    compensation: form.getAll('compensation').map(String).join(','),
    timeline: timelineFromForm(text('timeline')),
  };
}

function timelineFromForm(value: string): string {
  if (!/^\d+$/.test(value)) return value;
  return TIMELINE_OPTIONS.at(Number(value)) ?? '';
}

async function withSiteMedia(project: Omit<Project, 'id' | 'owner_email' | 'status' | 'hidden' | 'created_at'>): Promise<Omit<Project, 'id' | 'owner_email' | 'status' | 'hidden' | 'created_at'>> {
  if (!project.demo_url || (project.image_url && project.favicon_url)) return project;
  const preview = await getSitePreview(project.demo_url);
  return {
    ...project,
    image_url: project.image_url || preview.imageUrl,
    favicon_url: project.favicon_url || preview.faviconUrl,
  };
}

app.get('/site-preview', requireApproved, async (c) => c.json(await getSitePreview(c.req.query('url') ?? '')));

app.get('/projects/new', requireApproved, (c) => page(c, 'Post a project', <ProjectForm action="/projects/new" />));

app.post('/projects/new', requireApproved, async (c) => {
  const member = c.get('member') as Member;
  const p = await withSiteMedia(projectFromForm(await c.req.formData()));
  if (!p.title || !p.pitch) return c.redirect('/projects/new');
  const row = await queryOne<{ id: number }>(
    `INSERT INTO projects (owner_email, title, pitch, description, progress_pct, stack, demo_url, image_url, favicon_url, missing_roles, compensation, timeline)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12) RETURNING id`,
    [member.email, p.title, p.pitch, p.description, p.progress_pct, p.stack, p.demo_url, p.image_url, p.favicon_url, p.missing_roles, p.compensation, p.timeline]
  );
  return c.redirect(`/projects/${row!.id}?toast=project-published`);
});

// Public: project details are browsable; acting on them is gated.
app.get('/projects/:id', async (c) => {
  const project = await getProject(Number(c.req.param('id')));
  if (!project || (project.hidden && c.get('member')?.email !== project.owner_email)) return c.notFound();
  const interests = await listInterests(project.id);
  return page(c, project.title, <ProjectDetail project={project} interests={interests} viewer={c.get('member')} />);
});

app.get('/projects/:id/edit', requireApproved, async (c) => {
  const project = await getProject(Number(c.req.param('id')));
  const member = c.get('member') as Member;
  if (!project || (project.owner_email !== member.email && !member.is_admin)) return c.redirect('/');
  return page(c, 'Edit project', <ProjectForm project={project} action={`/projects/${project.id}/edit`} />);
});

app.post('/projects/:id/edit', requireApproved, async (c) => {
  const project = await getProject(Number(c.req.param('id')));
  const member = c.get('member') as Member;
  if (!project || (project.owner_email !== member.email && !member.is_admin)) return c.redirect('/');
  const p = await withSiteMedia(projectFromForm(await c.req.formData()));
  if (!p.title || !p.pitch) return c.redirect(`/projects/${project.id}/edit`);
  await query(
    `UPDATE projects SET title=$1, pitch=$2, description=$3, progress_pct=$4, stack=$5, demo_url=$6, image_url=$7, favicon_url=$8, missing_roles=$9, compensation=$10, timeline=$11 WHERE id=$12`,
    [p.title, p.pitch, p.description, p.progress_pct, p.stack, p.demo_url, p.image_url, p.favicon_url, p.missing_roles, p.compensation, p.timeline, project.id]
  );
  return c.redirect(`/projects/${project.id}?toast=project-updated`);
});

app.post('/projects/:id/status', requireApproved, async (c) => {
  const project = await getProject(Number(c.req.param('id')));
  const member = c.get('member') as Member;
  if (!project || (project.owner_email !== member.email && !member.is_admin)) return c.redirect('/');
  const status = String((await c.req.formData()).get('status'));
  if (['open', 'matched', 'launched'].includes(status)) {
    await query('UPDATE projects SET status=$1 WHERE id=$2', [status, project.id]);
  }
  return c.redirect(`/projects/${project.id}?toast=status-updated`);
});

app.post('/projects/:id/hide', requireApproved, async (c) => {
  const project = await getProject(Number(c.req.param('id')));
  const member = c.get('member') as Member;
  if (!project || project.owner_email !== member.email) return c.redirect('/');
  const hidden = project.hidden ? 0 : 1;
  await query('UPDATE projects SET hidden = $1 WHERE id = $2', [hidden, project.id]);
  return c.redirect(`/projects/${project.id}?toast=${hidden ? 'project-hidden' : 'project-shown'}`);
});

app.post('/projects/:id/delete', requireApproved, async (c) => {
  const project = await getProject(Number(c.req.param('id')));
  const member = c.get('member') as Member;
  if (!project || project.owner_email !== member.email) return c.redirect('/');
  await query(
    `WITH deleted_interests AS (
       DELETE FROM interests WHERE project_id = $1
     )
     DELETE FROM projects WHERE id = $1`,
    [project.id]
  );
  return c.redirect('/board?toast=project-deleted');
});

app.post('/projects/:id/interest', requireApproved, async (c) => {
  const project = await getProject(Number(c.req.param('id')));
  const member = c.get('member') as Member;
  if (!project || project.hidden || project.owner_email === member.email) return c.redirect('/');
  const form = await c.req.formData();
  await query(
    `INSERT INTO interests (project_id, member_email, role, note) VALUES ($1, $2, $3, $4)
     ON CONFLICT (project_id, member_email) DO UPDATE SET role = EXCLUDED.role, note = EXCLUDED.note`,
    [project.id, member.email, String(form.get('role') ?? '').trim(), String(form.get('note') ?? '').trim()]
  );
  return c.redirect(`/projects/${project.id}?toast=interest-saved`);
});

// Profile is editable as soon as you're signed in (even while pending).
app.get('/me', (c) => {
  const member = c.get('member');
  if (!member) return c.redirect('/sign-in');
  return page(c, 'My profile', <ProfileForm member={member} />);
});

app.post('/me', async (c) => {
  const member = c.get('member');
  if (!member) return c.redirect('/sign-in');
  const form = await c.req.formData();
  const text = (k: string) => String(form.get(k) ?? '').trim();
  await query('UPDATE members SET name=$1, headline=$2, skills=$3, contact_url=$4, avatar_url=$5 WHERE email=$6', [
    text('name') || member.name,
    text('headline'),
    text('skills'),
    text('contact_url'),
    avatarFromForm(text('avatar_url'), member.avatar_url),
    member.email,
  ]);
  return c.redirect('/me?toast=profile-saved');
});

app.get('/members', async (c) => {
  const results = await query<Member>('SELECT * FROM members WHERE approved = 1 ORDER BY name');
  return page(c, 'Members', <MembersPage members={results} />);
});

app.get('/admin', requireAdmin, async (c) => {
  const results = await query<Member>('SELECT * FROM members ORDER BY created_at DESC');
  return page(
    c,
    'Admin',
    <AdminPage pending={results.filter((m) => !m.approved)} approved={results.filter((m) => !!m.approved)} />
  );
});

app.post('/admin', requireAdmin, async (c) => {
  const form = await c.req.formData();
  const email = String(form.get('email') ?? '').toLowerCase();
  const action = String(form.get('action') ?? '');
  if (email) {
    if (action === 'approve') {
      const member = await queryOne<Member>(
        'UPDATE members SET approved = 1 WHERE email = $1 AND approved = 0 RETURNING *',
        [email]
      );
      if (member) await sendDecisionEmail(member.email, member.name, true);
    } else if (action === 'reject') {
      const member = await queryOne<Member>(
        'DELETE FROM members WHERE email = $1 AND approved = 0 AND is_admin = 0 RETURNING *',
        [email]
      );
      if (member) await sendDecisionEmail(member.email, member.name, false);
    }
  }
  return c.redirect(`/admin?toast=${action === 'approve' ? 'member-approved' : 'member-removed'}`);
});

export default app;
