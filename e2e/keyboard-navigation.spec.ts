import { expect, test, type Locator, type Page } from '@playwright/test';

async function tabUntilFocused(page: Page, locator: Locator, limit = 40) {
  for (let index = 0; index < limit; index += 1) {
    if (await locator.evaluate((element) => element === document.activeElement)) return;
    await page.keyboard.press('Tab');
  }
  await expect(locator).toBeFocused();
}

test('jornada principal pode ser concluída por teclado com foco visível e nomes acessíveis', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('button', { name: 'Navegar por títulos' })).toHaveAttribute('aria-pressed', 'false');
  await expect(page.getByRole('heading', { name: /Descubra como você está aprendendo/i })).not.toBeFocused();
  const name = page.getByRole('textbox', { name: 'Seu nome' });
  await tabUntilFocused(page, name);
  await expect(name).toHaveAccessibleName('Seu nome');
  await expect(name).toHaveCSS('outline-style', 'solid');
  await page.keyboard.type(`Teclado ${Date.now()}`);
  await page.keyboard.press('Enter');

  await expect(page.getByRole('heading', { name: /Vamos entender seu raciocínio/i })).toBeVisible();
  for (let index = 0; index < 6; index += 1) {
    const radio = page.getByRole('radio').first();
    await tabUntilFocused(page, radio);
    await expect(radio).toHaveAccessibleName(/.+/);
    await expect(radio).toHaveCSS('outline-style', 'solid');
    await page.keyboard.press('Space');

    const reasoning = page.getByRole('combobox', { name: 'Como você chegou a essa resposta?' });
    await tabUntilFocused(page, reasoning);
    await expect(reasoning).toHaveAccessibleName('Como você chegou a essa resposta?');
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Enter');

    const next = page.getByRole('button', { name: index < 5 ? /Próxima/i : /Ver meu mapa/i });
    await tabUntilFocused(page, next);
    await expect(next).toHaveCSS('outline-style', 'solid');
    await page.keyboard.press('Enter');
    if (index < 5) {
      await expect(page.getByText(`Questão ${index + 2} de 6`)).toBeVisible();
      await expect(page.getByRole('radio').first()).toBeFocused();
    }
  }
  await expect(page.getByRole('heading', { name: /Teclado/ })).toBeVisible();
});
