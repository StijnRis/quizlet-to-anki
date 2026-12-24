import { unzipSync } from "fflate";
import { readFileSync } from "node:fs";
import initSqlJs from "sql.js";
import { describe, expect, it } from "vitest";
import { buildApkg } from "./apkg";
import { toAnkiText, toCsv, toHtml, normalizeCloze } from "./format";
import { parseCards, removeDuplicates } from "./parse";

const settings = { deckName: "Test", reverse: false, ttsTerm: "", ttsDefinition: "" };
const pairs = (text: string, o = {}) =>
    parseCards(text, o).cards.map((c) => [c.term, c.definition]);

describe("parseCards", () => {
    it("reads Quizlet's default export (tab and new line)", () => {
        expect(pairs("hola\thello\nadiós\tgoodbye, see you")).toEqual([
            ["hola", "hello"],
            ["adiós", "goodbye, see you"],
        ]);
    });
    it("keeps multi-line definitions and reads a third column as a tag", () => {
        const { cards } = parseCards("a\tone\ntwo\nb\tthree\tchapter1");
        expect(cards).toEqual([
            { term: "a", definition: "one\ntwo" },
            { term: "b", definition: "three", tags: "chapter1" },
        ]);
    });
    it("reads quoted CSV and skips a header row", () => {
        expect(pairs('Term,Definition\n"a, b","line1\nline2 ""q"""', { format: "comma" })).toEqual([
            ["a, b", 'line1\nline2 "q"'],
        ]);
    });
    it("supports dash and custom separators", () => {
        expect(pairs("a - one\nb - two")).toEqual([["a", "one"], ["b", "two"]]);
        expect(
            pairs("a::one|b::two", {
                format: "custom",
                customSeparator: "::",
                rowSeparator: "custom",
                customRowSeparator: "|",
            })
        ).toEqual([["a", "one"], ["b", "two"]]);
    });
    it("reads an Anki text export", () => {
        const { cards } = parseCards("#separator:tab\n#html:true\n#tags column:3\na\tx<br>y &amp; z\tt1");
        expect(cards).toEqual([{ term: "a", definition: "x\ny & z", tags: "t1" }]);
    });
    it("reads back its own Anki text file", () => {
        const cards = [{ term: "a\nb", definition: 'say "x"', tags: "t" }];
        const result = parseCards(toAnkiText(cards, settings));
        expect(result.cards).toEqual(cards);
    });
    it("auto-detects copied Quizlet pages", () => {
        for (const slug of ["atomic-habits", "india-china"]) {
            const paste = readFileSync(`app/__fixtures__/${slug}-paste.txt`, "utf8");
            const expected = JSON.parse(readFileSync(`app/__fixtures__/${slug}-expected.json`, "utf8"));
            const result = parseCards(paste);
            expect(result.detected).toBe("page");
            expect(result.cards.length).toBe(expected.length);
        }
    });
    it("removes exact duplicates", () => {
        expect(removeDuplicates([{ term: "A", definition: "b" }, { term: "a", definition: "b " }])).toHaveLength(1);
    });
});

describe("exports", () => {
    it("quotes CSV fields", () => {
        expect(toCsv([{ term: "a;b,c", definition: 'say "hi"\nnow' }])).toBe('"a;b,c","say ""hi""\nnow"');
    });
    it("escapes HTML but keeps simple formatting and image links", () => {
        expect(toHtml("<script> <b>x</b> **y** https://e.com/a.png")).toBe(
            '&lt;script&gt; <b>x</b> <b>y</b> <img src="https://e.com/a.png">'
        );
    });
    it("numbers short cloze markers", () => {
        expect(normalizeCloze("{{a}} and {{b}}")).toBe("{{c1::a}} and {{c2::b}}");
    });
    it("writes Anki headers", () => {
        expect(toAnkiText([{ term: "a", definition: "b" }], settings)).toContain("#separator:Tab");
    });
    it("builds an apkg with reversed cards, cloze and media", async () => {
        const SQL = await initSqlJs();
        const zip = unzipSync(
            await buildApkg(
                SQL,
                [
                    { term: "a", definition: "b", media: [{ name: "x.png", data: new Uint8Array([1, 2, 3]) }] },
                    { term: "{{Paris}} is in {{France}}", definition: "" },
                ],
                { ...settings, reverse: true }
            )
        );
        const db = new SQL.Database(zip["collection.anki2"]);
        expect(db.exec("select count(*) from notes")[0].values[0][0]).toBe(2);
        expect(db.exec("select count(*) from cards")[0].values[0][0]).toBe(4);
        expect(Object.values(JSON.parse(new TextDecoder().decode(zip.media)))).toHaveLength(1);
        db.close();
    });
});

describe("Quizlet's See more button", () => {
    const page = (count: number, after: string[] = []) =>
        [
            "Terms in this set (199)",
            ...Array.from({ length: count }, (_, i) => [`Country ${i}`, `Capital ${i}`]).flat(),
            ...after,
        ].join("\n");

    it("flags a page cut off at 150 cards and ignores what follows the button", () => {
        const result = parseCards(page(150, ["See more", "Students also studied", "Europe", "44 terms"]));
        expect(result.seeMore).toBe(true);
        expect(result.cards).toHaveLength(150);
        expect(result.cards[149].definition).toBe("Capital 149");
    });

    it("reads every listed card and reports the ones still missing", () => {
        const paste = readFileSync("app/__fixtures__/countries-paste.txt", "utf8");
        const result = parseCards(paste);
        expect(result.cards).toHaveLength(200);
        expect(result.cards.every((c) => /^What .*\?$/.test(c.definition))).toBe(true);
        expect(result.cards[199].term).toBe("St. Vincent & The Grenadines");
        expect(result).toMatchObject({ seeMore: true, total: 209 });
    });

    it("does not warn when every card is listed and the button stayed", () => {
        expect(parseCards(page(199, ["See more"])).seeMore).toBe(false);
    });

    it("flags 150 cards with long definitions, even if their lines add up to more", () => {
        const long = Array.from({ length: 150 }, (_, i) => [`Term ${i}`, "First line.", "Second line."]).flat();
        const result = parseCards(["Terms in this set (160)", ...long, "See more"].join("\n"));
        expect(result.seeMore).toBe(true);
        expect(result.cards).toHaveLength(150);
    });

    it("does not flag other sizes, or 150 cards without the button", () => {
        expect(parseCards(page(150)).seeMore).toBe(false);
        expect(parseCards(page(149)).seeMore).toBe(false);
        expect(parseCards(page(199)).seeMore).toBe(false);
    });
});
