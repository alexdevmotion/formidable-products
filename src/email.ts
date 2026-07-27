// Transactional email via the Resend HTTP API. No-ops when RESEND_API_KEY is absent
// so local dev and preview deploys work without keys.
import { ADMIN_EMAIL } from './auth';

const SITE_URL = process.env.SITE_URL ?? 'https://products.formidable.builders';
const FROM = process.env.RESEND_FROM ?? 'Formidable Products <onboarding@resend.dev>';

export const emailConfigured = () => !!process.env.RESEND_API_KEY;

async function send(to: string, subject: string, html: string) {
  if (!emailConfigured()) return;
  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ from: FROM, to: [to], subject, html }),
    });
    if (!res.ok) console.error(`Resend ${res.status} sending "${subject}" to ${to}: ${await res.text()}`);
  } catch (err) {
    console.error(`Resend request failed sending "${subject}" to ${to}:`, err);
  }
}

// Email-client-safe rendition of Digital Heritage. Webfont support is too
// inconsistent for transactional email, so pixel headings fall back to mono.
const T = {
  background: '#050510',
  card: '#0f0f1f',
  border: '#252535',
  foreground: '#f0f0f5',
  muted: '#9090a0',
  primary: '#ffd900',
  primaryForeground: '#050510',
  heritage: '#c41e3a',
  sans: "ui-sans-serif, system-ui, -apple-system, 'Segoe UI', sans-serif",
  mono: "'SFMono-Regular', Consolas, 'Liberation Mono', monospace",
};

const button = (href: string, label: string) => `
  <table role="presentation" cellpadding="0" cellspacing="0" style="margin: 28px 0 4px;">
    <tr><td style="border-radius: 2px; background: ${T.primary};">
      <a href="${href}" style="display: inline-block; padding: 12px 24px; font-family: ${T.mono}; font-size: 13px; font-weight: 600; letter-spacing: 0.04em; text-transform: uppercase; color: ${T.primaryForeground}; text-decoration: none; border-radius: 2px;">${label}</a>
    </td></tr>
  </table>`;

const layout = (heading: string, body: string) => `<!doctype html>
<html>
  <body style="margin: 0; padding: 0; background: ${T.background};">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background: ${T.background}; padding: 40px 16px;">
      <tr><td align="center">
        <table role="presentation" width="560" cellpadding="0" cellspacing="0" style="max-width: 560px; width: 100%;">
          <tr><td style="padding: 0 8px 20px;">
            <span style="font-family: ${T.mono}; font-size: 17px; font-weight: 600; letter-spacing: 0.02em; color: ${T.foreground};">Formidable</span>
            <span style="font-family: ${T.mono}; font-size: 17px; color: ${T.primary};">&nbsp;Products</span>
          </td></tr>
          <tr><td style="background: ${T.card}; border: 1px solid ${T.border}; border-top: 4px solid ${T.heritage}; border-radius: 4px; padding: 36px 32px;">
            <h1 style="margin: 0 0 16px; font-family: ${T.mono}; font-size: 24px; font-weight: 600; letter-spacing: 0.01em; line-height: 1.25; color: ${T.foreground};">${heading}</h1>
            <div style="font-family: ${T.sans}; font-size: 15px; line-height: 1.65; color: ${T.muted};">${body}</div>
          </td></tr>
          <tr><td style="padding: 20px 8px 0;">
            <p style="margin: 0; font-family: ${T.sans}; font-size: 12px; line-height: 1.6; color: ${T.muted};">
              Formidable Products — <span>projects close to launch need the right people.</span><br />
              <a href="${SITE_URL}" style="color: ${T.primary}; text-decoration: none;">${SITE_URL.replace('https://', '')}</a>
            </p>
          </td></tr>
        </table>
      </td></tr>
    </table>
  </body>
</html>`;

const escapeHtml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const firstName = (name: string) => escapeHtml(name.trim().split(/\s+/)[0] || 'there');

export async function sendWelcomeEmails(memberEmail: string, memberName: string) {
  const name = firstName(memberName);
  await Promise.all([
    send(
      memberEmail,
      'Welcome to Formidable Products — your account is under review',
      layout(
        `Welcome, ${name}!`,
        `<p style="margin: 0 0 14px;">Thanks for joining <strong style="color: ${T.foreground};">Formidable Products</strong> — a community for people building products that are close to launch.</p>
         <p style="margin: 0 0 14px;">Your account is currently <strong style="color: ${T.primary};">under review</strong>. We look over every new profile to keep the community high-signal, and you'll hear from us as soon as it's done.</p>
         <p style="margin: 0;">In the meantime, think about the project you'd like to share — once you're approved, posting it is the best way to find the right people.</p>
         ${button(`${SITE_URL}/projects/new`, 'Post a project')}`
      )
    ),
    send(
      ADMIN_EMAIL,
      `New member awaiting review: ${memberName.trim() || memberEmail}`,
      layout(
        'New member awaiting review',
        `<p style="margin: 0 0 14px;"><strong style="color: ${T.foreground};">${escapeHtml(memberName.trim() || 'Someone')}</strong> (${escapeHtml(memberEmail)}) just signed up and is waiting for a profile review.</p>
         ${button(`${SITE_URL}/admin`, 'Open admin dashboard')}`
      )
    ),
  ]);
}

export async function sendDecisionEmail(memberEmail: string, memberName: string, approved: boolean) {
  const name = firstName(memberName);
  if (approved) {
    await send(
      memberEmail,
      "You're in — your Formidable Products account is approved",
      layout(
        `You're in, ${name}!`,
        `<p style="margin: 0 0 14px;">Your account has been <strong style="color: ${T.primary};">approved</strong> — welcome to the community.</p>
         <p style="margin: 0;">You now have full access: browse the board, connect with members, and post the project you're bringing to launch.</p>
         ${button(`${SITE_URL}/projects/new`, 'Post your project')}`
      )
    );
  } else {
    await send(
      memberEmail,
      'An update on your Formidable Products application',
      layout(
        `About your application, ${name}`,
        `<p style="margin: 0 0 14px;">Thanks for your interest in Formidable Products. After reviewing your profile, we've decided not to approve your account at this time.</p>
         <p style="margin: 0;">Formidable Products is a small, curated community and we can't accept everyone. If you believe this was a mistake, just reply to this email.</p>`
      )
    );
  }
}
