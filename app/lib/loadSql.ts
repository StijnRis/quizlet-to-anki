import type { SqlJsStatic } from "sql.js";

let cached: Promise<SqlJsStatic> | null = null;

/** SQLite is only downloaded once there are cards to export. */
export function loadSql(): Promise<SqlJsStatic> {
    cached ??= import("sql.js/dist/sql-wasm-browser.js")
        .then(({ default: init }) => {
            const wasm = new URL("sql.js/dist/sql-wasm-browser.wasm", import.meta.url);
            return init({ locateFile: () => wasm.href });
        })
        .catch((error) => {
            cached = null;
            throw error;
        });
    return cached;
}
