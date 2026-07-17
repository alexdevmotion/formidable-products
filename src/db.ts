import { SCHEMA } from './schema';

export type Member = {
  email: string;
  name: string;
  headline: string;
  skills: string;
  contact_url: string;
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
  missing_roles: string;
  compensation: string;
  timeline: string;
  status: 'open' | 'matched' | 'launched';
  created_at: string;
  owner_name?: string;
  interest_count?: number;
};

export type Interest = {
  project_id: number;
  member_email: string;
  role: string;
  note: string;
  created_at: string;
  member_name?: string;
  contact_url?: string;
};

let schemaReady: Promise<unknown> | null = null;

export function ensureSchema(db: D1Database): Promise<unknown> {
  if (!schemaReady) {
    const statements = SCHEMA.split(';')
      .map((s) => s.trim())
      .filter(Boolean)
      .map((s) => db.prepare(s));
    schemaReady = db.batch(statements).catch((e) => {
      schemaReady = null;
      throw e;
    });
  }
  return schemaReady;
}

export const COMPENSATION_OPTIONS = ['fixed', 'hourly', 'rev-share', 'equity', 'negotiable'] as const;
export const STATUS_OPTIONS = ['open', 'matched', 'launched'] as const;

export function csv(value: string): string[] {
  return value
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
}

export type BoardFilters = { q?: string; role?: string; comp?: string; status?: string };

export async function listProjects(db: D1Database, f: BoardFilters): Promise<Project[]> {
  const where: string[] = [];
  const params: string[] = [];
  if (f.status) {
    where.push('p.status = ?');
    params.push(f.status);
  }
  if (f.role) {
    where.push('p.missing_roles LIKE ?');
    params.push(`%${f.role}%`);
  }
  if (f.comp) {
    where.push('p.compensation LIKE ?');
    params.push(`%${f.comp}%`);
  }
  if (f.q) {
    where.push('(p.title LIKE ? OR p.pitch LIKE ? OR p.stack LIKE ?)');
    params.push(`%${f.q}%`, `%${f.q}%`, `%${f.q}%`);
  }
  const sql = `
    SELECT p.*, m.name AS owner_name,
      (SELECT COUNT(*) FROM interests i WHERE i.project_id = p.id) AS interest_count
    FROM projects p JOIN members m ON m.email = p.owner_email
    ${where.length ? 'WHERE ' + where.join(' AND ') : ''}
    ORDER BY CASE p.status WHEN 'open' THEN 0 WHEN 'matched' THEN 1 ELSE 2 END, p.created_at DESC`;
  const { results } = await db.prepare(sql).bind(...params).all<Project>();
  return results;
}

export async function getProject(db: D1Database, id: number): Promise<Project | null> {
  return db
    .prepare('SELECT p.*, m.name AS owner_name FROM projects p JOIN members m ON m.email = p.owner_email WHERE p.id = ?')
    .bind(id)
    .first<Project>();
}

export async function listInterests(db: D1Database, projectId: number): Promise<Interest[]> {
  const { results } = await db
    .prepare(
      `SELECT i.*, m.name AS member_name, m.contact_url
       FROM interests i JOIN members m ON m.email = i.member_email
       WHERE i.project_id = ? ORDER BY i.created_at DESC`
    )
    .bind(projectId)
    .all<Interest>();
  return results;
}
