import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { inject, PLATFORM_ID } from '@angular/core';
import { NavigationError } from '@angular/router';

const importFailure = /failed to fetch dynamically imported module|error loading dynamically imported module|importing a module script failed/i;
const retryKey = 'nexthome:route-retry';

export function recoverLazyRoute({ error, url }: NavigationError): void {
  if (error?.name !== 'ChunkLoadError' && !importFailure.test(error?.message)) return;
  if (!isPlatformBrowser(inject(PLATFORM_ID))) return;

  const browser = inject(DOCUMENT).defaultView;
  if (!browser?.navigator.onLine) return;
  const { location } = browser;
  const target = new URL(url, location.origin);
  if (target.origin !== location.origin) return;

  // A tab opened before deployment may still request the old hashed modules.
  // Bound retries across page loads in case the current build also fails.
  try {
    const now = Date.now();
    if (now - Number(browser.sessionStorage.getItem(retryKey)) < 30_000) return;
    browser.sessionStorage.setItem(retryKey, String(now));
  } catch {
    if (target.pathname === location.pathname) return;
  }

  if (target.href === location.href) location.reload();
  else location.assign(target.href);
}
