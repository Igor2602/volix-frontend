import { chromium } from "playwright";

const URL = process.env.URL ?? "http://localhost:3000/";
const OUT = process.env.OUT ?? "/Users/igorgorillas/Downloads";

const viewports = [
  { name: "mobile-375", width: 375, height: 812 },
  { name: "tablet-768", width: 768, height: 1024 },
  { name: "desktop-1280", width: 1280, height: 900 },
];

const browser = await chromium.launch();
let failures = 0;

for (const vp of viewports) {
  const page = await browser.newPage({
    viewport: { width: vp.width, height: vp.height },
    deviceScaleFactor: 2,
  });
  await page.goto(URL, { waitUntil: "networkidle" });
  // Espera o conteúdo client-side (cards) renderizar.
  await page.getByText("Receita total").waitFor({ timeout: 10000 });

  // 1) A página não deve rolar horizontalmente.
  const horizontalOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth + 1,
  );

  // 2) O valor de cada card não pode estar cortado (scrollWidth > clientWidth).
  const clippedCards = await page.evaluate(() => {
    const labels = ["Receita total", "Lucro total", "Margem consolidada"];
    const clipped = [];
    for (const p of document.querySelectorAll("p")) {
      if (labels.includes(p.textContent?.trim() ?? "")) {
        const value = p.nextElementSibling;
        if (value && value.scrollWidth > value.clientWidth + 1) {
          clipped.push(p.textContent?.trim());
        }
      }
    }
    return clipped;
  });

  const ok = !horizontalOverflow && clippedCards.length === 0;
  if (!ok) failures++;
  console.log(
    `${ok ? "PASS" : "FAIL"} ${vp.name} (${vp.width}px) — overflowH=${horizontalOverflow} cardsCortados=[${clippedCards.join(", ")}]`,
  );

  await page.screenshot({ path: `${OUT}/volix-${vp.name}.png`, fullPage: true });
  await page.close();
}

await browser.close();
console.log(failures === 0 ? "\n✅ Responsivo OK" : `\n❌ ${failures} viewport(s) com problema`);
process.exit(failures === 0 ? 0 : 1);
