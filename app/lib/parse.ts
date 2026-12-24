import { extractPage } from "../extractFlashcards";

export type CardMedia = { name: string; data: Uint8Array };
export type Card = {
    term: string;
    definition: string;
    tags?: string;
    media?: CardMedia[];
    /** Came from the text now in the paste box, so a re-parse replaces it. */
    fresh?: boolean;
};

export type InputFormat =
    | "auto"
    | "page"
    | "tab"
    | "comma"
    | "semicolon"
    | "dash"
    | "custom";
export type RowSeparator = "newline" | "semicolon" | "custom";

export type ParseOptions = {
    format?: InputFormat;
    customSeparator?: string;
    rowSeparator?: RowSeparator;
    customRowSeparator?: string;
};

export type ParseResult = {
    cards: Card[];
    detected: Exclude<InputFormat, "auto">;
    /** Rows that had no definition, so no card could be made from them. */
    skipped: string[];
    /** The copied page stopped at a "See more" button, so cards are missing. */
    seeMore?: boolean;
    /** The set size a copied page reports. */
    total?: number | null;
};

const PAGE_HEADER =
    /^(terms in this set|términos en este conjunto|termes de cet ensemble|begriffe in diesem set|termini in questo set|termen in deze set)/im;

const HEADER_TERMS = /^(term|front|word|question|begrip|terme|begriff)$/i;
const HEADER_DEFS = /^(definition|back|meaning|answer|definitie|définition)$/i;

const SEPARATORS = { tab: "\t", comma: ",", semicolon: ";", dash: " - " };

export function detectFormat(text: string): Exclude<InputFormat, "auto"> {
    if (PAGE_HEADER.test(text)) return "page";
    const lines = text.split("\n").filter((l) => l.trim());
    const share = (sep: string) =>
        lines.filter((l) => l.includes(sep)).length / (lines.length || 1);
    if (share("\t") >= 0.5) return "tab";
    // Weaker separators must be on nearly every line, or prose would match.
    if (share(";") >= 0.9) return "semicolon";
    if (share(" - ") >= 0.9) return "dash";
    if (share(",") >= 0.9) return "comma";
    return "page";
}

/** Split into rows of fields. Fields wrapped in quotes may span lines. */
function tokenize(text: string, sep: string, rowSep: string): string[][] {
    const rows: string[][] = [];
    let row: string[] = [];
    let i = 0;
    const endsField = (at: number) =>
        at >= text.length ||
        text.startsWith(sep, at) ||
        text.startsWith(rowSep, at);

    while (i <= text.length) {
        let field: string | null = null;
        if (text[i] === '"') {
            let j = i + 1;
            let value = "";
            while (j < text.length) {
                if (text[j] !== '"') value += text[j++];
                else if (text[j + 1] === '"') {
                    value += '"';
                    j += 2;
                } else break;
            }
            // Only a real quoted field if the quote closes at a boundary.
            if (text[j] === '"' && endsField(j + 1)) {
                field = value;
                i = j + 1;
            }
        }
        if (field === null) {
            let j = i;
            while (!endsField(j)) j++;
            field = text.slice(i, j);
            i = j;
        }
        row.push(field);
        if (text.startsWith(sep, i)) i += sep.length;
        else {
            rows.push(row);
            row = [];
            if (i >= text.length) break;
            i += rowSep.length;
        }
    }
    return rows;
}

function plainFromHtml(value: string): string {
    return value
        .replace(/<br\s*\/?>/gi, "\n")
        .replace(/<\/?(div|p|span|font)[^>]*>/gi, "")
        .replace(/&nbsp;/g, " ")
        .replace(/&lt;/g, "<")
        .replace(/&gt;/g, ">")
        .replace(/&quot;/g, '"')
        .replace(/&amp;/g, "&");
}

export function parseCards(
    input: string,
    options: ParseOptions = {}
): ParseResult {
    let text = input.replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n");
    let format = options.format ?? "auto";
    let sep = "";
    let tagsColumn: number | null = null;
    // Columns that describe a note rather than hold its text.
    const metaColumns: number[] = [];
    let isHtml = false;

    // Text files exported by Anki start with "#key:value" header lines.
    if (/^#(separator|html|tags column|deck|notetype)/i.test(text)) {
        const lines = text.split("\n");
        let n = 0;
        for (; n < lines.length && lines[n].startsWith("#"); n++) {
            const [key, value = ""] = lines[n].slice(1).split(":");
            const name = value.trim().toLowerCase();
            if (key === "separator") {
                sep =
                    { tab: "\t", comma: ",", semicolon: ";", pipe: "|" }[
                        name
                    ] ?? value;
            }
            if (key === "tags column") tagsColumn = Number(value) - 1;
            if (/^(notetype|deck|guid) column$/.test(key)) {
                metaColumns.push(Number(value) - 1);
            }
            if (key === "html") isHtml = name === "true";
        }
        text = lines.slice(n).join("\n");
        sep ||= "\t";
        format = "custom";
    }

    if (format === "auto") format = detectFormat(text);
    if (format === "page") {
        return { ...extractPage(text), detected: "page", skipped: [] };
    }

    if (!sep) {
        sep =
            format === "custom"
                ? (options.customSeparator ?? "").replace(/\\t/g, "\t")
                : SEPARATORS[format];
    }
    const rowSep =
        options.rowSeparator === "semicolon"
            ? ";"
            : options.rowSeparator === "custom"
              ? (options.customRowSeparator ?? "").replace(/\\n/g, "\n")
              : "\n";
    if (!sep || !rowSep || sep === rowSep) {
        return { cards: [], detected: format, skipped: [] };
    }

    const cards: Card[] = [];
    const skipped: string[] = [];
    const clean = (v: string) => (isHtml ? plainFromHtml(v) : v).trim();

    for (const fields of tokenize(text.trim(), sep, rowSep)) {
        let tags: string | undefined;
        if (tagsColumn !== null && fields.length > tagsColumn) {
            tags = fields[tagsColumn].trim() || undefined;
        }
        const drop = [...metaColumns, ...(tagsColumn === null ? [] : [tagsColumn])];
        if (drop.length && fields.length > 1) {
            fields.splice(0, fields.length, ...fields.filter((_, i) => !drop.includes(i)));
        }
        if (fields.length === 1) {
            const line = clean(fields[0]);
            if (!line) continue;
            // A cloze sentence is a whole card on its own.
            if (/\{\{[^{}]+\}\}/.test(line)) {
                cards.push({ term: line, definition: "" });
                continue;
            }
            // A line without a separator continues the previous definition.
            const last = cards[cards.length - 1];
            if (last && rowSep === "\n") last.definition += `\n${line}`;
            else skipped.push(line);
            continue;
        }
        const [first, second, ...rest] = fields;
        const term = clean(first);
        let definition = clean(second);
        if (rest.length) {
            // In tab-separated files a third column is a topic or tag.
            if (sep === "\t") tags ??= rest.join(" ").trim() || undefined;
            else definition = clean([second, ...rest].join(sep));
        }
        if (!term && !definition) continue;
        if (!term || (!definition && !/\{\{[^{}]+\}\}/.test(term))) {
            skipped.push(term || definition);
            continue;
        }
        if (
            !cards.length &&
            HEADER_TERMS.test(term) &&
            HEADER_DEFS.test(definition)
        ) {
            continue;
        }
        cards.push(tags ? { term, definition, tags } : { term, definition });
    }

    return { cards, detected: format, skipped };
}

export function cardKey(card: Card): string {
    return `${card.term.trim().toLowerCase()}\u0000${card.definition
        .trim()
        .toLowerCase()}`;
}

export function removeDuplicates(cards: Card[]): Card[] {
    const seen = new Set<string>();
    return cards.filter((c) => {
        const key = cardKey(c);
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
    });
}
