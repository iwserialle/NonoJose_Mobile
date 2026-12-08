// Plain-English messages for sign-in problems, so a store owner never sees a
// raw server error.

export function signInError(message: string | undefined): string {
  const m = (message ?? '').toLowerCase();
  if (m.includes('invalid login credentials')) return 'That email and password don’t match.';
  if (m.includes('email not confirmed'))
    return 'Open the invite email from Nono José first, then sign in.';
  if (m.includes('rate limit') || m.includes('too many'))
    return 'Too many tries. Wait a minute, then try again.';
  if (m.includes('network') || m.includes('fetch'))
    return 'Can’t reach Nono José right now. Check your connection and try again.';
  if (m.includes('no profile'))
    return 'Your account isn’t set up yet. Ask your Nono José rep or the office.';
  if (m.includes('no store'))
    return 'Your login isn’t linked to a store yet. Ask your Nono José rep.';
  return 'Sign-in didn’t work. Try again, or ask your Nono José rep.';
}

export const looksLikeEmail = (s: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s.trim());
