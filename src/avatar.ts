import { createHash } from 'node:crypto';
import type { Member } from './db';

export type AvatarMember = Pick<Member, 'name' | 'email' | 'avatar_url'>;

// Gravatar hashes the trimmed, lowercased address. `d=404` is deliberate: for an
// unregistered email it fails instead of returning stock art, which lets the
// initials tile behind the image show through.
export function gravatarUrl(email: string, size = 256): string {
  const hash = createHash('sha256').update(email.trim().toLowerCase()).digest('hex');
  return `https://www.gravatar.com/avatar/${hash}?s=${size}&d=404`;
}

export function avatarSrc(member: AvatarMember, size = 256): string {
  return member.avatar_url || gravatarUrl(member.email, size);
}

export function avatarInitials(member: Pick<Member, 'name' | 'email'>): string {
  const source = member.name.trim() || (member.email.split('@')[0] ?? '').replace(/[._-]+/g, ' ');
  const words = source.split(/\s+/).filter(Boolean);
  const letters = words.length > 1 ? `${words[0]![0]}${words.at(-1)![0]}` : source.slice(0, 2);
  return letters.toUpperCase() || '?';
}

// Only the raster types the in-browser cropper produces. Excluding svg+xml keeps
// member-supplied markup out of the page even if an avatar is ever inlined.
const AVATAR_DATA_URL = /^data:image\/(?:jpeg|png|webp);base64,[a-z0-9+/]+={0,2}$/i;
export const MAX_AVATAR_CHARS = 400_000;

// Empty clears back to Gravatar; anything unrecognised leaves the stored avatar
// untouched rather than wiping it.
export function avatarFromForm(submitted: string, current: string): string {
  const next = submitted.trim();
  if (!next) return '';
  if (AVATAR_DATA_URL.test(next) && next.length <= MAX_AVATAR_CHARS) return next;
  return current;
}
