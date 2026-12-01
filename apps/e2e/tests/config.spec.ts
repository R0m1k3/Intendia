// Configuration: the tabs of every day, the others in « Plus » (two groups), ?tab= follows the tab, the « ? » of the
// section, the settings search from « Plus », the restart in ⋯, the agent picker as a menu, and one harmless setting
// changed and saved.
import { expect, test } from '@playwright/test';

test('configuration tabs, search, bubble, picker', async ({ page }) => {
  await page.goto('/i/fake/config');
  await expect(page.locator('[data-config-tabs]')).toBeVisible();
  const daily = await page.locator('[data-config-tabs] [role=tab]').allTextContents();
  expect(daily).toEqual(['Modèles', 'Fournisseurs', 'Garde-fous']);

  const more = page.getByRole('button', { name: 'Autres sections' });
  await more.click();
  const groups = await page.locator('[data-config-group]').evaluateAll((els) => els.map((e) => `${(e as HTMLElement).dataset.configGroup}=${[...e.querySelectorAll('[role=menuitemradio]')].map((x) => x.textContent!.trim()).join(',')}`));
  expect(groups).toEqual(['comportement=Réglages,MCP,Plugins,Messageries', 'avance=YAML,Variables,Historique']);
  await page.getByRole('menuitemradio', { name: 'YAML' }).click();
  await expect(page).toHaveURL(/tab=yaml/);
  await expect(page.locator('[data-config-more]')).toHaveText('YAML');

  // « ? » of the section
  await page.getByRole('button', { name: 'Que veut dire « YAML » ?' }).click();
  await expect(page.locator('[data-hint="yaml"]')).toContainText('fichier de configuration');
  await page.keyboard.press('Escape');
  await expect(page.locator('[data-hint="yaml"]')).toHaveCount(0);

  // the settings search works from « Plus »
  await more.click();
  // on opening, the focus goes to the checked section: Enter is pressed in the field itself
  const find = page.getByRole('textbox', { name: 'Chercher un réglage' });
  await find.fill('timeout');
  await find.press('Enter');
  await expect(page).toHaveURL(/tab=reglages/);
  await expect(page.getByText('Résultats pour « timeout »')).toBeVisible();
  // not offered on Réglages (its own search is there; a new search would drop pending edits)
  await more.click();
  await expect(page.getByRole('menu').getByRole('textbox')).toHaveCount(0);
  await page.keyboard.press('Escape');

  // the restart is in ⋯ and asks first
  await page.getByRole('button', { name: 'Actions de la configuration' }).click();
  await page.getByRole('menuitem', { name: 'Redémarrer la passerelle' }).click();
  await expect(page.getByRole('alertdialog')).toContainText('Redémarrer la passerelle ?');
  await page.keyboard.press('Escape');

  // the agent picker is Intendia's menu
  await expect(page.locator('[data-profile-select] select')).toHaveCount(0);
  await page.locator('[data-profile-select] button[aria-haspopup]').click();
  await expect(page.getByRole('menu').or(page.getByRole('listbox')).first()).toBeVisible();
  await page.keyboard.press('Escape');

  // one harmless setting: changed and saved (the toast says so), then put back
  const input = page.locator('main input.font-mono').first();
  const before = await input.inputValue();
  const save = async (value: string) => {
    await input.fill(value);
    await expect(page.locator('[data-unsaved]')).toBeVisible();
    await page.getByRole('button', { name: 'Voir et enregistrer' }).click();
    await page.getByRole('button', { name: 'Confirmer' }).click();
    await expect(page.locator('[data-toasts]')).toContainText('Enregistré');
    await expect(page.locator('[data-unsaved]')).toHaveCount(0);
  };
  await save(String(Number(before) + 1));
  await save(before);
});
