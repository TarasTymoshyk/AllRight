/**
 * Prints every element with a `data-test` attribute on a saucedemo page, so the agent
 * takes selectors and texts from the live site instead of guessing them.
 *
 *   node bonus/dom-snapshot.mts <page> [--login [username]] [--add "<product name>" ...]
 *
 * Examples:
 *   node bonus/dom-snapshot.mts login   (the login page)
 *   node bonus/dom-snapshot.mts inventory.html --login
 *   node bonus/dom-snapshot.mts cart.html --login --add "Sauce Labs Backpack"
 */
import { chromium } from '@playwright/test';

const BASE_URL = process.env.UI_BASE_URL ?? 'https://www.saucedemo.com';
const PASSWORD = process.env.SAUCE_PASSWORD ?? 'secret_sauce';

const args = process.argv.slice(2);
if (!args[0] || args[0].startsWith('--')) {
  console.error('usage: node bonus/dom-snapshot.mts <page> [--login [username]] [--add "<product>" ...]');
  process.exit(2);
}
// Page name relative to the site root: "login", "inventory.html", "inventory-item.html?id=4".
// A leading "/" is accepted too; Git Bash on Windows rewrites "/cart.html" into a local path
// like "C:/Program Files/Git/cart.html", so only the last segment is kept in that case.
const raw = args[0].replace(/\\/g, '/');
const page_ = /^[a-zA-Z]:\//.test(raw) ? raw.slice(raw.lastIndexOf('/') + 1) : raw.replace(/^\/+/, '');
const path = page_ === 'login' ? '' : page_;

let login: string | undefined;
const add: string[] = [];
for (let i = 1; i < args.length; i++) {
  if (args[i] === '--login') {
    login = args[i + 1] && !args[i + 1].startsWith('--') ? args[++i] : 'standard_user';
  } else if (args[i] === '--add') {
    add.push(args[++i]);
  }
}

const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  await page.goto(BASE_URL);

  if (login) {
    await page.locator('[data-test="username"]').fill(login);
    await page.locator('[data-test="password"]').fill(PASSWORD);
    await page.locator('[data-test="login-button"]').click();
    await page.waitForURL(/inventory\.html/);
  }
  for (const name of add) {
    await page
      .locator('[data-test="inventory-item"]')
      .filter({ hasText: name })
      .getByRole('button', { name: 'Add to cart' })
      .click();
  }

  if (path) await page.goto(new URL(path, BASE_URL).toString());
  await page.waitForLoadState('networkidle');

  const rows = await page.evaluate(() =>
    [...document.querySelectorAll<HTMLElement>('[data-test]')].map((el) => {
      const text = (el.innerText ?? '').replace(/\s+/g, ' ').trim();
      const extra =
        el instanceof HTMLSelectElement
          ? ` options=[${[...el.options].map((o) => `${o.value}:${o.text}`).join(', ')}]`
          : '';
      return `${el.tagName.toLowerCase()} data-test="${el.dataset.test}"${text ? ` text="${text.slice(0, 80)}"` : ''}${extra}`;
    }),
  );

  console.log(`URL: ${page.url()}`);
  console.log(rows.join('\n'));
} finally {
  await browser.close();
}
