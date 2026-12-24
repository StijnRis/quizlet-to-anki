"use client";

import { useEffect } from "react";
import { BASE_PATH } from "./site";

export function ServiceWorker() {
    useEffect(() => {
        if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
        navigator.serviceWorker
            .register(`${BASE_PATH}/sw.js`)
            .then(() => navigator.serviceWorker.ready)
            .then((registration) => {
                // Files loaded before the worker took over, including this page.
                const urls = [location.href, ...performance.getEntriesByType("resource").map((e) => e.name)];
                registration.active?.postMessage(urls);
            })
            .catch(() => {});
    }, []);
    return null;
}
