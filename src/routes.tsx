import { Hono } from 'hono';
import type { Context } from 'hono';
import { deleteCookie } from 'hono/cookie';
import { clerkGate, withMember, requireApproved, requireAdmin, signInUrl, type Env } from './auth';
import { csv, getProject, listInterests, listProjects, query, queryOne, type Member, type Project } from './db';
import { Layout } from './pages/layout';
import { Board } from './pages/board';
import { ProjectDetail, ProjectForm } from './pages/project';
import { AdminPage, MembersPage, Pending, ProfileForm, Welcome } from './pages/people';

const app = new Hono<Env>();

app.use('*', clerkGate);
app.use('*', withMember);

const page = (c: Context<Env>, title: string | undefined, body: any) =>
  c.html(
    <Layout title={title} member={c.get('member')}>
      {body}
    </Layout>
  );

app.get('/sign-in', (c) => {
  const url = new URL(c.req.url);
  const origin = url.hostname === 'localhost' || url.hostname === '127.0.0.1' ? url.origin : `https://${url.host}`;
  return c.redirect(signInUrl(origin));
});

app.get('/sign-out', (c) => {
  deleteCookie(c, '__session', { path: '/' });
  return c.redirect('/welcome');
});

app.get('/welcome', (c) => {
  const member = c.get('member');
  if (member?.approved) return c.redirect('/');
  if (member) return c.redirect('/pending');
  return page(c, undefined, <Welcome />);
});

app.get('/pending', (c) => {
  const member = c.get('member');
  if (!member) return c.redirect('/welcome');
  if (member.approved) return c.redirect('/');
  return page(c, 'Pending', <Pending member={member} />);
});

app.use('*', requireApproved);

app.get('/', async (c) => {
  const filters = {
    q: c.req.query('q') || undefined,
    role: c.req.query('role') || undefined,
    comp: c.req.query('comp') || undefined,
    status: c.req.query('status') || undefined,
  };
  const projects = await listProjects(filters);
  const all = filters.q || filters.role || filters.comp || filters.status ? await listProjects({}) : projects;
  const roles = [...new Set(all.flatMap((p) => csv(p.missing_roles)))].sort();
  return page(c, undefined, <Board projects={projects} filters={filters} roles={roles} />);
});

function projectFromForm(form: FormData): Omit<Project, 'id' | 'owner_email' | 'status' | 'created_at'> {
  const text = (k: string) => String(form.get(k) ?? '').trim();
  return {
    title: text('title'),
    pitch: text('pitch'),
    description: text('description'),
    progress_pct: Math.max(50, Math.min(99, Number(text('progress_pct')) || 85)),
    stack: text('stack'),
    demo_url: text('demo_url'),
    missing_roles: text('missing_roles'),
    compensation: form.getAll('compensation').map(String).join(','),
    timeline: text('timeline'),
  };
}

app.get('/projects/new', (c) => page(c, 'Post a project', <ProjectForm action="/projects/new" />));

app.post('/projects/new', async (c) => {
  const member = c.get('member') as Member;
  const p = projectFromForm(await c.req.formData());
  if (!p.title || !p.pitch) return c.redirect('/projects/new');
  const row = await queryOne<{ id: number }>(
    `INSERT INTO projects (owner_email, title, pitch, description, progress_pct, stack, demo_url, missing_roles, compensation, timeline)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10) RETURNING id`,
    [member.email, p.title, p.pitch, p.description, p.progress_pct, p.stack, p.demo_url, p.missing_roles, p.compensation, p.timeline]
  );
  return c.redirect(`/projects/${row!.id}`);
});

app.get('/projects/:id', async (c) => {
  const project = await getProject(Number(c.req.param('id')));
  if (!project) return c.notFound();
  const interests = await listInterests(project.id);
  return page(c, project.title, <ProjectDetail project={project} interests={interests} viewer={c.get('member') as Member} />);
});

app.get('/projects/:id/edit', async (c) => {
  const project = await getProject(Number(c.req.param('id')));
  const member = c.get('member') as Member;
  if (!project || (project.owner_email !== member.email && !member.is_admin)) return c.redirect('/');
  return page(c, 'Edit project', <ProjectForm project={project} action={`/projects/${project.id}/edit`} />);
});

app.post('/projects/:id/edit', async (c) => {
  const project = await getProject(Number(c.req.param('id')));
  const member = c.get('member') as Member;
  if (!project || (project.owner_email !== member.email && !member.is_admin)) return c.redirect('/');
  const p = projectFromForm(await c.req.formData());
  if (!p.title || !p.pitch) return c.redirect(`/projects/${project.id}/edit`);
  await query(
    `UPDATE projects SET title=$1, pitch=$2, description=$3, progress_pct=$4, stack=$5, demo_url=$6, missing_roles=$7, compensation=$8, timeline=$9 WHERE id=$10`,
    [p.title, p.pitch, p.description, p.progress_pct, p.stack, p.demo_url, p.missing_roles, p.compensation, p.timeline, project.id]
  );
  return c.redirect(`/projects/${project.id}`);
});

app.post('/projects/:id/status', async (c) => {
  const project = await getProject(Number(c.req.param('id')));
  const member = c.get('member') as Member;
  if (!project || (project.owner_email !== member.email && !member.is_admin)) return c.redirect('/');
  const status = String((await c.req.formData()).get('status'));
  if (['open', 'matched', 'launched'].includes(status)) {
    await query('UPDATE projects SET status=$1 WHERE id=$2', [status, project.id]);
  }
  return c.redirect(`/projects/${project.id}`);
});

app.post('/projects/:id/interest', async (c) => {
  const project = await getProject(Number(c.req.param('id')));
  const member = c.get('member') as Member;
  if (!project || project.owner_email === member.email) return c.redirect('/');
  const form = await c.req.formData();
  await query(
    `INSERT INTO interests (project_id, member_email, role, note) VALUES ($1, $2, $3, $4)
     ON CONFLICT (project_id, member_email) DO UPDATE SET role = EXCLUDED.role, note = EXCLUDED.note`,
    [project.id, member.email, String(form.get('role') ?? '').trim(), String(form.get('note') ?? '').trim()]
  );
  return c.redirect(`/projects/${project.id}`);
});

app.get('/me', (c) => page(c, 'My profile', <ProfileForm member={c.get('member') as Member} saved={!!c.req.query('saved')} />));

app.post('/me', async (c) => {
  const member = c.get('member') as Member;
  const form = await c.req.formData();
  const text = (k: string) => String(form.get(k) ?? '').trim();
  await query('UPDATE members SET name=$1, headline=$2, skills=$3, contact_url=$4 WHERE email=$5', [
    text('name') || member.name,
    text('headline'),
    text('skills'),
    text('contact_url'),
    member.email,
  ]);
  return c.redirect('/me?saved=1');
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
      await query('UPDATE members SET approved = 1 WHERE email = $1', [email]);
    } else if (action === 'reject') {
      await query('DELETE FROM members WHERE email = $1 AND approved = 0 AND is_admin = 0', [email]);
    }
  }
  return c.redirect('/admin');
});

export default app;
