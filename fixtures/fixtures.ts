import { test as base, createBdd } from 'playwright-bdd';
import {
  ANALYTICS_URL_PATTERN,
  EMAILJS_URL_PATTERN,
  SUBSCRIBE_URL_PATTERN,
} from '../pages/constants/generic';
import { HttpClient } from '../api/HttpClient';
import { MainMenu } from '../pages/MainMenu';
import { HomePage } from '../pages/HomePage';
import { ProductsPage } from '../pages/ProductsPage';
import { CategoryPage } from '../pages/CategoryPage';
import { OrderModal } from '../pages/OrderModal';
import { FooterPage } from '../pages/FooterPage';
import { AboutPage } from '../pages/AboutPage';
import { BlogPage } from '../pages/BlogPage';
import { SeoPage } from '../pages/SeoPage';
import { ContactPage } from '../pages/ContactPage';

type Fixtures = {
  mainMenu: MainMenu;
  homePage: HomePage;
  productsPage: ProductsPage;
  categoryPage: CategoryPage;
  orderModal: OrderModal;
  footerPage: FooterPage;
  aboutPage: AboutPage;
  blogPage: BlogPage;
  seoPage: SeoPage;
  contactPage: ContactPage;
  httpClient: HttpClient;
};

export const test = base.extend<Fixtures>({
  page: async ({ page }, use) => {
    await page.route(ANALYTICS_URL_PATTERN, (route) => route.abort());
    // No test may ever send a real contact form message
    await page.route(EMAILJS_URL_PATTERN, (route) => route.abort());
    // No test may ever add a real newsletter subscriber
    await page.route(SUBSCRIBE_URL_PATTERN, (route) => route.abort());
    await use(page);
  },
  mainMenu: async ({ page }, use) => {
    await use(new MainMenu(page));
  },
  homePage: async ({ page }, use) => {
    await use(new HomePage(page));
  },
  productsPage: async ({ page }, use) => {
    await use(new ProductsPage(page));
  },
  categoryPage: async ({ page }, use) => {
    await use(new CategoryPage(page));
  },
  orderModal: async ({ page }, use) => {
    await use(new OrderModal(page));
  },
  footerPage: async ({ page }, use) => {
    await use(new FooterPage(page));
  },
  aboutPage: async ({ page }, use) => {
    await use(new AboutPage(page));
  },
  blogPage: async ({ page }, use) => {
    await use(new BlogPage(page));
  },
  seoPage: async ({ page }, use) => {
    await use(new SeoPage(page));
  },
  contactPage: async ({ page }, use) => {
    await use(new ContactPage(page));
  },
  httpClient: async ({ request }, use) => {
    await use(new HttpClient(request));
  },
});

export const { Given, When, Then } = createBdd(test);
