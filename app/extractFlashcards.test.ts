import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { extractFlashcards } from "./extractFlashcards";

const dir = dirname(fileURLToPath(import.meta.url));

function loadFixture(slug: string) {
    const pasteText = readFileSync(
        join(dir, `__fixtures__/${slug}-paste.txt`),
        "utf8"
    );
    const expected = JSON.parse(
        readFileSync(join(dir, `__fixtures__/${slug}-expected.json`), "utf8")
    ) as { term: string; definition: string }[];
    return { pasteText, expected };
}

function assertCardsMatch(
    cards: { term: string; definition: string }[],
    expected: { term: string; definition: string }[]
) {
    expect(cards.length).toBe(expected.length);
    expect(cards.map((c) => c.term)).toEqual(expected.map((c) => c.term));

    for (let i = 0; i < expected.length; i++) {
        const got = cards[i].definition.replace(/\s+/g, " ").trim();
        const want = expected[i].definition.replace(/\s+/g, " ").trim();
        expect(got).toBe(want);
    }
}

describe("extractFlashcards", () => {
    it("extracts Atomic Habits Quizlet flashcards from pasted page text", () => {
        const { pasteText, expected } = loadFixture("atomic-habits");
        assertCardsMatch(extractFlashcards(pasteText), expected);
    });

    it("extracts Chapter 7 India and China Establish Empires flashcards", () => {
        const { pasteText, expected } = loadFixture("india-china");
        assertCardsMatch(extractFlashcards(pasteText), expected);
    });
});
