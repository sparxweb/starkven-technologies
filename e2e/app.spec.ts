import { test, expect } from "@playwright/test";

const PUBLIC_ROUTES = [
  "/",
  "/about",
  "/services",
  "/packages",
  "/brief",
  "/work",
  "/growth",
  "/insights",
  "/contact",
  "/faq",
  "/privacy",
  "/terms",
  "/login",
  "/signup",
  "/forgot-password",
  "/verify-email",
  "/verify-receipt",
];

test.describe("Public website rendering & console hygiene", () => {
  for (const route of PUBLIC_ROUTES) {
    test(`loads ${route} cleanly without server or console errors`, async ({ page }) => {
      const consoleErrors: string[] = [];
      page.on("console", (msg) => {
        if (msg.type() === "error") {
          consoleErrors.push(msg.text());
        }
      });
      page.on("pageerror", (err) => consoleErrors.push(err.message));

      const response = await page.goto(route, { waitUntil: "domcontentloaded" });
      expect(response?.status(), `Unexpected status for ${route}`).toBeLessThan(400);
      await expect(page.locator("body")).toBeVisible();

      // Ignore unrelated third-party/font warnings; fail on hydration/runtime errors
      const fatalErrors = consoleErrors.filter(
        (text) => !text.includes("favicon") && !text.includes("Failed to load resource: net::ERR_")
      );
      expect(fatalErrors, `Console errors on ${route}: ${fatalErrors.join(" | ")}`).toEqual([]);
    });
  }
});

test.describe("Localization & RTL direction", () => {
  test("Arabic and Urdu locale prefixes render with dir=rtl", async ({ page }) => {
    for (const lang of ["ar", "ur"]) {
      await page.goto(`/${lang}`, { waitUntil: "domcontentloaded" });
      await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
      await expect(page.locator("html")).toHaveAttribute("lang", lang);
    }
  });

  test("French locale renders with dir=ltr and lang=fr", async ({ page }) => {
    await page.goto("/fr", { waitUntil: "domcontentloaded" });
    await expect(page.locator("html")).toHaveAttribute("dir", "ltr");
    await expect(page.locator("html")).toHaveAttribute("lang", "fr");
  });
});

test.describe("Auth form validation (no external email required)", () => {
  test("signup form validates missing/invalid fields", async ({ page }) => {
    await page.goto("/signup", { waitUntil: "networkidle" });
    await page.locator('button[type="submit"]').first().click();
    await expect(page.locator('form [role="alert"]')).toContainText(/full name/i);
  });

  test("login form validates empty submission", async ({ page }) => {
    await page.goto("/login", { waitUntil: "networkidle" });
    await page.locator('button[type="submit"]').first().click();
    await expect(page.locator('form [role="alert"]')).toContainText(/valid email/i);
  });

  test("forgot-password form rejects invalid email before calling Supabase", async ({ page }) => {
    await page.goto("/forgot-password", { waitUntil: "networkidle" });
    await page.fill('input[name="email"]', "not-an-email");
    await page.locator('button[type="submit"]').first().click();
    await expect(page.locator('form [role="alert"]')).toContainText(/valid email/i);
  });

  test("contact form rejects empty submission", async ({ page }) => {
    await page.goto("/contact", { waitUntil: "networkidle" });
    await page.locator('button[type="submit"]').first().click();
    await expect(page.locator("body")).toContainText(/required|valid|please|correct/i);
  });
});

test.describe("Protected routes & API authorization (unauthenticated)", () => {
  test("redirects unauthenticated user from /portal and /admin to /login", async ({ page }) => {
    await page.goto("/portal", { waitUntil: "domcontentloaded" });
    expect(page.url()).toContain("/login");

    await page.goto("/admin", { waitUntil: "domcontentloaded" });
    expect(page.url()).toContain("/login");

    await page.goto("/admin/health", { waitUntil: "domcontentloaded" });
    expect(page.url()).toContain("/login");
  });

  test("rejects unauthenticated requests to admin, portal, and cron APIs", async ({ request }) => {
    const adminLeads = await request.get("/api/admin/leads");
    expect(adminLeads.status()).toBe(401);

    const adminHealthRun = await request.post("/api/admin/health/run", { data: { scope: "quick" } });
    expect(adminHealthRun.status()).toBe(401);

    const adminCatalog = await request.get("/api/admin/catalog");
    expect(adminCatalog.status()).toBe(401);

    const cronHealth = await request.get("/api/cron/health");
    expect(cronHealth.status()).toBe(401);

    const portalRequests = await request.get("/api/portal/requests");
    expect(portalRequests.status()).toBe(401);
  });

  test("verify-receipt rejects invalid token format without exposing PII", async ({ request }) => {
    const res = await request.post("/api/verify-receipt", {
      data: { receiptNumber: "BAD-ID", verificationToken: "BAD-TOKEN" },
    });
    expect(res.status()).toBe(200);
    const json = await res.json();
    expect(json.verified).toBe(false);
    expect(json.status).toBe("NOT_VERIFIED");
  });
});
