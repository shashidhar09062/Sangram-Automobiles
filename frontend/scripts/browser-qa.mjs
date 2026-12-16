import { chromium } from "playwright-core";
import fs from "node:fs";
import path from "node:path";

const BASE = process.env.QA_BASE_URL || "http://127.0.0.1:3000";
const SHOTS = path.resolve(process.cwd(), "../qa-screenshots");
fs.mkdirSync(SHOTS, { recursive: true });

const results = [];
function check(name, pass, extra = "") {
  results.push({ name, pass: Boolean(pass), extra });
  console.log(`${pass ? "PASS" : "FAIL"}  ${name}${extra ? ` — ${extra}` : ""}`);
}

const stamp = Date.now();
const farmerName = `QA Farmer ${stamp}`;
const farmerPhone = "+91 98765 43210";

const browser = await chromium.launch({
  executablePath: "/usr/bin/google-chrome",
  headless: true,
  args: [
    "--no-sandbox",
    "--disable-dev-shm-usage",
    "--use-gl=angle",
    "--use-angle=swiftshader",
    "--enable-unsafe-swiftshader",
    "--ignore-gpu-blocklist",
  ],
});

try {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();
  const consoleErrors = [];
  page.on("console", (msg) => {
    if (msg.type() === "error") consoleErrors.push(msg.text());
  });
  page.on("pageerror", (err) => consoleErrors.push(`pageerror: ${err.message}`));

  async function brokenImages() {
    const urls = await page.evaluate(() =>
      Array.from(new Set(Array.from(document.images).map((img) => img.getAttribute("src") || ""))).filter(
        (src) => src.startsWith("/") || src.startsWith("http"),
      ),
    );
    const broken = [];
    for (const src of urls) {
      const target = src.startsWith("/") ? `${BASE}${src}` : src;
      const res = await context.request.get(target);
      if (res.status() >= 400) broken.push(`${src} → ${res.status()}`);
    }
    return broken;
  }
  async function h1Count() {
    return page.locator("h1").count();
  }
  async function autoScroll(target) {
    await target.evaluate(async () => {
      const step = Math.round(window.innerHeight * 0.7);
      for (let y = 0; y < document.body.scrollHeight; y += step) {
        window.scrollTo(0, y);
        await new Promise((resolve) => setTimeout(resolve, 110));
      }
      window.scrollTo(0, 0);
      await new Promise((resolve) => setTimeout(resolve, 300));
    });
  }

  // ------------------------------------------------------------------ HOME
  await page.goto(`${BASE}/`, { waitUntil: "networkidle" });
  check("Root redirects to English home", page.url().endsWith("/en"), page.url());
  const heroH1 = await page.locator("h1").first().innerText();
  check("Hero headline rendered", heroH1.includes("Engineering Strength") && heroH1.includes("Built for the Land"), heroH1.replace(/\n/g, " "));
  check("Single h1 on home", (await h1Count()) === 1);
  const cardCount = await page.locator("article").count();
  check("Home shows 4 product cards", cardCount === 4, String(cardCount));
  check("Home hero image loaded", (await brokenImages()).length === 0, (await brokenImages()).join(", "));

  // 3D viewer
  const viewer = page.getByRole("region", { name: /Interactive 3D preview/ });
  await viewer.scrollIntoViewIfNeeded();
  await page.waitForTimeout(4500);
  const canvasCount = await viewer.locator("canvas").count();
  check("3D canvas mounted on scroll", canvasCount >= 1, `${canvasCount} canvas`);
  const resetBtn = viewer.getByRole("button", { name: /Reset view/i });
  const rotateBtn = viewer.getByRole("button", { name: /Pause auto-rotate|Start auto-rotate/i });
  const fullscreenBtn = viewer.getByRole("button", { name: /full screen/i });
  check("3D toolbar controls present", (await resetBtn.count()) === 1 && (await rotateBtn.count()) === 1 && (await fullscreenBtn.count()) === 1);
  await resetBtn.click();
  await rotateBtn.click();
  await page.waitForTimeout(600);
  await viewer.screenshot({ path: path.join(SHOTS, "home-3d-viewer.png") });
  await autoScroll(page);
  await page.screenshot({ path: path.join(SHOTS, "home-desktop-full.png"), fullPage: true });

  // ------------------------------------------------------------------ PRODUCTS
  await page.goto(`${BASE}/en/products`, { waitUntil: "networkidle" });
  check("Products page h1", (await page.locator("h1").innerText()).includes("Agricultural implements"));
  check("Products catalogue has 4 cards", (await page.locator("article").count()) === 4);
  await page.getByRole("searchbox", { name: /Search products/i }).fill("dozer");
  await page.waitForTimeout(300);
  check("Product search filters to dozer", (await page.locator("article").count()) === 1);
  await page.getByRole("searchbox", { name: /Search products/i }).fill("");
  await page.getByRole("button", { name: "Cultivators", exact: true }).click();
  await page.waitForTimeout(300);
  check("Category filter shows cultivator", (await page.locator("article").count()) === 1 && (await page.locator("article h3").innerText()).includes("Cultivator"));
  await autoScroll(page);
  await page.screenshot({ path: path.join(SHOTS, "products-desktop.png"), fullPage: true });

  // ------------------------------------------------------------------ PRODUCT DETAIL
  await page.goto(`${BASE}/en/products/tractor-trolley`, { waitUntil: "networkidle" });
  check("Product detail h1", (await page.locator("h1").innerText()).includes("Tractor Trolley"));
  check("Product gallery has 5 thumbnails", (await page.locator('button[aria-pressed]').count()) === 5);
  await page.locator('button[aria-pressed]').nth(1).click();
  await page.waitForTimeout(300);
  check("Gallery thumbnail switches image", (await page.locator("text=02 / 05").count()) >= 1);
  await page.getByRole("button", { name: /View image:/i }).click();
  await page.waitForTimeout(400);
  check("Lightbox dialog opens", (await page.getByRole("dialog").count()) === 1);
  await page.keyboard.press("Escape");
  await page.waitForTimeout(400);
  check("Lightbox closes with Escape", (await page.getByRole("dialog").count()) === 0);
  check("Specs awaiting confirmation message shown", (await page.locator("text=confirmed with each quotation").count()) >= 1);
  await autoScroll(page);
  await page.screenshot({ path: path.join(SHOTS, "product-detail-desktop.png"), fullPage: true });

  // ------------------------------------------------------------------ LOCALES
  await page.goto(`${BASE}/mr`, { waitUntil: "networkidle" });
  const mrH1 = await page.locator("h1").first().innerText();
  check("Marathi homepage translated", mrH1.includes("अभियांत्रिकी"), mrH1.replace(/\n/g, " "));
  await page.screenshot({ path: path.join(SHOTS, "home-mr.png") });
  await page.goto(`${BASE}/kn`, { waitUntil: "networkidle" });
  const knH1 = await page.locator("h1").first().innerText();
  check("Kannada homepage translated", knH1.includes("ಎಂಜಿನಿಯರಿಂಗ್"), knH1.replace(/\n/g, " "));
  await page.screenshot({ path: path.join(SHOTS, "home-kn.png") });

  // Language switcher UI
  await page.goto(`${BASE}/en`, { waitUntil: "networkidle" });
  await page.getByRole("button", { name: "Language" }).first().click();
  await page.getByRole("option", { name: /मराठी/ }).click();
  await page.waitForURL(/\/mr$/);
  check("Language switcher navigates to Marathi URL", page.url().endsWith("/mr"), page.url());

  // ------------------------------------------------------------------ GALLERY
  await page.goto(`${BASE}/en/gallery`, { waitUntil: "networkidle" });
  check("Gallery page h1", (await page.locator("h1").innerText()).includes("Photographs from the workshop"));
  const initialGallery = await page.locator("main button.group").count();
  check("Gallery shows all 12 photographs", initialGallery === 12, String(initialGallery));
  await page.getByRole("button", { name: "Cultivators", exact: true }).click();
  await page.waitForTimeout(300);
  check("Gallery filter shows 3 cultivator photos", (await page.locator("main button.group").count()) === 3);
  await page.locator("main button.group").first().click();
  await page.waitForTimeout(400);
  check("Gallery lightbox opens", (await page.getByRole("dialog").count()) === 1);
  await page.keyboard.press("ArrowRight");
  await page.waitForTimeout(300);
  check("Lightbox arrow navigation works", (await page.getByRole("dialog").innerText()).includes("02 / 03"));
  await page.keyboard.press("Escape");
  await page.waitForTimeout(300);
  check("Gallery lightbox closes", (await page.getByRole("dialog").count()) === 0);
  await autoScroll(page);
  await page.screenshot({ path: path.join(SHOTS, "gallery-desktop.png"), fullPage: true });

  // ------------------------------------------------------------------ MANUFACTURING / ABOUT / CONTACT / LEGAL
  await page.goto(`${BASE}/en/manufacturing`, { waitUntil: "networkidle" });
  check("Manufacturing page h1", (await page.locator("h1").innerText()).includes("Steel, skill"));
  check("Manufacturing real photos loaded", (await brokenImages()).length === 0);
  await autoScroll(page);
  await page.screenshot({ path: path.join(SHOTS, "manufacturing-desktop.png"), fullPage: true });
  await page.goto(`${BASE}/en/about`, { waitUntil: "networkidle" });
  check("About page h1", (await page.locator("h1").innerText()).includes("built close to the soil"));
  await page.goto(`${BASE}/en/contact`, { waitUntil: "networkidle" });
  const contactText = await page.locator("main").innerText();
  check("Contact page shows current phone & email", contactText.includes("+91 86693 71998") && contactText.includes("Shivgadikar1998@gmail.com"));
  check("Outdated phone number is absent", !contactText.includes("7028401998"));
  await page.goto(`${BASE}/en/privacy`, { waitUntil: "networkidle" });
  check("Privacy page renders", (await page.locator("h1").innerText()).includes("Privacy Policy"));
  await page.goto(`${BASE}/en/terms`, { waitUntil: "networkidle" });
  check("Terms page renders", (await page.locator("h1").innerText()).includes("Terms and Conditions"));

  // ------------------------------------------------------------------ QUOTE FORM
  await page.goto(`${BASE}/en/quote?product=tractor-trolley`, { waitUntil: "networkidle" });
  const preselected = await page.locator("#enq-product").inputValue();
  check("Quote form preselects product from query", preselected === "tractor-trolley", preselected);
  await page.getByRole("button", { name: /Submit Enquiry/i }).click();
  await page.waitForTimeout(300);
  check("Empty form shows validation errors", (await page.locator(".error-text").count()) >= 3);
  await page.getByLabel(/Full Name/).fill(farmerName);
  await page.getByLabel(/Phone \/ WhatsApp Number/).fill(farmerPhone);
  await page.getByLabel(/^Email/).fill("qa@example.com");
  await page.getByLabel(/^State/).selectOption("Maharashtra");
  await page.getByLabel(/City \/ Location/).fill("Jat");
  await page.getByLabel(/Quantity/).fill("1");
  await page.getByLabel(/^Message/).fill(`QA run ${stamp}: please share a quotation for one tractor trolley.`);
  await page.screenshot({ path: path.join(SHOTS, "quote-form-desktop.png"), fullPage: true });
  await page.getByRole("button", { name: /Submit Enquiry/i }).click();
  await page.getByRole("status").waitFor({ timeout: 8000 });
  const successText = await page.getByRole("status").innerText();
  const refMatch = successText.match(/SA-\d{4}-\d{5}/);
  check("Enquiry submits and returns reference", Boolean(refMatch), refMatch?.[0] ?? successText.slice(0, 80));
  check("Success WhatsApp action shown", (await page.getByRole("link", { name: /Continue on WhatsApp/i }).count()) === 1);
  await page.screenshot({ path: path.join(SHOTS, "quote-success-desktop.png"), fullPage: true });

  // ------------------------------------------------------------------ ADMIN
  await page.goto(`${BASE}/en/admin`, { waitUntil: "networkidle" });
  await page.waitForURL(/\/admin\/login/, { timeout: 8000 });
  check("Admin route redirects unauthenticated user to login", page.url().includes("/admin/login"));
  await page.getByLabel("Email address").fill("admin@sangramautomobiles.in");
  await page.getByLabel("Password").fill("WrongPassword123");
  await page.getByRole("button", { name: "Sign In" }).click();
  await page.locator("form p[role='alert']").waitFor({ timeout: 5000 });
  check("Admin rejects wrong credentials", (await page.locator("form p[role='alert']").innerText()).includes("Invalid email or password"));
  await page.getByLabel("Password").fill("SangramAdmin@2026");
  await page.getByRole("button", { name: "Sign In" }).click();
  await page.waitForURL(/\/en\/admin$/, { timeout: 10000 });
  await page.getByText("Total products").waitFor({ timeout: 8000 });
  await page.waitForTimeout(800);
  const overviewText = (await page.locator("main").innerText()).toLowerCase();
  check("Admin dashboard loads overview", overviewText.includes("pending enquiries") && overviewText.includes("recent enquiries"), overviewText.replace(/\s+/g, " ").slice(0, 120));
  await page.screenshot({ path: path.join(SHOTS, "admin-overview.png"), fullPage: true });

  await page.getByRole("button", { name: "Products", exact: true }).click();
  await page.getByRole("heading", { name: "Products", exact: true }).waitFor({ timeout: 6000 });
  await page.waitForTimeout(500);
  const productsText = await page.locator("main").innerText();
  check("Admin products list shows catalogue", productsText.includes("Tractor Trolley") && productsText.includes("Tractor Front Dozer"));
  await page.getByRole("button", { name: "+ Add product" }).click();
  check("Admin product editor opens", (await page.getByRole("heading", { name: /New Product|Edit:/ }).count()) >= 1);
  await page.getByRole("button", { name: "← Back to products" }).click();

  await page.getByRole("button", { name: "Enquiries", exact: true }).click();
  await page.waitForTimeout(900);
  const row = page.locator("li button", { hasText: farmerName }).first();
  check("Admin enquiry list shows new website enquiry", (await row.count()) === 1);
  await row.click();
  await page.locator("#enq-status").waitFor({ timeout: 6000 });
  await page.locator("#enq-status").selectOption("contacted");
  await page.waitForTimeout(800);
  await page.getByLabel("Internal note").fill("QA note: called the customer.");
  await page.getByRole("button", { name: "Add note" }).click();
  await page.waitForTimeout(900);
  const detailText = await page.locator("main").innerText();
  check("Admin enquiry status update + note history", detailText.includes("Status changed from new to contacted") && detailText.includes("QA note: called the customer."));
  await page.screenshot({ path: path.join(SHOTS, "admin-enquiries.png"), fullPage: true });

  await page.getByRole("button", { name: "Gallery", exact: true }).click();
  await page.getByRole("heading", { name: "Gallery", exact: true }).waitFor({ timeout: 6000 });
  await page.waitForTimeout(800);
  check("Admin gallery shows photographs", (await page.locator("main article").count()) >= 12);
  await page.screenshot({ path: path.join(SHOTS, "admin-gallery.png"), fullPage: true });

  // logout
  await page.getByRole("button", { name: "Sign out" }).click();
  await page.waitForURL(/\/admin\/login/, { timeout: 8000 });
  check("Admin sign out returns to login", page.url().includes("/admin/login"));

  // ------------------------------------------------------------------ BROKEN LINKS (home + products)
  const linkSet = new Set();
  for (const p of [`${BASE}/en`, `${BASE}/en/products`, `${BASE}/en/products/land-leveler`]) {
    await page.goto(p, { waitUntil: "load" });
    await page.waitForTimeout(400);
    const hrefs = await page.locator("a[href]").evaluateAll((els) =>
      els.map((el) => el.getAttribute("href")).filter((href) => href && href.startsWith("/") && !href.startsWith("//")),
    );
    hrefs.forEach((h) => linkSet.add(h.split("#")[0]));
  }
  const brokenLinks = [];
  for (const href of linkSet) {
    if (!href) continue;
    const res = await context.request.get(`${BASE}${href}`);
    if (res.status() >= 400) brokenLinks.push(`${href} → ${res.status()}`);
  }
  check("No broken internal links on key pages", brokenLinks.length === 0, brokenLinks.join(", "));

  // ------------------------------------------------------------------ MOBILE
  const mobileContext = await browser.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    deviceScaleFactor: 2,
  });
  const mobile = await mobileContext.newPage();
  const mobileErrors = [];
  mobile.on("pageerror", (err) => mobileErrors.push(err.message));
  await mobile.goto(`${BASE}/en`, { waitUntil: "networkidle" });
  await autoScroll(mobile);
  const overflowHome = await mobile.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  check("Mobile home has no horizontal overflow", overflowHome <= 1, `${overflowHome}px`);
  await mobile.screenshot({ path: path.join(SHOTS, "home-mobile.png"), fullPage: true });
  await mobile.getByRole("button", { name: "Open menu" }).click();
  await mobile.getByRole("navigation", { name: "Mobile" }).waitFor({ timeout: 4000 });
  check("Mobile menu opens", (await mobile.getByRole("navigation", { name: "Mobile" }).count()) === 1);
  await mobile.screenshot({ path: path.join(SHOTS, "mobile-menu.png") });
  await mobile.getByRole("navigation", { name: "Mobile" }).getByRole("link", { name: "Products" }).click();
  await mobile.waitForURL(/\/en\/products$/);
  await mobile.waitForTimeout(500);
  const overflowProducts = await mobile.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  check("Mobile products page has no horizontal overflow", overflowProducts <= 1, `${overflowProducts}px`);
  await mobile.screenshot({ path: path.join(SHOTS, "products-mobile.png"), fullPage: true });
  await mobile.goto(`${BASE}/en/products/tractor-trolley`, { waitUntil: "networkidle" });
  const overflowDetail = await mobile.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  check("Mobile product detail has no horizontal overflow", overflowDetail <= 1, `${overflowDetail}px`);
  await mobile.screenshot({ path: path.join(SHOTS, "product-detail-mobile.png"), fullPage: true });
  await mobile.goto(`${BASE}/en/quote`, { waitUntil: "networkidle" });
  const overflowQuote = await mobile.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  check("Mobile quote page has no horizontal overflow", overflowQuote <= 1, `${overflowQuote}px`);
  await mobileContext.close();

  // ------------------------------------------------------------------ TABLET
  const tabletContext = await browser.newContext({
    viewport: { width: 820, height: 1180 },
    hasTouch: true,
    deviceScaleFactor: 2,
  });
  const tablet = await tabletContext.newPage();
  const tabletErrors = [];
  tablet.on("pageerror", (err) => tabletErrors.push(err.message));
  await tablet.goto(`${BASE}/en`, { waitUntil: "networkidle" });
  await autoScroll(tablet);
  const tabletHomeOverflow = await tablet.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  check("Tablet home has no horizontal overflow", tabletHomeOverflow <= 1, `${tabletHomeOverflow}px`);
  await tablet.screenshot({ path: path.join(SHOTS, "home-tablet.png"), fullPage: true });
  await tablet.goto(`${BASE}/en/products`, { waitUntil: "networkidle" });
  await autoScroll(tablet);
  const tabletProductsOverflow = await tablet.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  check("Tablet products page has no horizontal overflow", tabletProductsOverflow <= 1, `${tabletProductsOverflow}px`);
  await tablet.screenshot({ path: path.join(SHOTS, "products-tablet.png"), fullPage: true });
  await tablet.goto(`${BASE}/en/products/tractor-trolley`, { waitUntil: "networkidle" });
  await autoScroll(tablet);
  const tabletDetailOverflow = await tablet.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  check("Tablet product detail has no horizontal overflow", tabletDetailOverflow <= 1, `${tabletDetailOverflow}px`);
  await tablet.screenshot({ path: path.join(SHOTS, "product-detail-tablet.png"), fullPage: true });
  await tablet.goto(`${BASE}/en/quote`, { waitUntil: "networkidle" });
  const tabletQuoteOverflow = await tablet.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  check("Tablet quote page has no horizontal overflow", tabletQuoteOverflow <= 1, `${tabletQuoteOverflow}px`);
  await tablet.screenshot({ path: path.join(SHOTS, "quote-tablet.png"), fullPage: true });
  await tabletContext.close();

  // ------------------------------------------------------------------ ACCESSIBILITY SANITY
  const a11yIssues = [];
  for (const p of [`${BASE}/en`, `${BASE}/en/products`, `${BASE}/en/quote`, `${BASE}/en/gallery`]) {
    await page.goto(p, { waitUntil: "load" });
    await page.waitForTimeout(400);
    const issues = await page.evaluate(() => {
      const out = [];
      document.querySelectorAll("img").forEach((img) => {
        if (!img.hasAttribute("alt")) out.push(`img without alt: ${img.getAttribute("src") || "?"}`);
      });
      document.querySelectorAll("a[href], button").forEach((el) => {
        const name = (el.getAttribute("aria-label") || el.innerText || el.getAttribute("title") || "").trim();
        if (!name) out.push(`${el.tagName.toLowerCase()} without accessible name`);
      });
      return out;
    });
    issues.forEach((i) => a11yIssues.push(`${p.replace(BASE, "")}: ${i}`));
  }
  check("Images have alt attributes and controls have accessible names", a11yIssues.length === 0, a11yIssues.slice(0, 4).join(" | "));

  // ------------------------------------------------------------------ WEBGL FALLBACK
  const noGlContext = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const noGlPage = await noGlContext.newPage();
  await noGlPage.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (type, ...args) {
      if (String(type).toLowerCase().includes("webgl")) return null;
      return original.call(this, type, ...args);
    };
  });
  await noGlPage.goto(`${BASE}/en`, { waitUntil: "networkidle" });
  const fallbackRegion = noGlPage.getByRole("region", { name: /Interactive 3D preview/ });
  await fallbackRegion.scrollIntoViewIfNeeded();
  await noGlPage.waitForTimeout(1200);
  const fallbackText = await fallbackRegion.innerText();
  check("WebGL-unavailable fallback shown", fallbackText.includes("3D preview unavailable") && (await fallbackRegion.locator("canvas").count()) === 0);
  await fallbackRegion.screenshot({ path: path.join(SHOTS, "3d-webgl-fallback.png") });
  await noGlContext.close();

  // ------------------------------------------------------------------ CONSOLE ERRORS
  const expectedAuth401 = consoleErrors.filter((e) => e.includes("401 (Unauthorized)"));
  const relevantErrors = consoleErrors.filter(
    (e) =>
      !e.includes("favicon") &&
      !e.toLowerCase().includes("fullscreen") &&
      !e.includes("401 (Unauthorized)"),
  );
  check(
    "No unexpected browser console/page errors on desktop flows",
    relevantErrors.length === 0,
    relevantErrors.slice(0, 4).join(" | "),
  );
  check(
    "Auth failures return expected 401 only (unauthenticated admin check / wrong password)",
    expectedAuth401.length > 0 && expectedAuth401.length <= 6,
    `${expectedAuth401.length} expected 401 responses`,
  );
  check("No page errors on mobile flows", mobileErrors.length === 0, mobileErrors.slice(0, 3).join(" | "));
  check("No page errors on tablet flows", tabletErrors.length === 0, tabletErrors.slice(0, 3).join(" | "));

  await context.close();
} catch (error) {
  console.error("QA SCRIPT ERROR:", error);
  results.push({ name: "QA script completed", pass: false, extra: String(error) });
} finally {
  await browser.close();
}

const passed = results.filter((r) => r.pass).length;
const failed = results.filter((r) => !r.pass);
console.log(`\n==== ${passed}/${results.length} checks passed ====`);
if (failed.length) {
  console.log("FAILED CHECKS:");
  failed.forEach((f) => console.log(` - ${f.name} ${f.extra ? `(${f.extra})` : ""}`));
}
fs.writeFileSync(path.join(SHOTS, "qa-results.json"), JSON.stringify(results, null, 2));
process.exit(failed.length ? 1 : 0);
