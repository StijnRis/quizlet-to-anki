import { chromium } from "playwright";
import path from "node:path";
import { fileURLToPath } from "node:url";
import fs from "node:fs";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const outFile = path.join(root, "public", "og-image.png");

const card = (term: string, back: string, style: string) =>
    `<div class="card" style="${style}"><b>${term}</b><span>${back}</span></div>`;

const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { width: 1200px; height: 630px; overflow: hidden; font-family: system-ui, sans-serif; background: #2536bf; color: #fff; position: relative; }
    h1 { position: absolute; left: 72px; top: 110px; width: 640px; font-size: 92px; line-height: 1.02; letter-spacing: -2px; }
    p { position: absolute; left: 72px; top: 440px; width: 620px; font-size: 32px; line-height: 1.4; color: #dfe4ff; }
    .card { position: absolute; width: 380px; height: 240px; background: #fff; color: #161b3f; border-radius: 10px; box-shadow: 0 30px 50px -20px rgba(6,10,54,.7); }
    .card b { display: block; font-size: 40px; padding: 26px 30px 18px; border-bottom: 4px solid #d93b45; }
    .card span { display: block; font-size: 34px; padding: 24px 30px; }
    .file { position: absolute; left: 790px; top: 500px; background: #ffd84a; color: #161b3f; font-weight: 800; font-size: 30px; padding: 20px 30px; border-radius: 8px; box-shadow: 0 6px 0 #c79f0b; }
  </style>
</head>
<body>
  <h1>Quizlet to Anki converter</h1>
  <p>Free, no account. Paste a set and download a deck.</p>
  ${card("la ventana", "the window", "left:770px;top:70px;transform:rotate(7deg)")}
  ${card("el libro", "the book", "left:735px;top:140px;transform:rotate(-2deg)")}
  ${card("la casa", "the house", "left:700px;top:215px;transform:rotate(-8deg)")}
  <div class="file">Download .apkg</div>
</body>
</html>`;

fs.mkdirSync(path.dirname(outFile), { recursive: true });

const browser = await chromium.launch();
const page = await browser.newPage({
    viewport: { width: 1200, height: 630 },
    deviceScaleFactor: 1,
});
await page.setContent(html, { waitUntil: "networkidle" });
await page.screenshot({ path: outFile, type: "png" });
// Home screen icon, rendered from the favicon.
const svg = fs.readFileSync(path.join(root, "public", "favicon.svg"), "utf8");
await page.setViewportSize({ width: 180, height: 180 });
await page.setContent(
    `<body style="margin:0">${svg.replace("<svg ", '<svg width="180" height="180" ').replace('rx="6"', 'rx="0"')}</body>`
);
await page.screenshot({ path: path.join(root, "public", "apple-touch-icon.png") });
await browser.close();
console.log(`Saved ${outFile}`);
