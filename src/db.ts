import { neon } from '@neondatabase/serverless';

let client: ReturnType<typeof neon> | null = null;

export function sql(): ReturnType<typeof neon> {
  if (!client) {
    const url = process.env.DATABASE_URL;
    if (!url) throw new Error('DATABASE_URL is not set');
    client = neon(url);
  }
  return client;
}

export async function query<T>(text: string, params: unknown[] = []): Promise<T[]> {
  return (await sql().query(text, params)) as T[];
}

export async function queryOne<T>(text: string, params: unknown[] = []): Promise<T | null> {
  const rows = await query<T>(text, params);
  return rows[0] ?? null;
}

export type Member = {
  email: string;
  clerk_id: string | null;
  name: string;
  headline: string;
  skills: string;
  contact_url: string;
  avatar_url: string;
  approved: number;
  is_admin: number;
  created_at: string;
};

export type Project = {
  id: number;
  owner_email: string;
  title: string;
  pitch: string;
  description: string;
  progress_pct: number;
  stack: string;
  demo_url: string;
  image_url: string;
  favicon_url: string;
  missing_roles: string;
  compensation: string;
  timeline: string;
  status: 'open' | 'matched' | 'launched';
  hidden: number;
  created_at: string;
  owner_name?: string;
  owner_avatar_url?: string;
  interest_count?: number;
};

export type Interest = {
  project_id: number;
  member_email: string;
  role: string;
  note: string;
  created_at: string;
  member_name?: string;
  member_avatar_url?: string;
  contact_url?: string;
};

export const COMPENSATION_OPTIONS = ['fixed', 'hourly', 'rev-share', 'equity', 'negotiable'] as const;
export const STATUS_OPTIONS = ['open', 'matched', 'launched'] as const;
export const TIMELINE_OPTIONS = ['Less than 1 week', '1 week', '2 weeks', '1 month', '6 weeks', '2 months', '3 months', '6 months', '9 months', '1 year', 'More than 1 year'] as const;

export function csv(value: string): string[] {
  return value
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
}

export type BoardFilters = { q?: string; role?: string; comp?: string; status?: string };

export async function listProjects(f: BoardFilters): Promise<Project[]> {
  const where: string[] = ['p.hidden = 0'];
  const params: string[] = [];
  const next = () => `$${params.length}`;
  if (f.status) {
    params.push(f.status);
    where.push(`p.status = ${next()}`);
  }
  if (f.role) {
    params.push(`%${f.role}%`);
    where.push(`p.missing_roles LIKE ${next()}`);
  }
  if (f.comp) {
    params.push(`%${f.comp}%`);
    where.push(`p.compensation LIKE ${next()}`);
  }
  if (f.q) {
    params.push(`%${f.q}%`);
    const p = next();
    where.push(`(p.title ILIKE ${p} OR p.pitch ILIKE ${p} OR p.stack ILIKE ${p})`);
  }
  return query<Project>(
    `SELECT p.*, m.name AS owner_name, m.avatar_url AS owner_avatar_url,
       (SELECT COUNT(*)::int FROM interests i WHERE i.project_id = p.id) AS interest_count
     FROM projects p JOIN members m ON m.email = p.owner_email
     ${where.length ? 'WHERE ' + where.join(' AND ') : ''}
     ORDER BY CASE p.status WHEN 'open' THEN 0 WHEN 'matched' THEN 1 ELSE 2 END, p.created_at DESC`,
    params
  );
}

export async function getProject(id: number): Promise<Project | null> {
  if (!Number.isInteger(id)) return null;
  return queryOne<Project>(
    'SELECT p.*, m.name AS owner_name, m.avatar_url AS owner_avatar_url FROM projects p JOIN members m ON m.email = p.owner_email WHERE p.id = $1',
    [id]
  );
}

export async function listInterests(projectId: number): Promise<Interest[]> {
  return query<Interest>(
    `SELECT i.*, m.name AS member_name, m.avatar_url AS member_avatar_url, m.contact_url
     FROM interests i JOIN members m ON m.email = i.member_email
     WHERE i.project_id = $1 ORDER BY i.created_at DESC`,
    [projectId]
  );
}
