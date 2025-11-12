import { test, expect, Page } from '@playwright/test';

const ADIBASA_URL = 'https://adibasa.app';

async function visitLanding(page: Page) {
  await page.goto(ADIBASA_URL, { waitUntil: 'domcontentloaded' });
  await disableAnimations(page);
}

async function disableAnimations(page: Page) {
  await page.addStyleTag({
    content: `
      *, *::before, *::after {
        transition-duration: 0s !important;
        animation-duration: 0s !important;
        animation-delay: 0s !important;
      }
    `,
  });
}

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
    await visitLanding(page);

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
  await visitLanding(page);

  // Grab the first "Mulai Sekarang" link (there is one in the nav and one in the hero)
  const cta = page.locator('a:has-text("Mulai Sekarang")').first();
  const href = await cta.getAttribute('href');
  // It should point at the Play Store listing
  expect(href).toContain('play.google.com');
});

test('about button scrolls to the "Apa itu Adibasa?" section', async ({ page }) => {
  await visitLanding(page);
  // Click the hero button that invites the user to learn what Adibasa is
  await page.locator('text=Apa itu Adibasa\?').first().click();
  // After navigation the section heading should be visible in the viewport
  const aboutHeading = page.locator('h2', { hasText: 'Apa itu Adibasa?' });
  await expect(aboutHeading).toBeVisible();
});

test('navigation link "Fitur" reveals the features section', async ({ page }) => {
  await visitLanding(page);

  // Scope to the real navbar container
  const fiturLink = page.locator('#navbar-container a', { hasText: 'Fitur' });
  await expect(fiturLink).toBeVisible({ timeout: 10_000 });

  await fiturLink.scrollIntoViewIfNeeded();
  await fiturLink.click();

  // Wait for scroll behavior to settle and verify section
  const featuresHeading = page.getByRole('heading', { name: 'Fitur Unggulan Kami' });
  await expect(featuresHeading).toBeVisible({ timeout: 10_000 });
});

test('feature sections highlight gamification, dictionary, and leveling strengths', async ({ page }) => {
  await visitLanding(page);

  const featureHeadings = [
    'Pembelajaran berbasis Gamifikasi',
    'Kamus Interaktif',
    'Sistem Leveling',
  ];

  for (const heading of featureHeadings) {
    const locator = page.getByRole('heading', { name: heading });
    await locator.scrollIntoViewIfNeeded();
    await expect(locator).toBeVisible({ timeout: 10_000 });
  }

  const supportingBullets = [
    'Sistem poin dan reward yang memotivasi',
    'Ribuan kosakata Bahasa Jawa',
    'Leaderboard dan kompetisi',
  ];

  for (const bullet of supportingBullets) {
    const bulletLocator = page.getByText(bullet, { exact: true }).first();
    await bulletLocator.scrollIntoViewIfNeeded();
    await expect(bulletLocator).toBeVisible();
  }
});

test('testimonials carousel surfaces multiple reviews and arrow controls', async ({ page }) => {
  await visitLanding(page);

  const testimonialsHeading = page.getByRole('heading', { name: 'Apa Kata Mereka' });
  await testimonialsHeading.scrollIntoViewIfNeeded();
  await expect(testimonialsHeading).toBeVisible({ timeout: 10_000 });

  const testimonialQuote = page.getByText(/Aplikasi ini sangat membantu saya memahami kosakata yang sulit/i);
  await expect(testimonialQuote).toBeVisible({ timeout: 10_000 });

  const slides = page.locator('.swiper-slide');
  await expect(await slides.count()).toBeGreaterThan(4);

  const nextButton = page.locator('.swiper-button-next-custom');
  const prevButton = page.locator('.swiper-button-prev-custom');
  await expect(nextButton).toBeVisible();
  await expect(prevButton).toBeVisible();

  await nextButton.click();
  await prevButton.click();
});

test('cta section reiterates the download invitation', async ({ page }) => {
  await visitLanding(page);

  const ctaHeading = page.getByRole('heading', {
    name: /Siap untuk memulai perjalanan belajar Bahasa Jawa\?/i,
  });
  await ctaHeading.scrollIntoViewIfNeeded();
  await expect(ctaHeading).toBeVisible({ timeout: 10_000 });

  const downloadLink = page.getByRole('link', { name: 'Download Sekarang' });
  await expect(downloadLink).toHaveAttribute('href', /play\.google\.com/);
  await expect(downloadLink).toBeVisible();
});

test('footer quick links jump to the advertised sections', async ({ page }) => {
  await visitLanding(page);

  const jumpLink = async (label: string, anchor: string) => {
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    const linkButton = page.getByRole('button', { name: label, exact: true }).nth(0);
    await expect(linkButton).toBeVisible();
    await linkButton.click();
    await page.waitForFunction(
      ({ id, padding }) => {
        const section = document.getElementById(id);
        if (!section) return false;
        const rect = section.getBoundingClientRect();
        return rect.top >= -padding && rect.top <= padding;
      },
      { id: anchor, padding: 140 },
    );
  };

  await jumpLink('Tentang Kami', 'tentang-kami');
  await jumpLink('Fitur', 'fitur');
  await jumpLink('Ulasan', 'ulasan');

  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await expect(page.locator('a[href*="instagram.com"]')).toHaveAttribute('href', /instagram\.com/);
  await expect(page.locator('a[href*="twitter.com"]')).toHaveAttribute('href', /twitter\.com/);
});
