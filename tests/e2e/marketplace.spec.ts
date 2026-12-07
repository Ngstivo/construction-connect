import { test, expect } from '@playwright/test';

test.describe('Construction Connect public marketplace', () => {
  test('French homepage renders and links to single EUR 35 pricing page', async ({
    page,
  }) => {
    await page.goto('/fr');
    await expect(page.getByText('Construction Connect').first()).toBeVisible();
    await page.goto('/fr/pricing');
    await expect(page.getByText('35 €')).toBeVisible();
  });

  test('English professionals directory and projects page render', async ({
    page,
  }) => {
    await page.goto('/en/professionals');
    await expect(
      page.getByRole('heading', { name: /Construction Professionals Directory/i })
    ).toBeVisible();

    await page.goto('/en/projects');
    await expect(
      page.getByRole('heading', { name: /Published Construction Projects/i })
    ).toBeVisible();
  });

  test('Protected routes redirect unauthenticated users to login', async ({
    page,
  }) => {
    await page.goto('/fr/customer');
    await expect(page).toHaveURL(/\/fr\/login/);

    await page.goto('/fr/professional');
    await expect(page).toHaveURL(/\/fr\/login/);

    await page.goto('/fr/admin');
    await expect(page).toHaveURL(/\/fr\/login/);
  });
});
