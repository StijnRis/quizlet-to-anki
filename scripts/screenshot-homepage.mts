import { chromium } from "playwright";
import { spawn, type ChildProcess } from "node:child_process";
import { createServer } from "node:net";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.join(root, "..");
const outFile = path.join(repoRoot, "homepage.png");
const basePath = "/quizlet-to-anki";

function wait(ms: number) {
    return new Promise((r) => setTimeout(r, ms));
}

async function freePort(): Promise<number> {
    return new Promise((resolve, reject) => {
        const server = createServer();
        server.listen(0, () => {
            const addr = server.address();
            if (!addr || typeof addr === "string") {
                reject(new Error("Could not get free port"));
                return;
            }
            const { port } = addr;
            server.close(() => resolve(port));
        });
        server.on("error", reject);
    });
}

async function waitForServer(url: string, timeoutMs = 60_000) {
    const start = Date.now();
    while (Date.now() - start < timeoutMs) {
        try {
            const res = await fetch(url);
            if (res.ok || res.status === 404) return;
        } catch {
            // not ready
        }
        await wait(500);
    }
    throw new Error(`Server did not start: ${url}`);
}

function stopChild(child: ChildProcess) {
    if (!child.pid) return;
    if (process.platform === "win32") {
        spawn("taskkill", ["/pid", String(child.pid), "/T", "/F"], {
            stdio: "ignore",
        });
    } else {
        child.kill("SIGTERM");
    }
}

const port = await freePort();
const origin = `http://127.0.0.1:${port}`;
const pageUrl = `${origin}${basePath}/`;

console.log("Starting Next.js...");
const child = spawn(
    process.platform === "win32" ? "pnpm.cmd" : "pnpm",
    ["exec", "next", "dev", "--port", String(port), "--hostname", "127.0.0.1"],
    {
        cwd: repoRoot,
        stdio: "pipe",
        env: { ...process.env, BROWSER: "none" },
        detached: process.platform !== "win32",
    }
);

try {
    await waitForServer(pageUrl);
    console.log(`Capturing ${pageUrl}`);

    const browser = await chromium.launch();
    const page = await browser.newPage({
        viewport: { width: 1280, height: 800 },
    });
    await page.goto(pageUrl, { waitUntil: "networkidle" });
    await page.screenshot({ path: outFile, fullPage: true });
    await browser.close();
    console.log(`Saved ${outFile}`);
} finally {
    stopChild(child);
    await wait(1000);
}
