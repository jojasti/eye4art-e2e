# Test plan — eye4artstudio.com

Re-audited against the live production site with Playwright MCP on **2026-12-22**.
This revision replaces the September implementation plan (that work is done and merged); it is now
a **gap audit**: what the suite covers, what is outdated, and what is missing, ordered by business
priority.

Routes live today: `/`, `/about`, `/products`, `/products/<category>` (×5 — three in the
navigation, two reachable only by URL), `/blog`, `/blog/<post>` (×15), `/contact`.

Legend: **critical** = ordering and contact (money- or lead-impacting). **high** = funnel and
navigation integrity. **normal** = content/brand, low business risk.

Changes the owner confirmed as intentional (not bugs, not findings):

- retro-lamps and side-tables are hidden
- the "Nazad na proizvode" link was replaced by category tabs
- the contact email is `info@eye4artstudio.com`
- the "Police i stalci za ploče" (`record-storage`) category was added

---

## 0. Safety: one real gap to close before any new form work

`fixtures/fixtures.ts` aborts only two patterns: `ANALYTICS_URL_PATTERN` and
`EMAILJS_URL_PATTERN` (`/emailjs\.com/`).

Verified on the live bundle:

| Form                         | Submits to                                                      | Blocked today?             |
| ---------------------------- | --------------------------------------------------------------- | -------------------------- |
| Contact page form            | EmailJS                                                         | **yes**, globally          |
| Order modal email form (new) | EmailJS (`service_eo9yyzt` + auto-reply `template_rxf47y7`)     | **yes**, globally          |
| Newsletter modal (new)       | `POST /api/subscribe` — **same origin**, a real Vercel function | **no — nothing blocks it** |

`GET /api/subscribe` answers `405 application/json`, so the endpoint is real and live. A single
careless click in a newsletter test would write a real subscriber on production.

**Action, before any newsletter scenario:** add `SUBSCRIBE_URL_PATTERN = /\/api\/subscribe/` to
`pages/constants/generic.ts` and abort it in the global fixture next to the other two. Cheap, and
it makes the newsletter batch safe by construction rather than by care.

The product **like** button (`🤍`) is safe: it writes only `localStorage`
(`product-likes-v2`, `product-liked-v2`) over a hardcoded baseline, with no network call at all.
Tests may click it, but must never assert a specific count.

---

## 1. What the suite covers today, and still correctly

All of the following were re-verified against the live DOM on 2026-12-22 and still match:

| Feature file             | Still valid                                                                                                                               |
| ------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------- |
| `contact.feature`        | Headings, all four form fields + labels + send button, phone/email/Instagram/Facebook hrefs, `info@eye4artstudio.com`, reviews link       |
| `footer.feature`         | Contact hrefs, WhatsApp floater, the three footer headings, all five quick links, the three static texts                                  |
| `navigation.feature`     | All five menu items, RS/EN switch (`RS - Srpski` / `EN - English` accessible names), English headings                                     |
| `about.feature`          | `DIZAJNIRANO DA TRAJE...` H1 and the three value headings                                                                                 |
| `blog.feature`           | Index lists posts, first post opens, `Nazad na blog`                                                                                      |
| `home.feature`           | Title, `Svi proizvodi`, `Pogledaj sve modele`, reviews rating 5.0 + quote/author                                                          |
| `seo.feature`            | Title, canonical, one meta description, og:title, og:description on all nine listed pages                                                 |
| `http-responses.feature` | robots.txt, sitemap.xml, every sitemap URL returns 200 with its own canonical                                                             |
| `category.feature`       | Category headings, product grid, order-button enabled/disabled, stock status, category tabs, quiz entry point, materials/dimensions/price |

Locator design still holds up: `findProductByModel`'s anchored regex
`` `${model}(\s+[-–—]|$)` `` already protects the new collisions it would otherwise hit —
"Industrial Deck" vs "Industrial Deck XL", "Vertical Vibe" vs "Vertical Vibe Glass",
"VISOKI STALCI ZA ZVUČNIKE" vs "...V2". `ALLOWED_STOCK_STATUS` still matches: the uppercase
on screen is CSS `text-transform`, the DOM text is still `✓ Na stanju — spremno za isporuku` and
`Izrada 5-7 radnih dana`.

---

## 2. Outdated — fix these first, they describe a site that no longer exists

### 2.1 Product lists are stale (the biggest gap)

| Category            | Products on the site | Products in `category.feature` | Missing                                                                                                                                                                                                                             |
| ------------------- | -------------------- | ------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `turntable-shelves` | **9**                | 7                              | **Industrial Deck XL** (310€), **Long Play** (470€)                                                                                                                                                                                 |
| `record-storage`    | **4**                | 1 (Flip Box only)              | **Record Bar** (340€), **Record Box** (160€), **Record Stand** (195€)                                                                                                                                                               |
| `audio-equipment`   | **13**               | 8                              | VISOKI METALNI STALAK ZA ZVUČNIKE SA PODESIVIM STOPICAMA, NIZAK METALNI STALAK ZA ZVUČNIKE SA NAGIBOM I ŠILJCIMA, STALAK SA DEBELOM HRASTOVOM PLOČOM, NIZAK STALAK ZA PODNE ZVUČNIKE PUNJEN KVARCNIM PESKOM, STALAK ZA KEF ZVUČNIKE |

None of the eight already-tested audio-equipment names have been renamed or removed — this is
purely missing rows, not broken ones. Ten new products are shipping with no order-button
coverage at all.

Also: **Groove Cube is now 230€, not 250€.** No test asserts price values, so nothing fails, but
the old plan's notes were stale.

### 2.2 `record-storage` is a second-class citizen in the suite

The category exists on the site, is in the main navigation, the products index, the home grid, the
footer and the category tabs — but in the suite it appears only as one Examples row for Flip Box
and as a tab-navigation target. Missing everywhere else:

- `category.feature`: no row in "category shows products", no row in "every product shows an allowed stock status", no materials/dimensions/price rows
- `products.feature`: not in either Scenario Outline (site shows 3 categories, tests check 2)
- `home.feature`: not in the products-grid outline (site shows 3, tests check 2)
- `footer.feature`: not in the footer category-link outline (footer has 3, tests check 2)
- `pages/constants/links.ts`: **no `RECORD_STORAGE` constant** — the feature file hardcodes the slug

### 2.3 Section 10 of the old plan (the quiz) describes a quiz that no longer exists

The old plan documents a **six**-question quiz and 729 answer combinations. The live quiz has
**three** questions and is adaptive — it can finish after two. Fully re-mapped below in §4.3.

### 2.4 `FINDINGS.md` needs updating — two items are fixed

Re-checked in English mode (`localStorage["eye4art-lang"] = "en"`):

- Finding #7, contact page: the phone label now reads **"PHONE"** — **fixed**
- Finding #7, home page: the reviews link now reads **"All reviews on Google"** — **fixed**
- Finding #7, blog: still shows `Čitaj više`, `min čitanja` and Serbian Cyrillic dates in English
  mode — **still open**, and plausibly intentional (the posts themselves are Serbian-only)
- Finding #5, footer labels: the new `record-storage` footer label "Police i stalci za ploče" **does**
  match its page heading. The other three mismatches are unchanged and stay by owner decision

### 2.5 The hidden categories are hidden, not gone — a decision is needed

`retro-lamps` and `side-tables` were commented out of every feature file in #32. But on the live
site both are **fully alive**:

- Both return `200` with their own correct canonical, and both are **still in `sitemap.xml`**
- `/products/retro-lamps` → "Retro lampe i lusteri", **5 products**, all with working `PORUČI` buttons
- `/products/side-tables` → "Pomoćni stočići", **4 products** — and it has **gained a new one,
  `FLOATING BOX`**, since the tests were disabled

So "hidden" means removed from the navigation (home grid, products index, footer, category tabs),
not unpublished. They are still indexable, still linkable, still orderable — and still being
updated.

**Decided 2026-12-22: no product tests for either category.** Hiding them was deliberate and they
are not coming back, so the commented-out rows stay commented out. This section is kept as a
record of what "hidden" means on this site, not as an open question.

---

## 3. Missing — critical. Ordering and contact.

### 3.1 The order modal is the site's only checkout, and no test ever opens it

Clicking `PORUČI` on any card opens a modal headed **"Kako želiš da naručiš?"** showing the
product name and three channels:

| Channel         | Element  | Target                                                               |
| --------------- | -------- | -------------------------------------------------------------------- |
| WhatsApp poruka | `<a>`    | `https://wa.me/381655107517?text=Zdravo!%20Zanima%20me%20<PRODUCT>.` |
| Pozovi nas      | `<a>`    | `tel:+381655107517`                                                  |
| Pošalji email   | `button` | opens an in-modal form (EmailJS — globally blocked)                  |

Every existing test stops at `toBeEnabled()` on the `PORUČI` button. Nothing checks that clicking
it actually opens the modal, that the modal names the right product, or that the WhatsApp link
carries the right product name. A wrong phone number, a broken link or a modal that names the
wrong model loses the order at the exact moment of purchase.

The modal carries **no `role="dialog"`, no `aria-modal` and no `data-testid`** — scope it by its
`Kako želiš da naručiš?` heading. (Contrast with the 3D dialog in §4.1, which does it properly.)

| #   | Scenario                                                   | Checks                                                                                        | Priority                 |
| --- | ---------------------------------------------------------- | --------------------------------------------------------------------------------------------- | ------------------------ |
| 1   | `PORUČI` on `<model>` opens the order modal for that model | Modal heading is shown and the modal names `<model>`                                          | **critical** `@critical` |
| 2   | The order modal offers all three channels for `<model>`    | WhatsApp href carries `<model>`, phone href is `tel:+381655107517`, the email button is shown | **critical** `@critical` |
| 3   | The order modal closes                                     | `Zatvori` hides it; the card's `PORUČI` is still enabled afterwards                           | high                     |
| 4   | The disabled "The Master Stack" opens no order modal       | Clicking the disabled button leaves the modal absent                                          | high                     |

Covering one model per category (3 rows) is enough for #1/#2 — the modal is one shared component.

### 3.2 The order email form — **needs your explicit OK**

"Pošalji email" reveals a second contact form inside the modal: `from_name`, `reply_to`,
`phone` (optional), and a `message` **prefilled with `Zdravo! Zanima me <PRODUCT>.`**, plus
`Pošalji upit` / `Nazad`.

It sends through EmailJS, so the global block already makes it safe. But CLAUDE.md says not to
start the contact-form batch without your explicit OK, and this is a contact form — so it is
parked here rather than planned in.

| #   | Scenario                                                  | Checks                                                                              | Priority                 |
| --- | --------------------------------------------------------- | ----------------------------------------------------------------------------------- | ------------------------ |
| 5   | The order form is prefilled with the product name         | The message field contains `Zanima me <model>`; name/email are required and empty   | **critical** `@critical` |
| 6   | Submitting the order form sends the product to the studio | With `page.route` on EmailJS, assert the intercepted payload carries `product_name` | **critical** `@critical` |
| 7   | `Nazad` returns to the three channels without sending     | The channel list is back and no request was made                                    | high                     |

### 3.3 The newsletter modal — approved, mocked only; §0 goes in first

`📩 Prijavi se na newsletter` appears on **every** category page (including the hidden two) and
opens a one-field email signup posting to `POST /api/subscribe`.

An earlier revision of this plan claimed the `Ne zanima me` button could submit the form. That
was **wrong and has been withdrawn** — the button sits outside the `<form>` and cannot submit it
(see §7.4). Scenario #9 below survives only as a cheap regression guard, not as a defect.

| #   | Scenario                                             | Checks                                                                       | Priority |
| --- | ---------------------------------------------------- | ---------------------------------------------------------------------------- | -------- |
| 8   | The newsletter modal opens and offers an email field | Modal text, the required email field, `PRIJAVI SE` and `Ne zanima me`        | high     |
| 9   | Dismissing the newsletter sends nothing              | Fill the email, click `Ne zanima me`, assert **no** `/api/subscribe` request | normal   |
| 10  | Subscribing posts the email once                     | With a mocked route, assert one POST carrying the typed email                | high     |

If #9 ever fails, that is a real regression and becomes a `FINDINGS.md` entry with an `@fixme`
scenario — not a changed expectation.

---

## 4. Missing — high. The new features you asked about.

### 4.1 The 3D / AR button ("Vidi u svojoj sobi")

Present on **8 of the 9** turntable-shelves cards — not on the discontinued The Master Stack —
and on **no other category** (verified: 0 on record-storage, 0 on audio-equipment).

It renders two variants, switched purely by CSS:

| Pointer                            | Element                                                       | Behaviour         |
| ---------------------------------- | ------------------------------------------------------------- | ----------------- |
| fine (desktop, `chromium` project) | `<button>` — the `<a>` wrapper is `hidden`                    | Opens a QR dialog |
| coarse (touch, `mobile-safari`)    | `<a rel="ar" href="/3d/<model>.usdz#allowsContentScaling=0">` | iOS AR Quick Look |

The QR dialog is the one well-built modal on the site: `role="dialog"`, `aria-modal="true"`,
`aria-label="Vidi policu u svojoj sobi"`, a `Zatvori` button, four numbered steps, and a
**per-product** QR image `/3d/qr-<model>.png`.

Because the two variants are `pointer`-gated and the suite runs both a desktop and an iPhone 14
project, these scenarios must not assume one variant. Cleanest split: assert the QR dialog in a
desktop-only scenario and the `rel="ar"` href in a mobile-only one, rather than branching inside a
step (CLAUDE.md: no `if` in tests).

All 16 assets were verified live and serve correctly:
8 × `.usdz` as `model/vnd.usdz+zip` (159–374 KB) and 8 × `qr-*.png` as `image/png`.

| #   | Scenario                                                  | Checks                                                                            | Priority |
| --- | --------------------------------------------------------- | --------------------------------------------------------------------------------- | -------- |
| 11  | `<model>` offers the 3D view                              | The button/link is shown on each of the 8 models                                  | high     |
| 12  | The 3D button opens the QR dialog for `<model>` (desktop) | Dialog by role+name, its four steps, and the QR image src is `/3d/qr-<model>.png` | high     |
| 13  | The QR dialog closes                                      | `Zatvori` hides it                                                                | normal   |
| 14  | `<model>` links to its own AR model (touch)               | `a[rel=ar]` href is `/3d/<model>.usdz#allowsContentScaling=0`                     | high     |
| 15  | The discontinued model offers no 3D view                  | No 3D button/link on The Master Stack                                             | normal   |
| 16  | Every 3D asset is really served (`@api`)                  | All 8 `.usdz` → 200 `model/vnd.usdz+zip`; all 8 QR PNGs → 200 `image/png`         | high     |

#16 is the highest-value one here: a missing `.usdz` breaks AR silently — the button still looks
fine and the failure happens on the buyer's phone, where you would never see it.

### 4.2 The `record-storage` category, end to end

Everything in §2.2, plus what is specific to this category: all four products carry a price
(unlike audio-equipment), all four show dimensions and materials, Flip Box is `✓ Na stanju` while
the other three are `Izrada 5-7 radnih dana`, and the category offers **no quiz and no 3D**.

| #   | Scenario                                                      | Checks                                                               | Priority                 |
| --- | ------------------------------------------------------------- | -------------------------------------------------------------------- | ------------------------ |
| 17  | Order button is enabled for `<model>`                         | 4 new rows: Record Bar, Flip Box, Record Box, Record Stand           | **critical** `@critical` |
| 18  | The category shows its products and heading                   | One row in the existing outline                                      | high                     |
| 19  | Every product shows an allowed stock status                   | One row in the existing outline                                      | high                     |
| 20  | Price, dimensions and materials are shown for `<model>`       | All four models carry all three                                      | high                     |
| 21  | The category is reachable from products index / home / footer | One row each in `products.feature`, `home.feature`, `footer.feature` | **critical** `@critical` |

### 4.3 The quiz, re-mapped

Reached only from `/products/turntable-shelves`. The entry-point check in `category.feature`
still passes; everything below is new. Walked on the live page — nothing invented.

**Three questions, adaptive.** The counter reads `Pitanje N od 3`, but two answer paths skip
question 3 and go straight to the result:

| #   | Question                    | Answers                                                                                                                                                   |
| --- | --------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Šta stavljaš na policu?     | Gramofon i ploče / Gramofon, ploče i pojačalo ili risiver / Gramofon, ploče, pojačalo i risiver (ili više)                                                |
| 2   | Koliko mesta imaš u širinu? | Već imam komodu, treba mi samo postolje / Do 60 cm / Do 100 cm / Do 120 cm / 170 cm i više                                                                |
| 3   | Kakav stil ti se sviđa?     | Industrijski, crni metal, da se vidi da je zavareno / Da se primeti, boja i karakter / Toplo drvo, vintage, dezen biram sam / Ploče iza stakla, kao izlog |

Question 1 has no `← Nazad`; questions 2 and 3 do. `Zatvori` closes and resets.
Result screen: `Naš predlog za tebe`, model, price, a rationale paragraph, then
`Pogledaj model →` / `PORUČI odmah` / `Ponovi quiz` / `Zatvori`.

All 60 combinations walked. **Eight** models reachable; the discontinued **The Master Stack is
never recommended** — the old rule still holds and is still worth pinning.

The two short-circuit paths (two questions, no style question):

| Q1                                  | Q2              | → Result                    |
| ----------------------------------- | --------------- | --------------------------- |
| any                                 | Već imam komodu | **Turntable Stand** 85€     |
| Gramofon, ploče, pojačalo i risiver | Do 120 cm       | **Industrial Deck XL** 310€ |
| Gramofon, ploče, pojačalo i risiver | 170 cm i više   | **Long Play** 470€          |

The width rule still holds and is still the commercially important one: **Spin & Store is never
recommended for "Do 60 cm"** — it appears only from "Do 100 cm" upward. Recommending a 90 cm shelf
for a narrow gap produces a return, not a sale.

| #   | Scenario                                                     | Checks                                                                          | Priority                 |
| --- | ------------------------------------------------------------ | ------------------------------------------------------------------------------- | ------------------------ |
| 22  | The quiz asks its questions with their answers               | All three questions, their counters and every answer button                     | high                     |
| 23  | The quiz recommends `<recommendedModel>`                     | One verified path per reachable model, asserting the model name and a price     | **critical** `@critical` |
| 24  | A narrow space is never sent to the 90 cm Spin & Store       | Every "Do 60 cm" path, asserting the result is not Spin & Store                 | **critical** `@critical` |
| 25  | A wide space does reach Spin & Store                         | Keeps #24 honest                                                                | **critical** `@critical` |
| 26  | The quiz never recommends the discontinued model             | No path yields The Master Stack                                                 | high                     |
| 27  | `<shortPath>` finishes after two questions                   | The three short-circuit paths land on the result with no style question         | high                     |
| 28  | `PORUČI odmah` offers the real order channels                | The order modal names the recommended model and carries it in the WhatsApp link | **critical** `@critical` |
| 29  | `Pogledaj model →` lands on an orderable card                | The modal closes, the card is in the viewport, its `PORUČI` is enabled          | **critical** `@critical` |
| 30  | Back, close-and-reopen, and `Ponovi quiz` all reset properly | Funnel integrity                                                                | normal                   |

Not tested, per CLAUDE.md: the rationale paragraph (marketing copy), exact prices, the scroll
animation (#29 uses `toBeInViewport`, not an animation assertion).

### 4.4 Deep links and the home page teaser

Every product card now carries a stable id (`s2`–`s11`), and the share button builds
`https://www.eye4artstudio.com/products/<category>#<id>`. The home page hero teaser links to
`/products/turntable-shelves#s<N>` — but **which product it features rotates between loads**
(seen as both `#s4` Industrial Deck and `#s6` Vertical Vibe Glass). Assert the shape of the link
and that it lands on a product card, never a specific model.

| #   | Scenario                                                  | Checks                                           | Priority |
| --- | --------------------------------------------------------- | ------------------------------------------------ | -------- |
| 31  | A product deep link opens its card                        | `#s2` → the Spin & Store card is in the viewport | high     |
| 32  | The home teaser links into the turntable-shelves category | Href matches `/products/turntable-shelves#s\d+`  | normal   |

### 4.5 Category tabs: the active tab

The current category renders as `<span aria-current="page">`, not a link — so a visitor cannot
click the tab they are already on. Worth one cheap scenario; it also guards the tab list itself.

| #   | Scenario                                             | Checks                                                                    | Priority |
| --- | ---------------------------------------------------- | ------------------------------------------------------------------------- | -------- |
| 33  | The current category tab is marked and is not a link | `aria-current="page"` on the current name; the tabs link to the other two | normal   |

---

## 5. Missing — normal

| #   | Scenario                                             | Where                | Checks                                                                                                                | Priority |
| --- | ---------------------------------------------------- | -------------------- | --------------------------------------------------------------------------------------------------------------------- | -------- |
| 34  | Share offers a copy-link option for `<model>`        | category             | `↗ Preporuči prijatelju` opens the share dialog with the card's own deep link                                         | normal   |
| 35  | Every card shows a like control                      | category             | The control renders on every card. **Never assert a count** (localStorage-backed)                                     | normal   |
| 36  | The section dots jump to their sections              | home                 | 7 dots (`hero`, `police`, `proizvodi`, `onama`, `proces`, `recenzije`, `footer`)                                      | normal   |
| 37  | The footer links to the Google preferred-source page | footer               | Href + the image alt that gives it its accessible name                                                                | normal   |
| 38  | The new UI is translated                             | navigation (English) | `ORDER`, `See it in your room`, `take the quiz`, `✓ In stock — ready to ship`, and the nav label `Product categories` | normal   |

On #38: the new features **are** fully translated, including the quiz and the 3D button — this is
not a repeat of finding #7. Note that `CategoryPage` locates the tab nav by the Serbian
`Kategorije proizvoda`, which becomes `Product categories` in English; an English category
scenario needs that parameterised.

Deliberately **not** planned: the rotating review carousel on the category pages (CLAUDE.md —
check content exists, not that it changes); blog post ordering (the index is not strictly
reverse-chronological after the first few posts, which looks like deliberate curation rather than
a bug — flagged as a question, not a scenario).

---

## 6. Summary

| Bucket                 | Count | What                                                                                                  |
| ---------------------- | ----- | ----------------------------------------------------------------------------------------------------- |
| Outdated, must fix     | 5     | Stale product lists (10 products), record-storage gaps, the quiz section, FINDINGS, hidden categories |
| Missing — **critical** | 10    | Order modal (#1, #2), order form (#5, #6), record-storage (#17, #21), quiz (#23, #24, #25, #28, #29)  |
| Missing — high         | 15    | 3D/AR, record-storage coverage, quiz structure, deep links                                            |
| Missing — normal       | 12    | Share, likes, section dots, preferred-source badge, English of the new UI                             |

New page objects: `OrderModal.ts` (shared by category and quiz — decided, see §7.3),
`QuizPage.ts`, `NewsletterModal.ts`, `ArViewer.ts`.

Constants to add: `RECORD_STORAGE` in `links.ts`; `SUBSCRIBE_URL_PATTERN` in `generic.ts` (blocked
globally, §0).

## 7. Decisions taken (owner, 2026-12-22)

1. **retro-lamps and side-tables: no product tests.** They are hidden on purpose and are not
   coming back. The commented-out rows stay commented out. They keep only the coverage they get
   for free from `http-responses.feature` (every sitemap URL returns 200 with its own canonical).
2. **Forms: approved, mocked only.** Both the order email form and the newsletter may be tested,
   but **no real request may ever leave**. The global `/api/subscribe` block goes into the fixture
   **first** and must be proven to work before a single newsletter scenario is written.
3. **Shared components get their own page object.** `OrderModal.ts` is shared by
   `category.feature` and `quiz.feature`; locators are not duplicated. `CLAUDE.md` updated to
   allow this.
4. **The newsletter "Ne zanima me" finding was wrong and has been removed.** Verified against the
   live DOM: the button is outside the `<form>` (`button.form === null`,
   `closest('form') === false`, and the form holds exactly one button), matching
   `src/pages/CategoryDetail.tsx` in the site repo, where it sits after `</form>`. The original
   reasoning mistook `button.type === "submit"` — the default for any `<button>` with no `type`
   attribute, in a form or not — for proof that it submits the form.

## 8. Batch order, as agreed

1. **`category.feature` — the order modal** (#1–#4) plus the order email form (#5–#7, EmailJS
   mocked). ← **this batch**
2. **`category.feature` — the 10 missing products** (§2.1) and the rest of record-storage
   (#17–#21).
3. Quiz (#22–#30).
4. 3D/AR plus the `@api` asset check (#11–#16).
5. Deep links, tabs, share, likes (#31–#35).
6. Home, footer, English (#36–#38).
7. Newsletter (#8–#10), after the global block is in and proven.

One area per branch, stopping after each for review.
