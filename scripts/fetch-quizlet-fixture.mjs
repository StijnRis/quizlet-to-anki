import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright";

const url =
    "https://quizlet.com/au/501666432/atomic-habits-by-james-clear-flash-cards/";

const browser = await chromium.launch();
const page = await browser.newPage();
await page.goto(url, { waitUntil: "domcontentloaded", timeout: 60_000 });

try {
    await page.getByRole("button", { name: /accept all/i }).click({ timeout: 5_000 });
} catch {
    // cookie banner may be absent
}

await page.waitForSelector(".SetPageTermsList-term", { timeout: 60_000 });

const data = await page.evaluate(() => {
    const pasteText = document.body.innerText;
    const cards = [...document.querySelectorAll(".SetPageTermsList-term")]
        .map((card) => {
            const sides = [
                ...card.querySelectorAll(
                    '[data-testid="set-page-term-card-side"] .TermText'
                ),
            ];
            return {
                term: sides[0]?.innerText?.trim() || "",
                definition: sides[1]?.innerText?.trim() || "",
            };
        })
        .filter((c) => c.term && c.definition);
    return { pasteText, cards };
});

const dir = path.join("app", "__fixtures__");
fs.mkdirSync(dir, { recursive: true });
fs.writeFileSync(path.join(dir, "atomic-habits-paste.txt"), data.pasteText);
fs.writeFileSync(
    path.join(dir, "atomic-habits-expected.json"),
    JSON.stringify(data.cards, null, 2)
);
console.log(
    `Wrote fixtures: ${data.cards.length} cards, ${data.pasteText.length} chars`
);
await browser.close();
