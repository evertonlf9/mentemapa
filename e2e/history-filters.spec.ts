import { expect, test } from '@playwright/test';
import { captureManualScreenshot, createSeedDiagnostic } from './helpers';

test('histórico filtra, pagina pelo histórico do navegador e abre a URL em outra página', async ({ page, request, browser }) => {
  const prefix = `FiltroE2E${Date.now()}`;
  const first = await createSeedDiagnostic(request, `${prefix} Ana`);
  await createSeedDiagnostic(request, `${prefix} Bia`);
  await createSeedDiagnostic(request, `${prefix} Caio`);

  await page.goto('/diagnosticos');
  const search = page.getByLabel('Buscar diagnósticos');
  await search.fill(prefix);
  await expect(page).toHaveURL(new RegExp(`q=${prefix}`));
  await expect(page.getByText(`${prefix} Ana`)).toBeVisible();
  await expect(page.locator('.history-item')).toHaveCount(3);
  await captureManualScreenshot(page, '04-historico.png');
  await page.getByLabel('Desempenho').selectOption(first.overall.level);
  await expect(page).toHaveURL(new RegExp(`performance=${first.overall.level}`));
  await page.getByLabel('Atividade recomendada').selectOption('pending');
  await expect(page).toHaveURL(/recommendationStatus=pending/);
  await expect(page.locator('.history-item')).not.toHaveCount(0);

  await page.goBack();
  await expect(page.getByLabel('Atividade recomendada')).toHaveValue('all');
  await page.goForward();
  await expect(page.getByLabel('Atividade recomendada')).toHaveValue('pending');

  const filteredUrl = page.url();
  const context = await browser.newContext();
  const secondPage = await context.newPage();
  await secondPage.goto(filteredUrl);
  await expect(secondPage.getByLabel('Desempenho')).toHaveValue(first.overall.level);
  await expect(secondPage.getByLabel('Atividade recomendada')).toHaveValue('pending');
  await expect(secondPage.getByText(`${prefix} Ana`)).toBeVisible();
  await context.close();
});
