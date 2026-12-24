import type { MetadataRoute } from "next";
import { GUIDES, SITE_URL, UPDATED } from "./site";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
    return ["", ...GUIDES.map((g) => `${g.slug}/`)].map((path) => ({
        url: SITE_URL + path,
        lastModified: UPDATED,
    }));
}
