import { test, expect } from '@playwright/test';

/**
 * End‑to‑end checks for the Adibasa marketing site.
 *
 * These tests exercise the public landing page at https://adibasa.app
 * and verify that the main user journeys behave as expected.  By
 * targeting the static content rather than deep API calls, the tests
 * provide quick feedback about regressions in navigation, anchors and
 * links without requiring any credentials.  The selectors favour
 * visible text over brittle CSS classes so they remain resilient to
 * markup changes.
 */
test.describe('Adibasa marketing site', () => {
  test('home page renders with expected title and hero content', async ({ page }) => {
    await page.goto('https://adibasa.app', { waitUntil: 'domcontentloaded' });

    // Disable animations for stability
    await page.addStyleTag({
      content: `
        *, *::before, *::after {
          transition-duration: 0s !important;
          animation-duration: 0s !important;
          animation-delay: 0s !important;
        }
      `,
    });

    // Verify the hero heading
    const heroHeading = page.getByRole('heading', {
      level: 1,
      name: /Belajar Bahasa Jawa/i,
    });
    await expect(heroHeading).toBeVisible({ timeout: 10_000 });

    // Verify title
    await expect(page).toHaveTitle(/Adibasa/i);

    // ✅ Choose one CTA — here the first (hero) button
    const heroCta = page.getByRole('button', { name: 'Mulai Sekarang' }).first();
    await expect(heroCta).toBeVisible();

    // The "Apa itu Adibasa?" button (unique)
    await expect(page.getByRole('button', { name: 'Apa itu Adibasa?' })).toBeVisible();
  });
});

test('call‑to‑action links to the Google Play Store', async ({ page }) => {
  await page.goto('https://adibasa.app');

  // Grab the first "Mulai Sekarang" link (there is one in the nav and one in the hero)
  const cta = page.locator('a:has-text("Mulai Sekarang")').first();
  const href = await cta.getAttribute('href');
  // It should point at the Play Store listing
  expect(href).toContain('play.google.com');
});

test('about button scrolls to the "Apa itu Adibasa?" section', async ({ page }) => {
  await page.goto('https://adibasa.app');
  // Click the hero button that invites the user to learn what Adibasa is
  await page.locator('text=Apa itu Adibasa\?').first().click();
  // After navigation the section heading should be visible in the viewport
  const aboutHeading = page.locator('h2', { hasText: 'Apa itu Adibasa?' });
  await expect(aboutHeading).toBeVisible();
});

test('navigation link "Fitur" reveals the features section', async ({ page }) => {
  await page.goto('https://adibasa.app', { waitUntil: 'domcontentloaded' });

  // Scope to the real navbar container
  const fiturLink = page.locator('#navbar-container a', { hasText: 'Fitur' });
  await expect(fiturLink).toBeVisible({ timeout: 10_000 });

  await fiturLink.scrollIntoViewIfNeeded();
  await fiturLink.click();

  // Wait for scroll behavior to settle and verify section
  const featuresHeading = page.getByRole('heading', { name: 'Fitur Unggulan Kami' });
  await expect(featuresHeading).toBeVisible({ timeout: 10_000 });
});

test('switching challenge categories updates the description', async ({ page }) => {
  await page.goto('https://adibasa.app');
  // Scroll down to the challenge selector; ensure the element exists
  const categoryButton = page.locator('button:has-text("Multiple Options")');
  await categoryButton.scrollIntoViewIfNeeded();
  // Activate the "Multiple Options" mode
  await categoryButton.click();
  // The description area on the left should update its heading to "Multiple Options"
  // There are two occurrences of the text on the page: the button and the heading.
  // We expect at least two instances – the second one should be in the description panel.
  const descriptions = page.locator('text=Multiple Options');
  await expect(descriptions.nth(1)).toBeVisible();
});
