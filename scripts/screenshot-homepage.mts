import { chromium } from "playwright";
import { spawnSync } from "node:child_process";
import { createServer as createNetServer } from "node:net";
import {
    createServer as createHttpServer,
    type IncomingMessage,
    type ServerResponse,
} from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { pipeline } from "node:stream/promises";

const root = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.join(root, "..");
const outDir = path.join(repoRoot, "out");
const outFile = path.join(repoRoot, "homepage.png");
const basePath = "/quizlet-to-anki";

const MIME: Record<string, string> = {
    ".html": "text/html; charset=utf-8",
    ".js": "text/javascript; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".svg": "image/svg+xml",
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".webp": "image/webp",
    ".ico": "image/x-icon",
    ".woff": "font/woff",
    ".woff2": "font/woff2",
    ".json": "application/json",
    ".txt": "text/plain; charset=utf-8",
    ".wasm": "application/wasm",
};

function wait(ms: number) {
    return new Promise((r) => setTimeout(r, ms));
}

async function freePort(): Promise<number> {
    return new Promise((resolve, reject) => {
        const server = createNetServer();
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

function resolveFile(urlPath: string): string | null {
    let pathname = decodeURIComponent(urlPath.split("?")[0] || "/");
    if (pathname === "/") pathname = `${basePath}/`;
    if (!pathname.startsWith(basePath)) return null;

    let rel = pathname.slice(basePath.length) || "/";
    if (rel.endsWith("/")) rel += "index.html";

    const candidate = path.normalize(path.join(outDir, rel));
    if (!candidate.startsWith(outDir)) return null;
    if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
        return candidate;
    }

    const asIndex = path.join(candidate, "index.html");
    if (fs.existsSync(asIndex) && fs.statSync(asIndex).isFile()) {
        return asIndex;
    }
    return null;
}

function startStaticServer(port: number) {
    const server = createHttpServer(
        async (req: IncomingMessage, res: ServerResponse) => {
            const filePath = resolveFile(req.url || "/");
            if (!filePath) {
                res.writeHead(404).end("Not found");
                return;
            }
            const ext = path.extname(filePath).toLowerCase();
            res.writeHead(200, {
                "Content-Type": MIME[ext] || "application/octet-stream",
            });
            await pipeline(fs.createReadStream(filePath), res);
        }
    );

    return new Promise<{ close: () => Promise<void> }>((resolve, reject) => {
        server.listen(port, "127.0.0.1", () => {
            resolve({
                close: () =>
                    new Promise((r, j) =>
                        server.close((err) => (err ? j(err) : r()))
                    ),
            });
        });
        server.on("error", reject);
    });
}

console.log("Building production site...");
const pnpm = process.platform === "win32" ? "pnpm.cmd" : "pnpm";
const build = spawnSync(pnpm, ["exec", "next", "build"], {
    cwd: repoRoot,
    stdio: "inherit",
    shell: true,
    env: { ...process.env, BROWSER: "none" },
});
if (build.status !== 0) {
    process.exit(build.status ?? 1);
}

if (!fs.existsSync(outDir)) {
    throw new Error(`Build output missing: ${outDir}`);
}

const port = await freePort();
const origin = `http://127.0.0.1:${port}`;
const pageUrl = `${origin}${basePath}/`;

console.log("Serving production build...");
const server = await startStaticServer(port);

try {
    await waitForServer(pageUrl);
    console.log(`Capturing ${pageUrl}`);

    const browser = await chromium.launch();
    const page = await browser.newPage({
        viewport: { width: 1280, height: 800 },
    });
    await page.goto(pageUrl, { waitUntil: "networkidle" });
    await page.getByRole("button", { name: "Try an example" }).click();
    await page.waitForTimeout(600);
    await page.screenshot({ path: outFile, fullPage: true });
    await browser.close();
    console.log(`Saved ${outFile}`);
} finally {
    await server.close();
}
