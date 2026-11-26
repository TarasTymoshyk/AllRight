import { test, expect } from '../../src/ui/fixtures';
import { PASSWORD, USERS } from '../../src/ui/data/users';

test.describe('Login', () => {
  test('standard_user logs in and lands on the product catalog', async ({ page, loginPage, inventoryPage }) => {
    await loginPage.goto();
    await loginPage.login(USERS.standard, PASSWORD);

    await expect(page).toHaveURL(/\/inventory\.html$/);
    await expect(inventoryPage.header.title).toHaveText('Products');
    await expect(inventoryPage.items).toHaveCount(6);
  });

  test('logout ends the session and protected pages require login again', async ({ page, loggedIn, loginPage }) => {
    await loggedIn.header.logout();
    await expect(loginPage.loginButton).toBeVisible();

    await page.goto('/inventory.html');
    await expect(loginPage.error).toHaveText(
      "Epic sadface: You can only access '/inventory.html' when you are logged in.",
    );
  });

  // ---------- negative ----------

  test('locked_out_user is not allowed in', async ({ page, loginPage }) => {
    await loginPage.goto();
    await loginPage.login(USERS.lockedOut, PASSWORD);

    await expect(loginPage.error).toHaveText('Epic sadface: Sorry, this user has been locked out.');
    await expect(page).not.toHaveURL(/inventory/);
  });

  const invalidLogins = [
    { title: 'empty username and password', username: '', password: '', error: 'Epic sadface: Username is required' },
    { title: 'empty password', username: USERS.standard, password: '', error: 'Epic sadface: Password is required' },
    {
      title: 'wrong password',
      username: USERS.standard,
      password: 'wrong_password',
      error: 'Epic sadface: Username and password do not match any user in this service',
    },
  ];

  for (const { title, username, password, error } of invalidLogins) {
    test(`login is rejected: ${title}`, async ({ page, loginPage }) => {
      await loginPage.goto();
      await loginPage.login(username, password);

      await expect(loginPage.error).toHaveText(error);
      await expect(page).not.toHaveURL(/inventory/);
    });
  }
});
