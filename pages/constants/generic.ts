export const ANALYTICS_URL_PATTERN = /clarity\.ms|google-analytics\.com|googletagmanager\.com/;
export const EMAILJS_URL_PATTERN = /emailjs\.com/;
// The newsletter modal posts to this same-origin endpoint, which is a live function on
// production (GET answers 405 JSON). Blocked globally so no test can ever add a real subscriber.
export const SUBSCRIBE_URL_PATTERN = /\/api\/subscribe/;

// Contact channels, shared by the contact page, the footer and the quiz order options
export const PHONE_HREF = 'tel:+381655107517';
export const EMAIL_ADDRESS = 'info@eye4artstudio.com';
export const EMAIL_HREF = `mailto:${EMAIL_ADDRESS}`;
export const WHATSAPP_URL = 'https://wa.me/381655107517';
export const INSTAGRAM_URL = 'https://instagram.com/eye4art_studio';
export const FACEBOOK_URL = 'https://www.facebook.com/profile.php?id=61588624504665';

// Details the order form is filled with. The request is always intercepted, so these never
// reach the studio — see OrderModal.openEmailForm and the global EmailJS block in the fixture.
export const ORDER_INQUIRY_NAME = 'Playwright Test';
export const ORDER_INQUIRY_EMAIL = 'playwright-test@example.com';
export const ORDER_INQUIRY_PHONE = '+381600000000';
