import type { Card } from "./parse";

export type ExportSettings = {
    deckName: string;
    reverse: boolean;
    /** Anki speech language such as "es_ES", or "" for no read-aloud. */
    ttsTerm: string;
    ttsDefinition: string;
};

const IMAGE_URL = /https?:\/\/[^\s<>"']+\.(?:png|jpe?g|gif|webp|svg)(?:\?[^\s<>"']*)?/gi;

export function isCloze(card: Card): boolean {
    return /\{\{[^{}]+\}\}/.test(card.term);
}

/** Turn the short form {{word}} into Anki's {{c1::word}}. */
export function normalizeCloze(text: string): string {
    let n = 0;
    for (const m of text.matchAll(/\{\{c(\d+)::/g)) n = Math.max(n, Number(m[1]));
    return text.replace(/\{\{(?!c\d+::)([^{}]+)\}\}/g, (_, inner) => `{{c${++n}::${inner}}}`);
}

export function clozeNumbers(text: string): number[] {
    const found = [...text.matchAll(/\{\{c(\d+)::/g)].map((m) => Number(m[1]));
    return [...new Set(found)].filter((n) => n > 0).sort((a, b) => a - b);
}

/** Escape text for an Anki field, keeping simple formatting and image links. */
export function toHtml(text: string): string {
    return text
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/&lt;(\/?(?:b|i|u|sub|sup)|br\s*\/?)&gt;/gi, "<$1>")
        .replace(/\*\*(?!\s)([^*\n]+?)\*\*/g, "<b>$1</b>")
        .replace(IMAGE_URL, (url) => `<img src="${url}">`)
        .replace(/\n/g, "<br>");
}

export function safeFileName(name: string): string {
    return (
        name.replace(/[\\/:*?"<>|]+/g, " ").replace(/\s+/g, " ").trim().slice(0, 80) ||
        "flashcards"
    );
}

export function cleanTags(tags = ""): string {
    return tags.split(/[\s,]+/).filter(Boolean).join(" ");
}

function quoted(value: string, sep: string): string {
    return value.includes(sep) || /["\n\r]/.test(value) || value.startsWith("#")
        ? `"${value.replace(/"/g, '""')}"`
        : value;
}

export function toCsv(cards: Card[]): string {
    const tagged = cards.some((c) => c.tags);
    return cards
        .map((c) =>
            [c.term, c.definition, ...(tagged ? [cleanTags(c.tags)] : [])]
                .map((v) => quoted(v, ","))
                .join(",")
        )
        .join("\n");
}

/** Tab-separated text with headers, so Anki needs no import settings. */
export function toAnkiText(cards: Card[], settings: ExportSettings): string {
    const basic = settings.reverse ? "Basic (and reversed card)" : "Basic";
    const header = [
        "#separator:Tab",
        "#html:true",
        `#deck:${settings.deckName.trim() || "Quizlet import"}`,
        "#notetype column:1",
        "#tags column:4",
    ];
    const rows = cards.map((c) => {
        const cloze = isCloze(c);
        const front = cloze ? normalizeCloze(c.term) : c.term;
        return [
            cloze ? "Cloze" : basic,
            toHtml(front),
            toHtml(c.definition),
            cleanTags(c.tags),
        ]
            .map((v) => quoted(v, "\t"))
            .join("\t");
    });
    return [...header, ...rows].join("\n");
}

/** Paste into Quizlet's import box: Tab between sides, new line between cards. */
export function toQuizletText(cards: Card[]): string {
    const flat = (v: string) => v.replace(/[\t\n]+/g, " ").trim();
    return cards.map((c) => `${flat(c.term)}\t${flat(c.definition)}`).join("\n");
}

export function toJson(cards: Card[], deckName: string): string {
    return JSON.stringify(
        {
            deck: deckName,
            cards: cards.map(({ term, definition, tags }) => ({ term, definition, tags })),
        },
        null,
        2
    );
}
