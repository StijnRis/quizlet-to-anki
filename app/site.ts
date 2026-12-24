import type { Metadata } from "next";

export const SITE_URL = "https://stijnris.github.io/quizlet-to-anki/";
export const BASE_PATH = "/quizlet-to-anki";
export const SITE_NAME = "Quizlet to Anki";
export const AUTHOR_NAME = "Stijn Risseeuw";
export const REPO_URL = "https://github.com/StijnRis/quizlet-to-anki";
export const UPDATED = "2026-12-24";

export const GUIDES = [
    {
        slug: "how-to-export-quizlet",
        nav: "Export from Quizlet",
        title: "How to Export a Quizlet Set (Including Sets You Didn’t Make)",
        description:
            "Two ways to get cards out of Quizlet: the built-in Export for your own sets, and copying the page for someone else’s set.",
    },
    {
        slug: "import-quizlet-into-anki",
        nav: "Import into Anki",
        title: "How to Import a Quizlet Set into Anki (Desktop, iPhone, Android)",
        description:
            "Open an .apkg, .txt or .csv file of Quizlet cards in Anki, AnkiMobile or AnkiDroid, and fix the usual import problems.",
    },
    {
        slug: "quizlet-images-audio",
        nav: "Images and audio",
        title: "Keeping Images and Audio When Moving from Quizlet to Anki",
        description:
            "Quizlet’s text export drops media. Add pictures and recordings back to your Anki deck, or have Anki read cards aloud.",
    },
    {
        slug: "quizlet-to-csv",
        nav: "Quizlet to CSV",
        title: "Quizlet to CSV Converter: Free, in Your Browser",
        description:
            "Turn a Quizlet set into a clean, correctly quoted CSV file for Excel, Google Sheets or any flashcard app.",
    },
    {
        slug: "anki-to-quizlet",
        nav: "Anki to Quizlet",
        title: "Anki to Quizlet Converter: Move a Deck Back to Quizlet",
        description:
            "Paste or upload an Anki text export and copy it straight into Quizlet’s import box. Free and private.",
    },
] as const;

export type GuideSlug = (typeof GUIDES)[number]["slug"];

export function pageMetadata(path: string, title: string, description: string): Metadata {
    const url = SITE_URL + path;
    const image = { url: `${SITE_URL}og-image.png`, width: 1200, height: 630, alt: "Quizlet to Anki converter" };
    return {
        title: { absolute: title },
        description,
        alternates: { canonical: url },
        openGraph: { type: "website", url, siteName: SITE_NAME, title, description, images: [image] },
        twitter: { card: "summary_large_image", title, description, images: [image.url] },
    };
}

export function guideMetadata(slug: GuideSlug): Metadata {
    const g = GUIDES.find((x) => x.slug === slug)!;
    return pageMetadata(`${slug}/`, g.title, g.description);
}
