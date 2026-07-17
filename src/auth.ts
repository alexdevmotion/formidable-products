import type { Context, MiddlewareHandler } from 'hono';
import { clerkMiddleware, getAuth } from '@hono/clerk-auth';
import { query, queryOne, type Member } from './db';

export type Env = {
  Variables: {
    member: Member | null;
    clerk: ReturnType<typeof import('@clerk/backend').createClerkClient>;
    clerkAuth: ReturnType<typeof getAuth>;
  };
};

// Hosted Account Portal sign-in. Dev-instance publishable keys encode
// "<slug>.clerk.accounts.dev$", whose portal lives at "<slug>.accounts.dev".
// Production instances should set CLERK_SIGN_IN_URL explicitly.
export function signInUrl(returnTo: string): string {
  const explicit = process.env.CLERK_SIGN_IN_URL;
  if (explicit) return `${explicit}?redirect_url=${encodeURIComponent(returnTo)}`;
  const pk = process.env.CLERK_PUBLISHABLE_KEY ?? '';
  const encoded = pk.split('_')[2] ?? '';
  try {
    const frontendApi = atob(encoded).replace(/\$$/, '');
    const portal = frontendApi.replace('.clerk.accounts.dev', '.accounts.dev');
    return `https://${portal}/sign-in?redirect_url=${encodeURIComponent(returnTo)}`;
  } catch {
    return '/welcome';
  }
}

export const clerkConfigured = () => !!process.env.CLERK_SECRET_KEY && !!process.env.CLERK_PUBLISHABLE_KEY;

async function identityFrom(c: Context<Env>): Promise<{ email: string; name: string; clerkId: string | null } | null> {
  if (clerkConfigured()) {
    const auth = getAuth(c as any);
    if (auth?.userId) {
      // Fast path: already linked, no Clerk API round-trip.
      const linked = await queryOne<Member>('SELECT * FROM members WHERE clerk_id = $1', [auth.userId]);
      if (linked) return { email: linked.email, name: linked.name, clerkId: auth.userId };
      const clerk = c.get('clerk');
      const user = await clerk.users.getUser(auth.userId);
      const email = user.primaryEmailAddress?.emailAddress?.toLowerCase();
      if (!email) return null;
      return { email, name: user.fullName ?? '', clerkId: auth.userId };
    }
    return null;
  }
  // Dev shortcut when Clerk keys are absent; honored only on localhost.
  const host = new URL(c.req.url).hostname;
  if (process.env.DEV_USER && (host === 'localhost' || host === '127.0.0.1')) {
    const [devEmail, devName = ''] = process.env.DEV_USER.split('|');
    return { email: devEmail.toLowerCase(), name: devName, clerkId: null };
  }
  return null;
}

// Runs clerkMiddleware first (handshake redirects and c.get('clerk') setup),
// registered from index.tsx only when keys are configured.
export const clerkGate: MiddlewareHandler = clerkConfigured()
  ? (clerkMiddleware() as MiddlewareHandler)
  : async (_c, next) => next();

export const withMember: MiddlewareHandler<Env> = async (c, next) => {
  const id = await identityFrom(c);
  if (!id) {
    c.set('member', null);
    return next();
  }
  let member = await queryOne<Member>('SELECT * FROM members WHERE email = $1', [id.email]);
  if (!member) {
    await query(
      'INSERT INTO members (email, clerk_id, name) VALUES ($1, $2, $3) ON CONFLICT (email) DO NOTHING',
      [id.email, id.clerkId, id.name]
    );
    member = await queryOne<Member>('SELECT * FROM members WHERE email = $1', [id.email]);
  } else if (id.clerkId && member.clerk_id !== id.clerkId) {
    await query('UPDATE members SET clerk_id = $1, name = CASE WHEN name = \'\' THEN $2 ELSE name END WHERE email = $3', [
      id.clerkId,
      id.name,
      id.email,
    ]);
    member.clerk_id = id.clerkId;
    if (!member.name) member.name = id.name;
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
