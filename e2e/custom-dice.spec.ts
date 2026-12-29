import { test, expect, type Page } from '@playwright/test';
import { PHONE, createTable, joinTable, newPlayer } from './helpers';

const box = (p: Page) => p.getByTestId('dice-Dice');
const last = (p: Page) => box(p).getByTestId('last-roll');
const side = (p: Page, n: number) => p.getByRole('button', { name: new RegExp(`^Side ${n}: `) });

/** A 2-sided die: Lightning (no number) on side 1, a heart that counts 2 on side 2. */
async function designOmen(p: Page) {
  await p.goto('/');
  await p.getByRole('link', { name: 'Dice' }).click();
  await p.getByRole('button', { name: '+ New die' }).click();
  await p.getByLabel('Name', { exact: true }).fill('Omen');

  // any number of sides; dropping a changed side asks first
  await p.getByLabel('Number of sides').fill('7');
  await p.getByLabel('Number of sides').blur();
  await expect(side(p, 7)).toHaveAccessibleName('Side 7: 7');
  await expect(p.getByTestId('die-preview').locator('svg')).toHaveAttribute('data-shape', 'other');
  await side(p, 7).click();
  const sheet = p.getByRole('dialog', { name: 'Side 7' });
  await sheet.getByLabel('Text or emoji', { exact: true }).check();
  await sheet.getByLabel(/^Text or emoji \(/).fill('👻👻👻👻👻');
  await expect(sheet.getByRole('button', { name: 'Done' })).toBeDisabled();
  await sheet.getByLabel(/^Text or emoji \(/).fill('👻');
  await sheet.getByLabel(/^Name/).fill('Boo');
  await sheet.getByRole('button', { name: 'Done' }).click();
  await expect(side(p, 7)).toHaveAccessibleName('Side 7: Boo');
  p.once('dialog', (d) => {
    expect(d.message()).toContain('Boo on side 7');
    void d.dismiss();
  });
  await p.getByLabel('Number of sides').fill('2');
  await p.getByLabel('Number of sides').blur();
  await expect(p.getByLabel('Number of sides')).toHaveValue('7');
  await expect(side(p, 7)).toBeVisible();
  p.once('dialog', (d) => void d.accept());
  await p.getByLabel('Number of sides').fill('2');
  await p.getByLabel('Number of sides').blur();
  await expect(side(p, 7)).toHaveCount(0);

  await side(p, 1).click();
  await p.getByRole('radio', { name: 'Icon' }).check();
  await p.getByRole('button', { name: 'Lightning' }).click();
  await p.getByRole('button', { name: 'Done' }).click();
  await side(p, 2).click();
  await p.getByRole('radio', { name: 'Icon' }).check();
  await p.getByRole('button', { name: 'Heart', exact: true }).click();
  await p.getByLabel(/^Counts as/).fill('2');
  await p.getByRole('button', { name: 'Done' }).click();
  await expect(side(p, 1)).toHaveAccessibleName('Side 1: Lightning');
  await expect(side(p, 2)).toHaveAccessibleName('Side 2: Heart (2)');

  // colors that clash warn, but can be saved
  await p.getByLabel('Die color').fill('#10204a');
  await expect(p.getByTestId('die-contrast')).toBeVisible();
  await p.getByLabel('Glyph color').fill('#ffe08a');
  await expect(p.getByTestId('die-contrast')).toHaveCount(0);
  await p.getByRole('button', { name: 'Save' }).click();
  await expect(p.getByRole('button', { name: 'Edit Omen' })).toBeVisible();
}

test('custom-dice: a designed die, a d7 and red and blue d6 roll at a table; both players see the named result; later edits leave the copy', async ({
  browser,
}) => {
  const { ctx: c1, page: dave } = await newPlayer(browser, 'Dave', PHONE);
  const { ctx: c2, page: sam } = await newPlayer(browser, 'Sam', PHONE);
  await designOmen(dave);
  await dave.getByRole('button', { name: 'Back to lobby' }).click();
  await createTable(dave, 'Own designs table', { deck: 'builtin-standard-52' });
  await joinTable(sam, 'Own designs table');

  await dave.getByRole('button', { name: 'Edit', exact: true }).click();
  await dave.getByRole('button', { name: '+ Add zone' }).click();
  await dave.locator('#dk-zn').fill('Dice');
  await dave.locator('#dk-zl').selectOption('dice');
  const form = dave.getByRole('dialog');
  // 2 red d6 (the two it starts with) and a blue one: a separate entry
  await form.getByLabel('d6 die color').fill('#c02030');
  await form.getByRole('button', { name: 'Add d6' }).click();
  await form.getByLabel('d6 (2) die color').fill('#2040c0');
  await form.getByLabel('Other number of sides').fill('7');
  await form.getByRole('button', { name: 'Add d7' }).click();
  await form.getByRole('button', { name: 'Add Omen' }).click();
  await form.getByRole('button', { name: 'More Omen' }).click();
  await expect(form.getByLabel('Number of Omen')).toHaveText('2');
  await dave.getByRole('button', { name: 'Add', exact: true }).click();
  await expect(dave.getByTestId('zone-added')).toContainText('Added');
  await form.getByRole('button', { name: 'Done', exact: true }).click();
  await dave.getByRole('button', { name: 'Done', exact: true }).first().click();

  await expect(box(sam).locator('[data-die]')).toHaveCount(6);
  await box(dave).getByRole('button', { name: 'Roll all' }).click();
  await expect(last(sam)).toHaveText(/^Dave rolled 3d6 \+ 1d7 \+ 2 Omen: \d \+ \d \+ \d \+ [1-7] \+ /);
  await expect(last(sam)).toHaveText(/ = \d+$/);
  await expect(last(dave)).toHaveText((await last(sam).textContent())!);

  // only the two Omen dice, picked by name: a symbol reads as its name
  const omen = box(dave).getByRole('button', { name: /^Omen number/ });
  await omen.nth(0).click();
  await omen.nth(1).click();
  await box(dave).getByRole('button', { name: 'Roll 2' }).click();
  await expect(last(sam)).toHaveText(
    /^Dave rolled 2 Omen: (Lightning, Lightning|(Lightning|Heart \(2\)) \+ (Lightning|Heart \(2\)) = [24])$/,
  );
  await expect(
    box(sam).getByRole('button', { name: /^Omen number 1, (Lightning|Heart \(2\))$/ }),
  ).toBeVisible();

  // editing and deleting the design leaves the table's copy; Sam has no designs
  const table = dave.url();
  await dave.goto('/dice');
  dave.once('dialog', (d) => void d.accept());
  await dave.getByRole('button', { name: 'Delete Omen' }).click();
  await expect(dave.getByText('You have no dice yet.')).toBeVisible();
  await dave.goto(table);
  await expect(omen).toHaveCount(2);
  await sam.goto('/dice');
  await expect(sam.getByText('You have no dice yet.')).toBeVisible();
  await Promise.all([c1.close(), c2.close()]);
});

test('custom-dice: a setup carries a designed die to a player who does not have the design', async ({
  browser,
}) => {
  const { ctx: c1, page: dave } = await newPlayer(browser, 'Dave', PHONE);
  const { ctx: c2, page: sam } = await newPlayer(browser, 'Sam', PHONE);
  await designOmen(dave);
  const api = (p: Page, method: string, url: string, body?: unknown) =>
    p.evaluate(
      async ([method, url, body]) => {
        const headers: Record<string, string> = {
          authorization: `Bearer ${sessionStorage.getItem('vct.token')}`,
        };
        if (body) headers['content-type'] = 'application/json';
        const r = await fetch(url as string, {
          method: method as string,
          headers,
          body: body ? JSON.stringify(body) : undefined,
        });
        return r.json();
      },
      [method, url, body] as const,
    );
  const s = await api(dave, 'POST', '/api/setups', { name: 'Omens' });
  await api(dave, 'POST', `/api/setups/${s.id}/save`, {
    content: {
      name: 'Omens',
      players: { min: 1, max: 4 },
      slots: [{ id: 's1', label: 'Deck', defaultDeckId: 'builtin-standard-52' }],
      homes: { s1: 'stock' },
      zones: [
        { key: 'stock', name: 'Stock', layout: 'pile' },
        { key: 'dice', name: 'Dice', layout: 'text' },
      ],
      hands: { count: 1 },
      counters: [],
    },
  });
  await api(dave, 'PUT', `/api/setups/${s.id}/visibility`, { visibility: 'public' });
  await dave.goto(`/setups/${s.id}`);
  await dave.getByLabel('Zone 2 layout').selectOption('dice');
  const fields = dave.getByRole('group', { name: 'Zone 2 dice' });
  await fields.getByRole('button', { name: 'Add Omen' }).click();
  await fields.getByRole('button', { name: 'Remove d6' }).click();
  await expect(fields.getByLabel('Number of Omen')).toHaveText('1');
  await dave.getByRole('button', { name: 'Save', exact: true }).click();
  await expect(dave.getByRole('button', { name: 'Save', exact: true })).toBeDisabled();

  await createTable(sam, 'Omen table');
  await sam.getByRole('button', { name: 'Table settings' }).click();
  await sam.getByRole('button', { name: 'Apply setup…' }).click();
  await sam.getByLabel('Search public setups').fill('omens');
  await sam
    .getByLabel('Public setups')
    .locator('li', { hasText: 'Omens' })
    .getByRole('button', { name: 'Choose' })
    .click();
  sam.once('dialog', (d) => void d.accept());
  await sam.getByRole('dialog').getByRole('button', { name: 'Apply', exact: true }).click();
  await expect(sam.getByRole('dialog')).toHaveCount(0);
  await box(sam).getByRole('button', { name: 'Roll all' }).click();
  await expect(last(sam)).toHaveText(/^Sam rolled 1 Omen: (Lightning|Heart \(2\))$/);
  await Promise.all([c1.close(), c2.close()]);
});
