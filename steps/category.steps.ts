import { Given, Then, When } from '../fixtures/fixtures';

Given('I open the {string} category page', async ({ categoryPage }, productCategory: string) => {
  await categoryPage.goto(productCategory);
});

Then('I see the category heading {string}', async ({ categoryPage }, categoryName: string) => {
  await categoryPage.assertHeading(categoryName, 1);
});

Then('I see the products', async ({ categoryPage }) => {
  await categoryPage.verifyProductsAreDisplayed();
});

When('I find the {string} product', async ({ categoryPage }, model: string) => {
  await categoryPage.findProductByModel(model);
});

Then('the order button is enabled', async ({ categoryPage }) => {
  await categoryPage.verifyOrderButtonIsEnabled();
});

Then(
  'the order button shows {string} and is disabled',
  async ({ categoryPage }, buttonText: string) => {
    await categoryPage.verifyOrderButtonIsDisabled(buttonText);
  },
);

Then('every product shows an allowed stock status', async ({ categoryPage }) => {
  await categoryPage.verifyEveryProductShowsAllowedStockStatus();
});

When(
  'I open the {string} or {string} category tab',
  async ({ categoryPage }, categoryName: string, mobileCategoryName: string) => {
    await categoryPage.openCategoryTab(categoryName, mobileCategoryName);
  },
);

Then('the {string} category tab has opened', async ({ categoryPage }, productCategory: string) => {
  await categoryPage.verifyOnCategoryPage(productCategory);
});

Then('the quiz button is shown', async ({ categoryPage }) => {
  await categoryPage.verifyQuizButtonIsShown();
});

Then('the quiz button is not shown', async ({ categoryPage }) => {
  await categoryPage.verifyQuizButtonIsNotShown();
});

Then('materials are shown', async ({ categoryPage }) => {
  await categoryPage.verifyMaterialsAreShown();
});

Then('dimensions are shown', async ({ categoryPage }) => {
  await categoryPage.verifyDimensionsAreShown();
});

Then('the price is shown', async ({ categoryPage }) => {
  await categoryPage.verifyPriceIsShown();
});
