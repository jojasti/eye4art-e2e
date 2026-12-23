import { expect, type Locator, type Page } from '@playwright/test';
import { BasePage } from './BasePage';
import { PRODUCTS } from './constants/links';

const ALLOWED_STOCK_STATUS = /✓ Na stanju|Izrada \d+-\d+ radnih dana|NIJE NA STANJU/;

export class CategoryPage extends BasePage {
  readonly products: Locator;
  readonly categoryTabs: Locator;
  readonly quizButton: Locator;
  private selectedProduct?: Locator;

  constructor(page: Page) {
    super(page);
    this.products = page.getByTestId('product-card');
    this.categoryTabs = page.getByRole('navigation', { name: 'Kategorije proizvoda' });
    this.quizButton = page.getByRole('button', { name: /uradi quiz/i });
  }

  async goto(productCategory: string) {
    await this.open(`${PRODUCTS}/${productCategory}`);
  }

  async verifyProductsAreDisplayed() {
    await expect(this.products.first()).toBeVisible();
  }

  async findProductByModel(model: string) {
    const escapedModel = this.escapeForRegExp(model);
    const modelHeading = this.page.getByRole('heading', {
      name: new RegExp(`${escapedModel}(\\s+[-–—]|$)`),
    });
    this.selectedProduct = this.products.filter({ has: modelHeading });
    await expect(this.selectedProduct).toBeVisible();
  }

  async verifyOrderButtonIsEnabled() {
    if (!this.selectedProduct) {
      throw new Error('No product selected. Call findProductByModel first.');
    }
    const orderButton = this.selectedProduct.getByRole('button', { name: /^poruči$/i });
    await expect(orderButton).toBeEnabled();
  }

  // Opens the shared order modal for the product picked by findProductByModel.
  // The modal itself belongs to OrderModal.
  async startOrdering() {
    if (!this.selectedProduct) {
      throw new Error('No product selected. Call findProductByModel first.');
    }
    await this.selectedProduct.getByRole('button', { name: /^poruči$/i }).click();
  }

  // Guards the global block in fixtures/fixtures.ts: the newsletter posts to this same-origin
  // endpoint, which is live on production. A GET is used because it writes nothing even if the
  // block were broken (production answers 405), so the probe itself can never add a subscriber.
  async verifySubscribeEndpointIsBlocked() {
    const outcome = await this.page.evaluate(async () => {
      try {
        const response = await fetch('/api/subscribe');
        return { blocked: false, status: response.status };
      } catch {
        return { blocked: true, status: null };
      }
    });
    expect(outcome, 'the global /api/subscribe block let a request through').toEqual({
      blocked: true,
      status: null,
    });
  }

  async verifyOrderButtonIsDisabled(buttonText: string) {
    if (!this.selectedProduct) {
      throw new Error('No product selected. Call findProductByModel first.');
    }
    const orderButton = this.selectedProduct.getByRole('button', { name: buttonText, exact: true });
    await expect(orderButton).toBeDisabled();
  }

  async verifyEveryProductShowsAllowedStockStatus() {
    await expect(this.products.first()).toBeVisible();
    const cards = await this.products.all();
    for (const card of cards) {
      await expect(card.getByText(ALLOWED_STOCK_STATUS).first()).toBeVisible();
    }
  }

  async verifyEveryProductHasLoadedPhoto() {
    await expect(this.products.first()).toBeVisible();
    for (const card of await this.products.all()) {
      // Named images only: the zoom icon on the card is an unnamed svg with the img role.
      const photo = card.getByRole('img', { name: /\S/ });
      // Photos are lazy loaded, so the browser only fetches them once they are on screen.
      await photo.scrollIntoViewIfNeeded();
      // A broken image stays at natural width 0.
      await expect(photo).not.toHaveJSProperty('naturalWidth', 0);
    }
  }

  async verifyEveryProductHasDescription() {
    await expect(this.products.first()).toBeVisible();
    for (const card of await this.products.all()) {
      // The description is the paragraph right after the model name. At least two words are
      // required, so a missing translation (shown as its key) fails too.
      await expect(card.locator('h3 + p')).toHaveText(/\S+\s+\S+/);
    }
  }

  async openCategoryTab(categoryName: string, mobileCategoryName: string) {
    const tabName = new RegExp(`^(${categoryName}|${mobileCategoryName})$`, 'i');
    await this.categoryTabs.getByRole('link', { name: tabName }).click();
  }

  async verifyOnCategoryPage(productCategory: string) {
    await this.assertUrl(`${PRODUCTS}/${productCategory}`);
  }

  async verifyQuizButtonIsShown() {
    await expect(this.quizButton).toBeVisible();
  }

  async verifyQuizButtonIsNotShown() {
    await expect(this.products.first()).toBeVisible();
    await expect(this.quizButton).toHaveCount(0);
  }

  async verifyMaterialsAreShown() {
    if (!this.selectedProduct) {
      throw new Error('No product selected. Call findProductByModel first.');
    }
    await expect(this.selectedProduct.getByText(/^Materijali:/)).toBeVisible();
  }

  async verifyDimensionsAreShown() {
    if (!this.selectedProduct) {
      throw new Error('No product selected. Call findProductByModel first.');
    }
    await expect(this.selectedProduct.getByText(/^Dimenzije:/)).toBeVisible();
  }

  async verifyPriceIsShown() {
    if (!this.selectedProduct) {
      throw new Error('No product selected. Call findProductByModel first.');
    }
    await expect(this.selectedProduct.getByText(/€/)).toBeVisible();
  }
}
