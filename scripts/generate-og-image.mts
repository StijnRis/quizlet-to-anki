import { chromium } from "playwright";
import path from "node:path";
import { fileURLToPath } from "node:url";
import fs from "node:fs";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const outFile = path.join(root, "public", "og-image.png");

const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      width: 1200px;
      height: 630px;
      font-family: system-ui, -apple-system, sans-serif;
      background: linear-gradient(135deg, #eff6ff 0%, #dbeafe 50%, #bfdbfe 100%);
      display: flex;
      align-items: center;
      justify-content: center;
      color: #0f172a;
    }
    .card {
      width: 1040px;
      padding: 56px 64px;
      background: #fff;
      border-radius: 24px;
      box-shadow: 0 20px 50px rgba(37, 99, 235, 0.15);
      border: 2px solid #93c5fd;
    }
    .row { display: flex; align-items: center; gap: 28px; margin-bottom: 28px; }
    .icon {
      width: 88px; height: 88px; border-radius: 18px; background: #2563eb;
      display: flex; align-items: center; justify-content: center; flex-shrink: 0;
    }
    .icon svg { width: 56px; height: 56px; }
    h1 { font-size: 52px; line-height: 1.1; font-weight: 800; }
    p { font-size: 28px; line-height: 1.35; color: #334155; max-width: 880px; }
    .badges { display: flex; gap: 12px; margin-top: 32px; }
    .badge {
      font-size: 18px; font-weight: 600; color: #1d4ed8;
      background: #eff6ff; border: 1px solid #93c5fd;
      border-radius: 999px; padding: 10px 18px;
    }
  </style>
</head>
<body>
  <div class="card">
    <div class="row">
      <div class="icon">
        <svg viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect x="5" y="8" width="14" height="11" rx="1.5" fill="#BFDBFE" stroke="#FFFFFF" stroke-width="1.25"/>
          <rect x="11" y="12" width="14" height="11" rx="1.5" fill="#FFFFFF" stroke="#FFFFFF" stroke-width="1.25"/>
          <path d="M15 16.5h6M18 14v5" stroke="#FFFFFF" stroke-width="1.75" stroke-linecap="round"/>
        </svg>
      </div>
      <h1>Quizlet to Anki Converter</h1>
    </div>
    <p>Convert Quizlet flashcards to Anki CSV instantly — free, private, and fully in your browser.</p>
    <div class="badges">
      <span class="badge">100% free</span>
      <span class="badge">No sign-up</span>
      <span class="badge">Client-side only</span>
    </div>
  </div>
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
await browser.close();
console.log(`Saved ${outFile}`);
