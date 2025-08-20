import { test, expect } from '@playwright/test';

test('홈 페이지 렌더와 업로드 UI', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: '오늘의 따라하기' })).toBeVisible();
  await expect(page.getByLabel('고대비')).toBeVisible();
  const fileInput = page.locator('input[type="file"]');
  await expect(fileInput).toBeVisible();
});

