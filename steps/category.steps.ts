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

Then('every product has a loaded photo', async ({ categoryPage }) => {
  await categoryPage.verifyEveryProductHasLoadedPhoto();
});

Then('every product has a description', async ({ categoryPage }) => {
  await categoryPage.verifyEveryProductHasDescription();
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

When('I start ordering it', async ({ categoryPage }) => {
  await categoryPage.startOrdering();
});

When('I choose to order by email', async ({ orderModal }) => {
  await orderModal.openEmailForm();
});

When('I send the order inquiry', async ({ orderModal }) => {
  await orderModal.sendOrderInquiry();
});

When('I go back to the order channels', async ({ orderModal }) => {
  await orderModal.goBackToOrderChannels();
});

When('I close the order modal', async ({ orderModal }) => {
  await orderModal.close();
});

Then('the order modal is open for {string}', async ({ orderModal }, model: string) => {
  await orderModal.verifyIsOpenForProduct(model);
});

Then('the order modal is closed', async ({ orderModal }) => {
  await orderModal.verifyIsClosed();
});

Then(
  'the order modal offers WhatsApp, phone and email for {string}',
  async ({ orderModal }, model: string) => {
    await orderModal.verifyOrderChannelsAreOffered(model);
  },
);

Then(
  'the order form asks for my details and mentions {string}',
  async ({ orderModal }, model: string) => {
    await orderModal.verifyEmailFormAsksForContactDetails(model);
  },
);

Then('the studio receives an inquiry for {string}', async ({ orderModal }, model: string) => {
  await orderModal.verifyInquiryWasSentFor(model);
});

Then('no inquiry was sent', async ({ orderModal }) => {
  await orderModal.verifyNoInquiryWasSent();
});

Then('a request to the newsletter endpoint is blocked', async ({ categoryPage }) => {
  await categoryPage.verifySubscribeEndpointIsBlocked();
});
