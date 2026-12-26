import { expect, test } from '@playwright/test';

test('opens the filtered map after a deployment removes a lazy route module', async ({ page }) => {
  await page.route('**/api/**', route => {
    const path = new URL(route.request().url()).pathname;
    const json = path === '/api/transport/' ? [] : { count: 0, results: [] };
    return route.fulfill({ json });
  });
  await page.route('https://api-maps.yandex.ru/**', route => route.fulfill({ body: '' }));
  await page.goto('/announcements?page=1&page_size=10&region=14&district=15&deal_type=SALE');
  await expect(page.locator('.result-copy')).toBeVisible();

  // The open tab still references the previous release's first lazy chunk.
  await page.route('**/*.js*', route => route.fulfill({ status: 404 }), { times: 1 });
  const mapDocument = page.waitForRequest(request =>
    request.isNavigationRequest() && new URL(request.url()).pathname === '/map',
    { timeout: 10_000 },
  );
  await page.getByRole('link', { name: 'Xaritada ko‘rish' }).click();
  const target = new URL((await mapDocument).url());
  expect(Object.fromEntries(target.searchParams)).toEqual({ region: '14', district: '15', deal_type: 'SALE' });
  await expect(page.getByRole('heading', { name: 'Uylar xaritasi' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Sotuv' })).toHaveAttribute('aria-pressed', 'true');
});
