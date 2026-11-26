import { test, expect } from '../../src/ui/fixtures';

test.describe('Catalog', () => {
  test('every product card is complete and the product page matches the card', async ({ page, loggedIn, productPage }) => {
    await expect(loggedIn.items).toHaveCount(6);

    for (const card of await loggedIn.items.all()) {
      await expect(card.getByTestId('inventory-item-name')).not.toBeEmpty();
      await expect(card.getByTestId('inventory-item-desc')).not.toBeEmpty();
      await expect(card.getByTestId('inventory-item-price')).toHaveText(/^\$\d+\.\d{2}$/);
      await expect(card.getByRole('button', { name: 'Add to cart' })).toBeVisible();
    }

    const name = 'Sauce Labs Backpack';
    const card = loggedIn.item(name);
    const price = await card.getByTestId('inventory-item-price').innerText();
    const description = await card.getByTestId('inventory-item-desc').innerText();

    await loggedIn.openProduct(name);
    await expect(page).toHaveURL(/\/inventory-item\.html\?id=\d+$/);
    await productPage.waitForLoaded();
    await expect(productPage.name).toHaveText(name);
    await expect(productPage.price).toHaveText(price);
    await expect(productPage.description).toHaveText(description);

    await productPage.backButton.click();
    await expect(loggedIn.items).toHaveCount(6);
  });
});
