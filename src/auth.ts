import type { Context, MiddlewareHandler } from 'hono';
import { ensureSchema, type Member } from './db';

export type Env = {
  Bindings: { DB: D1Database; DEV_USER?: string };
  Variables: { member: Member | null };
};

function identityFrom(c: Context<Env>): { email: string; name: string } | null {
  const email = c.req.header('oai-authenticated-user-email');
  if (email) {
    return { email: email.toLowerCase(), name: c.req.header('oai-authenticated-user-full-name') ?? '' };
  }
  // Dev shortcut: honored only on localhost so it is inert if it ever ships.
  const host = new URL(c.req.url).hostname;
  if (c.env.DEV_USER && (host === 'localhost' || host === '127.0.0.1')) {
    const [devEmail, devName = ''] = c.env.DEV_USER.split('|');
    return { email: devEmail.toLowerCase(), name: devName };
  }
  return null;
}

export const withMember: MiddlewareHandler<Env> = async (c, next) => {
  await ensureSchema(c.env.DB);
  const id = identityFrom(c);
  if (!id) {
    c.set('member', null);
    return next();
  }
  let member = await c.env.DB.prepare('SELECT * FROM members WHERE email = ?').bind(id.email).first<Member>();
  if (!member) {
    await c.env.DB.prepare('INSERT INTO members (email, name) VALUES (?, ?)').bind(id.email, id.name).run();
    member = await c.env.DB.prepare('SELECT * FROM members WHERE email = ?').bind(id.email).first<Member>();
  } else if (id.name && !member.name) {
    await c.env.DB.prepare('UPDATE members SET name = ? WHERE email = ?').bind(id.name, id.email).run();
    member.name = id.name;
  }
  c.set('member', member);
  return next();
};

// Server-side gate: signed out → landing, unapproved → pending page.
export const requireApproved: MiddlewareHandler<Env> = async (c, next) => {
  const member = c.get('member');
  if (!member) return c.redirect('/welcome');
  if (!member.approved) return c.redirect('/pending');
  return next();
};

export const requireAdmin: MiddlewareHandler<Env> = async (c, next) => {
  const member = c.get('member');
  if (!member?.is_admin) return c.redirect('/');
  return next();
};
