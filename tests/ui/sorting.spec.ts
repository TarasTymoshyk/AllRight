import { test, expect } from '../../src/ui/fixtures';
import type { SortOption } from '../../src/ui/pages/InventoryPage';

const cases: { option: SortOption; label: string; by: 'name' | 'price'; desc: boolean }[] = [
  { option: 'az', label: 'Name (A to Z)', by: 'name', desc: false },
  { option: 'za', label: 'Name (Z to A)', by: 'name', desc: true },
  { option: 'lohi', label: 'Price (low to high)', by: 'price', desc: false },
  { option: 'hilo', label: 'Price (high to low)', by: 'price', desc: true },
];

test.describe('Sorting', () => {
  for (const { option, label, by, desc } of cases) {
    test(`products are sorted by ${label}`, async ({ loggedIn }) => {
      // A to Z is the default order: switch away first so the test proves re-sorting
      if (option === 'az') await loggedIn.sortBy('za');

      await loggedIn.sortBy(option);
      await expect(loggedIn.activeSortOption).toHaveText(label);

      if (by === 'name') {
        const names = await loggedIn.names();
        const expected = [...names].sort((a, b) => a.localeCompare(b));
        expect(names).toHaveLength(6);
        expect(names).toEqual(desc ? expected.reverse() : expected);
      } else {
        const prices = await loggedIn.prices();
        const expected = [...prices].sort((a, b) => a - b);
        expect(prices).toHaveLength(6);
        expect(prices).toEqual(desc ? expected.reverse() : expected);
      }
    });
  }
});
