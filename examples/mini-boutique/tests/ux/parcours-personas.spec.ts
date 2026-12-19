// Modèle de parcours joués par profil d'utilisateur (Playwright).
// Adapté à la mini boutique (copie du modèle de la skill tests-experience-automatiques).
// Lancer : npx playwright test tests/ux
// Les sélecteurs utilisent les rôles et libellés accessibles : si un test ne trouve pas un bouton
// par son nom, un lecteur d'écran ne le trouvera pas non plus.
import { test, expect, devices, type Page } from '@playwright/test';

const URL = process.env.APP_URL ?? 'http://localhost:3123'; // port de playwright.config.ts
const ETAPES_MAX = 6;          // depuis ux/taches.json
const REPONSE_MAX_MS = 400;    // seuil de Doherty

// Compte les étapes (navigations et clics) et les erreurs de console pendant un parcours.
function suivre(page: Page) {
  const s = { etapes: 0, erreurs: [] as string[] };
  page.on('console', (m) => { if (m.type() === 'error') s.erreurs.push(m.text()); });
  page.on('pageerror', (e) => s.erreurs.push(e.message));
  return s;
}
async function etape(s: { etapes: number }, action: () => Promise<unknown>) { s.etapes++; await action(); }

// La tâche principale, écrite une fois et jouée par chaque profil.
async function commander(page: Page, s: { etapes: number }) {
  await etape(s, () => page.goto(URL));
  await etape(s, () => page.getByRole('button', { name: /ajouter au panier/i }).first().click());
  // Le total doit être visible AVANT l'étape de paiement (utilisateur méfiant).
  await expect(page.getByText(/total/i).first()).toBeVisible();
  await etape(s, () => page.getByRole('button', { name: /payer/i }).click());
  await etape(s, () => page.getByRole('button', { name: /approuver/i }).click());
  await expect(page.getByText(/paiement confirmé/i)).toBeVisible();
}

test.describe('pressé, petit écran (320 px)', () => {
  test.use({ viewport: { width: 320, height: 640 }, hasTouch: true, isMobile: true });
  test('tâche principale en peu d\'étapes, sans erreur ni défilement horizontal', async ({ page }) => {
    const s = suivre(page);
    await commander(page, s);
    expect(s.etapes).toBeLessThanOrEqual(ETAPES_MAX);
    expect(s.erreurs).toEqual([]);
    const debord = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    expect(debord).toBe(false);
  });
});

// Un appareil complet ne peut pas être utilisé dans un groupe : on retire le type de navigateur.
const { defaultBrowserType: _navigateur, ...pixel7 } = devices['Pixel 7'];

test.describe('téléphone courant', () => {
  test.use(pixel7);
  test('cibles tactiles d\'au moins 44 px', async ({ page }) => {
    await page.goto(URL);
    const petites = await page.$$eval('button, a, [role="button"], input, select', (els) =>
      els.filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && (r.width < 44 || r.height < 44); })
        .map((e) => (e.textContent || e.getAttribute('aria-label') || e.tagName).trim().slice(0, 40)));
    expect(petites, 'cibles trop petites').toEqual([]);
  });
});

test.describe('réseau lent (Chromium)', () => {
  test('retour visuel rapide malgré la latence', async ({ page, browserName }) => {
    test.skip(browserName !== 'chromium', 'limitation réseau via le protocole Chromium');
    const cdp = await page.context().newCDPSession(page);
    await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 400, downloadThroughput: 50_000, uploadThroughput: 25_000 });
    const debut = Date.now();
    await page.goto(URL, { waitUntil: 'domcontentloaded' });
    await expect(page.locator('h1')).toBeVisible({ timeout: 10_000 });
    console.log(`premier titre visible après ${Date.now() - debut} ms sur réseau lent`);
    const t0 = Date.now();
    await page.getByRole('button', { name: /ajouter au panier/i }).first().click();
    await expect(page.getByRole('status')).not.toBeEmpty();
    expect(Date.now() - t0).toBeLessThan(REPONSE_MAX_MS * 3); // marge pour le réseau simulé
  });
});

test.describe('clavier seul', () => {
  test('le bouton principal est atteignable à la touche Tab avec un focus visible', async ({ page }) => {
    await page.goto(URL);
    await page.getByRole('button', { name: /ajouter au panier/i }).first().waitFor(); // contenu chargé
    let trouve = false;
    for (let i = 0; i < 25 && !trouve; i++) {
      await page.keyboard.press('Tab');
      trouve = await page.evaluate(() => /ajouter au panier/i.test(document.activeElement?.textContent || ''));
    }
    expect(trouve).toBe(true);
    // Le style de focus est appliqué de façon asynchrone : on le vérifie plusieurs fois avant de conclure.
    await expect.poll(() => page.evaluate(() => {
      const el = document.activeElement as Element;
      const st = getComputedStyle(el);
      return el.matches(':focus-visible') && (st.outlineStyle !== 'none' || st.boxShadow !== 'none');
    }), { message: 'focus visible', timeout: 2000 }).toBe(true);
  });
});

test.describe('mouvement réduit et couleurs forcées', () => {
  test.use({ reducedMotion: 'reduce', forcedColors: 'active' });
  test('la tâche reste faisable', async ({ page }) => {
    const s = suivre(page);
    await commander(page, s);
  });
});

test.describe('langue et formats', () => {
  test.use({ locale: 'fr-CG', timezoneId: 'Africa/Brazzaville' });
  test('montants affichés avec la devise', async ({ page }) => {
    await page.goto(URL);
    await expect(page.getByText(/XAF|FCFA/).first()).toBeVisible();
  });
});

test('pas de demande de notification au premier lancement', async ({ page }) => {
  await page.addInitScript(() => {
    (window as any).__demandes = 0;
    if ('Notification' in window) {
      const orig = Notification.requestPermission.bind(Notification);
      Notification.requestPermission = (...a: any[]) => { (window as any).__demandes++; return orig(...a); };
    }
  });
  await page.goto(URL);
  await page.waitForTimeout(1500);
  expect(await page.evaluate(() => (window as any).__demandes)).toBe(0);
});
