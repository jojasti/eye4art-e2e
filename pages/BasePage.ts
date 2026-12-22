import { expect, type Page } from '@playwright/test';

export class BasePage {
  readonly page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  async open(path: string) {
    await this.page.goto(path, { waitUntil: 'domcontentloaded' });
  }

  // Shared by every page object that builds a locator from a product or page name.
  protected escapeForRegExp(text: string) {
    return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  async assertTitleContains(text: string) {
    await expect(this.page).toHaveTitle(new RegExp(this.escapeForRegExp(text)));
  }

  async assertHeading(text: string, level: number) {
    await expect(this.page.getByRole('heading', { level, name: text, exact: true })).toBeVisible();
  }

  async assertUrl(path: string) {
    await expect(this.page).toHaveURL(path);
  }
}
