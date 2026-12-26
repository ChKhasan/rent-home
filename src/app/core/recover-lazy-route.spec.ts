import { DOCUMENT } from '@angular/common';
import { PLATFORM_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { NavigationError } from '@angular/router';
import { recoverLazyRoute } from './recover-lazy-route';

describe('recoverLazyRoute', () => {
  const origin = 'https://example.test';
  const moduleError = new TypeError('Failed to fetch dynamically imported module: /chunk-OLD.js');
  function setup(pathname = '/announcements') {
    const storage = new Map<string, string>();
    const browser = {
      location: {
        origin, pathname, href: origin + pathname,
        assign: jasmine.createSpy('assign'),
        reload: jasmine.createSpy('reload'),
      },
      navigator: { onLine: true },
      sessionStorage: {
        getItem: (key: string) => storage.get(key) ?? null,
        setItem: (key: string, value: string) => storage.set(key, value),
      },
    };
    TestBed.overrideProvider(DOCUMENT, { useValue: { defaultView: browser } });
    return browser;
  }

  function failNavigation(url: string, error = moduleError) {
    TestBed.runInInjectionContext(() => recoverLazyRoute(new NavigationError(1, url, error)));
  }

  it('preserves the attempted route, including repeated filters and fragment', () => {
    const { location } = setup();
    const target = '/map?region=14&district=15&transports=101&transports=202#routes';
    failNavigation(target);
    expect(location.assign).toHaveBeenCalledOnceWith(origin + target);
  });

  it('only retries once when a module is still missing on initial navigation', () => {
    const { location } = setup('/map');
    failNavigation('/map', new TypeError('Importing a module script failed.'));
    failNavigation('/map');
    expect(location.reload).toHaveBeenCalledTimes(1);
    expect(location.assign).not.toHaveBeenCalled();
  });

  it('leaves other errors, external URLs and offline navigation alone', () => {
    const { location, navigator } = setup();
    failNavigation('/map', new TypeError('Failed to fetch'));
    failNavigation('//other.test/map');
    navigator.onLine = false;
    failNavigation('/map');
    expect(location.assign).not.toHaveBeenCalled();
    expect(location.reload).not.toHaveBeenCalled();
  });

  it('avoids repeated reloads when session storage is unavailable', () => {
    const { location, sessionStorage } = setup('/map');
    spyOn(sessionStorage, 'getItem').and.throwError('Storage denied');
    failNavigation('/map');
    expect(location.reload).not.toHaveBeenCalled();
    expect(location.assign).not.toHaveBeenCalled();
  });

  it('does not navigate on the server', () => {
    const { location } = setup();
    TestBed.overrideProvider(PLATFORM_ID, { useValue: 'server' });
    failNavigation('/map');
    expect(location.assign).not.toHaveBeenCalled();
  });
});
