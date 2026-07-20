import type { MiddlewareHandler } from 'hono';
import { clerkMiddleware, getAuth } from '@hono/clerk-auth';
import { query, queryOne, type Member } from './db';

export type Env = {
  Variables: {
    member: Member | null;
    clerk: ReturnType<typeof import('@clerk/backend').createClerkClient>;
    clerkAuth: ReturnType<typeof getAuth>;
  };
};

// The only account ever granted admin, regardless of database state.
export const ADMIN_EMAIL = (process.env.ADMIN_EMAIL ?? 'upb.alexander@gmail.com').toLowerCase();

export const clerkConfigured = () => !!process.env.CLERK_SECRET_KEY && !!process.env.CLERK_PUBLISHABLE_KEY;

export const clerkGate: MiddlewareHandler = clerkConfigured()
  ? (clerkMiddleware() as MiddlewareHandler)
  : async (_c, next) => next();

export const withMember: MiddlewareHandler<Env> = async (c, next) => {
  let member: Member | null = null;

  if (clerkConfigured()) {
    const auth = getAuth(c as any);
    if (auth?.userId) {
      // Fast path: one DB roundtrip for every request after first sign-in.
      member = await queryOne<Member>('SELECT * FROM members WHERE clerk_id = $1', [auth.userId]);
      if (!member) {
        // First request for this Clerk user: resolve email, link or create the row.
        const user = await c.get('clerk').users.getUser(auth.userId);
        const email = user.primaryEmailAddress?.emailAddress?.toLowerCase();
        if (email) {
          // xmax = 0 distinguishes a freshly inserted row from ON CONFLICT linking an existing one.
          const row = await queryOne<Member & { is_new: boolean }>(
            `INSERT INTO members (email, clerk_id, name)
             VALUES ($1, $2, $3)
             ON CONFLICT (email) DO UPDATE
               SET clerk_id = EXCLUDED.clerk_id,
                   name = CASE WHEN members.name = '' THEN EXCLUDED.name ELSE members.name END
             RETURNING *, (xmax = 0) AS is_new`,
            [email, auth.userId, user.fullName ?? '']
          );
          member = row;
          if (row?.is_new) {
            const { sendWelcomeEmails } = await import('./email');
            await sendWelcomeEmails(row.email, row.name);
          }
        }
      }
    }
  } else {
    // Dev shortcut when Clerk keys are absent; honored only on localhost.
    const host = new URL(c.req.url).hostname;
    if (process.env.DEV_USER && (host === 'localhost' || host === '127.0.0.1')) {
      const [devEmail, devName = ''] = process.env.DEV_USER.split('|');
      member = await queryOne<Member>(
        `INSERT INTO members (email, name) VALUES ($1, $2)
         ON CONFLICT (email) DO UPDATE SET email = EXCLUDED.email RETURNING *`,
        [devEmail.toLowerCase(), devName]
      );
    }
  }

  // Admin is pinned to ADMIN_EMAIL no matter what the database says.
  if (member) member.is_admin = member.email === ADMIN_EMAIL ? 1 : 0;
  c.set('member', member);
  return next();
};

// Gate for actions: signed out → landing, unapproved → pending page.
export const requireApproved: MiddlewareHandler<Env> = async (c, next) => {
  const member = c.get('member');
  if (!member) return c.redirect('/welcome');
  if (!member.approved) return c.redirect('/pending');
  return next();
};

export const requireAdmin: MiddlewareHandler<Env> = async (c, next) => {
  const member = c.get('member');
  if (!member || member.email !== ADMIN_EMAIL) return c.redirect('/');
  return next();
};

export { query };
