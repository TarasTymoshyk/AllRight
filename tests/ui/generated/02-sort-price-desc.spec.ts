import { test, expect } from '../../../src/ui/fixtures';

test.describe('Catalog sorting', () => {
  test('sorting by "Price (high to low)" orders products from the most to the least expensive', async ({
    loggedIn,
  }) => {
    await loggedIn.sortBy('hilo');

    // The sort control shows the chosen option
    await expect(loggedIn.sortSelect).toHaveValue('hilo');
    await expect(loggedIn.activeSortOption).toHaveText('Price (high to low)');

    // Most expensive product first, cheapest last (web-first: waits for the re-render)
    await expect(loggedIn.items.first().getByTestId('inventory-item-name')).toHaveText('Sauce Labs Fleece Jacket');
    await expect(loggedIn.items.first().getByTestId('inventory-item-price')).toHaveText('$49.99');
    await expect(loggedIn.items.last().getByTestId('inventory-item-name')).toHaveText('Sauce Labs Onesie');
    await expect(loggedIn.items.last().getByTestId('inventory-item-price')).toHaveText('$7.99');

    // Every price is not higher than the one before it
    await expect(loggedIn.items).toHaveCount(6);
    const prices = await loggedIn.prices();
    expect(prices).toEqual([...prices].sort((a, b) => b - a));
  });
});
