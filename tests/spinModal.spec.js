// Spin ("Surprise me") modal tests: open, spin, close, view details.
// The spin pool is built from live TMDB endpoints (trending, top-rated,
// genre discovers, ...), so everything here runs on real network data.
import { test, expect } from './fixture';

const SPIN_DURATION = 3800;

// Shared step: open the spin modal, wait for the live pool, spin and let the
// reel settle. Returns the modal locator and its "View details" button.
async function spinAndSettle(page) {
  await page.getByRole('button', { name: 'Surprise me' }).click();

  const modal = page.locator('.spin-modal');
  await expect(modal).toBeVisible();

  const spinBtn = page.getByRole('button', { name: 'Spin', exact: true });
  await expect(spinBtn).toBeEnabled({ timeout: 15_000 });
  await spinBtn.click();

  // While spinning the button label flips and is disabled.
  await expect(page.getByRole('button', { name: 'Spinning...' })).toBeVisible();

  // Eventually the reel lands on a live title and the verdict appears.
  await expect(page.getByText('Your roll has landed!')).toBeVisible({
    timeout: SPIN_DURATION + 3000,
  });
  await expect(spinBtn).toBeEnabled();

  const viewDetailsBtn = modal.locator('.secondary-button', {
    hasText: 'View details',
  });
  await expect(viewDetailsBtn).toBeVisible();

  return { modal, viewDetailsBtn };
}

async function openSpinModal(page) {
  await page.getByRole('button', { name: 'Surprise me' }).click();

  const modal = page.locator('.spin-modal');
  await expect(modal).toBeVisible();
  return modal;
}

test.describe('Spin modal (live data)', () => {
  test('opens the spin modal from the "Surprise me" button once the pool loads', async ({ page }) => {
    const modal = await openSpinModal(page);
    await expect(modal.getByText('Feeling lucky?')).toBeVisible();

    // The live pool fetched from real endpoints: the reel eventually settles
    // on a concrete title card (or shows the pool error card if TMDB is
    // down, which would itself be a real signal).
    await expect(
      modal.locator('.reel-card').or(modal.locator('.spin-error')),
    ).toBeVisible({ timeout: 15_000 });
  });

  test('spin runs, then settles on a live pick with "View details"', async ({ page }) => {
    const { modal } = await spinAndSettle(page);

    // The settled pick must be a real TMDB title with a rendered eyebrow
    // ("Movie" or "TV Series").
    await expect(modal.locator('.reel-card .eyebrow')).toHaveText(
      /Movie|TV Series/,
    );
  });

  test('"View details" inside the spin modal opens the details modal for the live pick', async ({ page }) => {
    const { viewDetailsBtn } = await spinAndSettle(page);

    // Capture the live pick's title so we can assert the details modal shows
    // exactly that item.
    const pickedTitle = (
      await page.locator('.spin-modal .reel-card h3').textContent()
    )?.trim();
    expect(pickedTitle?.length).toBeGreaterThan(0);

    await viewDetailsBtn.click();

    // Spin modal closed, details modal opened for the exact live pick.
    await expect(page.locator('.spin-modal')).toHaveCount(0);
    await expect(page.locator('.modal')).toBeVisible();
    await expect(page.locator('.modal-title h2')).toHaveText(pickedTitle);
  });

  test('closes the spin modal with the X button', async ({ page }) => {
    const modal = await openSpinModal(page);

    await modal.getByRole('button', { name: 'Close', exact: true }).click();
    await expect(modal).toHaveCount(0);
  });

  test('closes the spin modal by clicking the backdrop', async ({ page }) => {
    const modal = await openSpinModal(page);

    // Clicking the backdrop (outside the .spin-modal child) should close.
    await page.locator('.modal-backdrop').click({ position: { x: 10, y: 10 } });
    await expect(modal).toHaveCount(0);
  });
});
