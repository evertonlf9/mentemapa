import { expect, test, type Route } from '@playwright/test';
import { captureManualScreenshot, createSeedDiagnostic } from './helpers';

test('atividade otimista reverte para pendente e mostra erro quando o backend falha', async ({ page, request }) => {
  const diagnostic = await createSeedDiagnostic(request, `E2E rollback ${Date.now()}`);
  await page.goto(`/resultado/${diagnostic.id}`);
  await expect(page.getByRole('heading', { name: /Um começo para seguir aprendendo/i })).toBeVisible();
  await page.getByLabel(/Simular falha na próxima gravação/i).check();

  let releaseFailure!: () => void;
  let signalRequest!: () => void;
  const release = new Promise<void>((resolve) => { releaseFailure = resolve; });
  const started = new Promise<void>((resolve) => { signalRequest = resolve; });
  await page.route('**/api/diagnostics/*/recommendations/*/progress', async (route: Route) => {
    signalRequest();
    await release;
    await route.continue();
  });
  await page.getByRole('button', { name: 'Marcar como concluída' }).click();
  await started;
  await expect(page.getByRole('button', { name: /Concluída — salvando/i })).toBeDisabled();
  await expect(page.getByRole('status')).toContainText('Salvando o progresso');
  releaseFailure();
  await expect(page.getByRole('button', { name: 'Marcar como concluída' })).toBeVisible();
  await expect(page.getByRole('status')).toContainText('estado anterior foi restaurado');
  await captureManualScreenshot(page, '05-rollback-notificacao.png');
  await page.reload();
  await expect(page.getByRole('button', { name: 'Marcar como concluída' })).toBeVisible();
});
