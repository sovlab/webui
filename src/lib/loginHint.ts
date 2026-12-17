/*
 * SPDX-FileCopyrightText: 2020 Stalwart Labs LLC <hello@stalw.art>
 *
 * SPDX-License-Identifier: AGPL-3.0-only OR LicenseRef-SEL
 */

import { isEmailAddress } from '@/lib/setEntries';

export const LOGIN_HINT_PARAM = 'login_hint';
const MAX_LOGIN_HINT = 254;

export function parseLoginHint(value: string | null): string {
  const hint = value?.trim() ?? '';
  return hint.length <= MAX_LOGIN_HINT && isEmailAddress(hint) ? hint : '';
}

// SovLab: a link that names the account (the SovLab portal's "Mail settings" tile) starts the sign-in by itself.
// ProtectedRoute sends an unauthenticated visit to /login with the page it asked for in `from`, so the hint can
// arrive in either place. One automatic start per tab every 30 seconds: a failed or cancelled sign-in that comes
// back here shows the form instead of looping.
const AUTO_START_KEY = 'sovlab-login-hint-auto-start';
const AUTO_START_GUARD_MS = 30_000;

export function loginHintFrom(search: string, from: string | null): string {
  const own = parseLoginHint(new URLSearchParams(search).get(LOGIN_HINT_PARAM));
  if (own || !from) return own;
  const query = from.indexOf('?');
  return query < 0 ? '' : parseLoginHint(new URLSearchParams(from.slice(query)).get(LOGIN_HINT_PARAM));
}

export function claimAutoStart(): boolean {
  try {
    const last = Number(sessionStorage.getItem(AUTO_START_KEY) ?? 0);
    if (Date.now() - last < AUTO_START_GUARD_MS) return false;
    sessionStorage.setItem(AUTO_START_KEY, String(Date.now()));
    return true;
  } catch {
    return false;
  }
}
