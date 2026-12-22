import { expect, type Locator, type Page } from '@playwright/test';
import { BasePage } from './BasePage';
import {
  EMAILJS_URL_PATTERN,
  ORDER_INQUIRY_EMAIL,
  ORDER_INQUIRY_NAME,
  ORDER_INQUIRY_PHONE,
  PHONE_HREF,
  WHATSAPP_URL,
} from './constants/generic';
import { PRODUCTS } from './constants/links';

// What the site posts to EmailJS when the order form is submitted. The studio notification
// carries the product; the customer auto-reply is a second request that does not.
type OrderInquiry = {
  template_params?: {
    product_name?: string;
    product_url?: string;
    reply_to?: string;
  };
};

/**
 * The "Kako želiš da naručiš?" modal — the site's only checkout. Shared by the category pages
 * and the quiz, so it lives in its own page object and is opened by whichever page hosts it.
 * It has no dialog role and no test id, so it is scoped by its heading's panel.
 */
export class OrderModal extends BasePage {
  readonly heading: Locator;
  readonly modal: Locator;
  readonly whatsappLink: Locator;
  readonly callLink: Locator;
  readonly sendEmailButton: Locator;
  readonly closeButton: Locator;

  readonly nameInput: Locator;
  readonly emailInput: Locator;
  readonly phoneInput: Locator;
  readonly messageInput: Locator;
  readonly submitInquiryButton: Locator;
  readonly backButton: Locator;
  readonly successMessage: Locator;

  private sentInquiries: OrderInquiry[] = [];

  constructor(page: Page) {
    super(page);
    this.heading = page.getByRole('heading', { name: 'Kako želiš da naručiš?', exact: true });
    // The heading's parent is the modal panel: it holds the product name, the three order
    // channels and the close button.
    this.modal = this.heading.locator('..');

    this.whatsappLink = this.modal.getByRole('link', { name: 'WhatsApp poruka', exact: true });
    this.callLink = this.modal.getByRole('link', { name: 'Pozovi nas', exact: true });
    this.sendEmailButton = this.modal.getByRole('button', { name: 'Pošalji email', exact: true });
    this.closeButton = this.modal.getByRole('button', { name: 'Zatvori', exact: true });

    this.nameInput = this.modal.getByRole('textbox', { name: 'Ime i prezime', exact: true });
    this.emailInput = this.modal.getByRole('textbox', { name: 'Tvoj email', exact: true });
    this.phoneInput = this.modal.getByRole('textbox', {
      name: 'Telefon (nije obavezno)',
      exact: true,
    });
    // The message field has no label, placeholder or aria-label, so it has no accessible name.
    // There is exactly one textarea in the modal, so the element name identifies it on its own.
    this.messageInput = this.modal.locator('textarea');
    this.submitInquiryButton = this.modal.getByRole('button', {
      name: 'Pošalji upit',
      exact: true,
    });
    this.backButton = this.modal.getByRole('button', { name: 'Nazad', exact: true });
    this.successMessage = page.getByText('Poruka je poslata! Javljamo se uskoro.', {
      exact: true,
    });
  }

  async verifyIsOpenForProduct(model: string) {
    await expect(this.heading).toBeVisible();
    await expect(this.modal.getByText(model)).toBeVisible();
  }

  async verifyIsClosed() {
    await expect(this.heading).toBeHidden();
  }

  async verifyOrderChannelsAreOffered(model: string) {
    // The site puts the product name into the prefilled WhatsApp message, URL-encoded.
    const expectedMessage = `${WHATSAPP_URL}?text=`;
    await expect(this.whatsappLink).toHaveAttribute(
      'href',
      new RegExp(
        `^${this.escapeForRegExp(expectedMessage)}.*${this.escapeForRegExp(encodeURIComponent(model))}`,
      ),
    );
    await expect(this.callLink).toHaveAttribute('href', PHONE_HREF);
    await expect(this.sendEmailButton).toBeVisible();
  }

  async close() {
    await this.closeButton.click();
  }

  /**
   * Opens the in-modal email form and takes over the globally blocked EmailJS route, so the
   * request can be inspected instead of only aborted. Nothing leaves the browser either way.
   */
  async openEmailForm() {
    this.sentInquiries = [];
    await this.page.route(EMAILJS_URL_PATTERN, async (route) => {
      this.sentInquiries.push(route.request().postDataJSON() as OrderInquiry);
      await route.fulfill({ status: 200, body: 'OK' });
    });
    await this.sendEmailButton.click();
    await expect(this.submitInquiryButton).toBeVisible();
  }

  async verifyEmailFormAsksForContactDetails(model: string) {
    await expect(this.nameInput).toBeEmpty();
    await expect(this.emailInput).toBeEmpty();
    await expect(this.messageInput).toHaveValue(new RegExp(this.escapeForRegExp(model)));
    await expect(this.submitInquiryButton).toBeEnabled();
  }

  async sendOrderInquiry() {
    await this.nameInput.fill(ORDER_INQUIRY_NAME);
    await this.emailInput.fill(ORDER_INQUIRY_EMAIL);
    await this.phoneInput.fill(ORDER_INQUIRY_PHONE);
    await this.submitInquiryButton.click();
    // The site shows this only after the send resolves, so it is also the wait for the request.
    await expect(this.successMessage).toBeVisible();
  }

  async verifyInquiryWasSentFor(model: string) {
    const studioInquiry = this.sentInquiries.find(
      (inquiry) => inquiry.template_params?.product_name,
    );
    expect(studioInquiry, 'no order inquiry carrying a product name was sent').toBeDefined();
    expect(studioInquiry?.template_params?.product_name).toContain(model);
    expect(studioInquiry?.template_params?.reply_to).toBe(ORDER_INQUIRY_EMAIL);
    expect(studioInquiry?.template_params?.product_url).toContain(`${PRODUCTS}/`);
  }

  async verifyNoInquiryWasSent() {
    // A negative assertion has to give the page a chance to prove it wrong. The route handler
    // fires the moment a request starts, and a request that got through would show the success
    // message, so wait for both the channel list to be back and that message to stay absent
    // before reading what was captured.
    await expect(this.whatsappLink).toBeVisible();
    await expect(this.successMessage).toBeHidden();
    expect(this.sentInquiries).toHaveLength(0);
  }

  async goBackToOrderChannels() {
    await this.backButton.click();
  }
}
