import { expect, type Locator, type Page } from '@playwright/test';

export class ProductPage {
  readonly name: Locator;
  readonly description: Locator;
  readonly price: Locator;
  readonly addToCartButton: Locator;
  readonly backButton: Locator;

  constructor(page: Page) {
    this.name = page.getByTestId('inventory-item-name');
    this.description = page.getByTestId('inventory-item-desc');
    this.price = page.getByTestId('inventory-item-price');
    this.addToCartButton = page.getByTestId('add-to-cart');
    this.backButton = page.getByTestId('back-to-products');
  }

  /**
   * The product page reuses the catalog card's data-test ids, and the SPA updates the URL
   * before it re-renders. Until the catalog is gone, `name`/`price`/`description` match all
   * 6 cards (strict mode violation). The back button exists only on this page, so once it is
   * visible the catalog has been replaced.
   */
  async waitForLoaded(): Promise<void> {
    await expect(this.backButton).toBeVisible();
  }
}
