export type Flashcard = { term: string; definition: string };

const SECTION_HEADERS = [
    "terms in this set",
    "términos en este conjunto",
    "termes de cet ensemble",
    "begriffe in diesem set",
    "termini in questo set",
    "termen in deze set",
];

/** Exact line matches only — avoid truncating defs that start with these words. */
const FOOTER_MARKERS = [
    "About us",
    "About Quizlet",
    "For Students",
    "For teachers",
    "For students",
    "Resources",
    "Quizlet for Schools",
    "Language",
    "Acerca de Quizlet",
    "Para estudiantes",
    "Para profesores",
    "Recursos",
    "Quizlet para escuelas",
    "Idioma",
    "À propos de Quizlet",
    "Pour les étudiants",
    "Pour les enseignants",
    "Ressources",
    "Quizlet pour les écoles",
    "Langue",
    "Über Quizlet",
    "Für Schüler",
    "Für Lehrer",
    "Ressourcen",
    "Quizlet für Schulen",
    "Sprache",
    "Informazioni su Quizlet",
    "Per studenti",
    "Per insegnanti",
    "Risorse",
    "Quizlet per le scuole",
    "Lingua",
    "Over Quizlet",
    "Voor studenten",
    "Voor docenten",
    "Bronnen",
    "Quizlet voor scholen",
    "Taal",
];

/** Quizlet lists at most this many cards before showing a "See more" button. */
export const PAGE_LIMIT = 150;

const SEE_MORE = new Set([
    "see more",
    "ver más",
    "voir plus",
    "mehr anzeigen",
    "mostra altro",
    "meer weergeven",
]);

const QUESTION_STARTERS =
    /^(what|what's|why|how|are|is|explain|according|when|where|who|which|do|does|can|could|should|in addition)\b/i;

const LIST_ITEM = /^\d+[.)]\s/;
const ENDS_SENTENCE = /[.!?]"?$/;

function wordCount(line: string): number {
    return line.trim().split(/\s+/).filter(Boolean).length;
}

function isStrongTerm(line: string): boolean {
    if (LIST_ITEM.test(line)) return false;
    if (line.toLowerCase().includes("profile picture")) return false;
    if (/^\d+$/.test(line)) return false;
    if (line.includes("=")) return false;

    if (line.endsWith("?")) return true;
    // Question-like prompts without trailing ?; exclude full sentences ending in .
    if (
        QUESTION_STARTERS.test(line) &&
        line.length < 150 &&
        !ENDS_SENTENCE.test(line)
    ) {
        return true;
    }

    // Short vocab / section labels
    return (
        line.length <= 60 &&
        wordCount(line) <= 8 &&
        !ENDS_SENTENCE.test(line)
    );
}

function parseExpectedCount(headerLine: string): number | null {
    const m = headerLine.match(/\((\d+)\)/);
    return m ? Number(m[1]) : null;
}

function sliceDeck(text: string): { lines: string[]; expectedCount: number | null } {
    const rawLines = text.split("\n").map((l) => l.trimEnd());

    let startIdx = rawLines.findIndex((l) =>
        SECTION_HEADERS.some((header) => l.toLowerCase().startsWith(header))
    );

    let expectedCount: number | null = null;
    if (startIdx !== -1) {
        expectedCount = parseExpectedCount(rawLines[startIdx]);
        startIdx++;
    } else {
        startIdx = rawLines.findIndex(
            (l, i) => i < rawLines.length - 1 && l.trim() && rawLines[i + 1].trim()
        );
    }

    const footerSet = new Set(FOOTER_MARKERS.map((m) => m.toLowerCase()));
    let endIdx = rawLines.findIndex(
        (l, i) => i >= startIdx && footerSet.has(l.trim().toLowerCase())
    );
    if (endIdx === -1) endIdx = rawLines.length;

    const lines = rawLines
        .slice(Math.max(0, startIdx), endIdx)
        .map((l) => l.trim())
        .filter(Boolean);

    return { lines, expectedCount };
}

function extractWithCount(lines: string[], expectedCount: number): Flashcard[] {
    const flashcards: Flashcard[] = [];
    let i = 0;

    while (flashcards.length < expectedCount && i < lines.length) {
        const term = lines[i++];
        if (i >= lines.length) break;

        const defParts = [lines[i++]];
        const remainingAfter = expectedCount - flashcards.length - 1;

        while (i < lines.length) {
            const linesLeft = lines.length - i;
            const needAbsorb =
                remainingAfter === 0 ||
                (linesLeft > remainingAfter * 2 && !isStrongTerm(lines[i]));

            if (!needAbsorb) break;
            defParts.push(lines[i++]);
        }

        const definition = defParts.join("\n").trim();
        if (
            !term ||
            !definition ||
            term.toLowerCase().includes("profile picture") ||
            definition.toLowerCase().includes("profile picture")
        ) {
            continue;
        }
        flashcards.push({ term, definition });
    }

    return flashcards;
}

/** Fallback when the set size is unknown: pair lines, joining soft continuations. */
function extractHeuristic(lines: string[]): Flashcard[] {
    const flashcards: Flashcard[] = [];
    let term: string | null = null;
    let defLines: string[] = [];

    const pushCard = () => {
        if (!term) return;
        const definition = defLines.join("\n").trim();
        if (!definition) return;
        flashcards.push({ term, definition });
        term = null;
        defLines = [];
    };

    for (const line of lines) {
        if (
            term &&
            defLines.length > 0 &&
            isStrongTerm(line) &&
            !LIST_ITEM.test(line)
        ) {
            // Only split onto a new term when the previous def looks finished
            // or the candidate is a clear question.
            const prev = defLines[defLines.length - 1];
            if (line.endsWith("?") || ENDS_SENTENCE.test(prev) || !isStrongTerm(prev)) {
                pushCard();
                term = line;
                continue;
            }
        }

        if (!term) {
            term = line;
            continue;
        }
        defLines.push(line);
    }
    pushCard();
    return flashcards;
}

function extractLines(lines: string[], expectedCount: number | null): Flashcard[] {
    if (lines.length < 2) return [];

    if (expectedCount && expectedCount > 0) {
        return extractWithCount(lines, expectedCount);
    }
    return extractHeuristic(lines);
}

export type PageResult = {
    cards: Flashcard[];
    /** A "See more" button was copied and cards are missing. */
    seeMore: boolean;
    /** The set size from the page's header. */
    total: number | null;
};

export function extractPage(text: string): PageResult {
    const { lines, expectedCount: total } = sliceDeck(text);
    const end = lines.findIndex((l) => SEE_MORE.has(l.toLowerCase()));
    if (end === -1) return { cards: extractLines(lines, total), seeMore: false, total };

    const listed = lines.slice(0, end);
    let cards = extractLines(listed, total);

    // With exactly 150 cards listed, reading them as 150 keeps long definitions whole.
    const first = extractLines(listed, PAGE_LIMIT);
    if (first.length === PAGE_LIMIT) {
        // If more cards follow, they all pile up on the 150th.
        const piled = first[PAGE_LIMIT - 1].definition.split("\n").length;
        const more = cards.length > PAGE_LIMIT && piled > 2 * (cards.length - PAGE_LIMIT);
        if (!more) cards = first;
    }

    // The button can stay after every card was loaded, so compare with the header.
    const seeMore =
        total === null
            ? cards.length === PAGE_LIMIT
            : total > PAGE_LIMIT && cards.length < total;
    return { cards, seeMore, total };
}

export function extractFlashcards(text: string): Flashcard[] {
    return extractPage(text).cards;
}
