import { strToU8, zipSync, type Zippable } from "fflate";
import type { SqlJsStatic } from "sql.js";
import {
    cleanTags,
    clozeNumbers,
    isCloze,
    normalizeCloze,
    toHtml,
    type ExportSettings,
} from "./format";
import type { Card } from "./parse";

// Builds an Anki package (collection schema 11, readable by every Anki app).

const SCHEMA = `
CREATE TABLE col (id integer primary key, crt integer not null, mod integer not null, scm integer not null, ver integer not null, dty integer not null, usn integer not null, ls integer not null, conf text not null, models text not null, decks text not null, dconf text not null, tags text not null);
CREATE TABLE notes (id integer primary key, guid text not null, mid integer not null, mod integer not null, usn integer not null, tags text not null, flds text not null, sfld integer not null, csum integer not null, flags integer not null, data text not null);
CREATE TABLE cards (id integer primary key, nid integer not null, did integer not null, ord integer not null, mod integer not null, usn integer not null, type integer not null, queue integer not null, due integer not null, ivl integer not null, factor integer not null, reps integer not null, lapses integer not null, left integer not null, odue integer not null, odid integer not null, flags integer not null, data text not null);
CREATE TABLE revlog (id integer primary key, cid integer not null, usn integer not null, ease integer not null, ivl integer not null, lastIvl integer not null, factor integer not null, time integer not null, type integer not null);
CREATE TABLE graves (usn integer not null, oid integer not null, type integer not null);
CREATE INDEX ix_notes_usn on notes (usn);
CREATE INDEX ix_cards_usn on cards (usn);
CREATE INDEX ix_revlog_usn on revlog (usn);
CREATE INDEX ix_cards_nid on cards (nid);
CREATE INDEX ix_cards_sched on cards (did, queue, due);
CREATE INDEX ix_revlog_cid on revlog (cid);
CREATE INDEX ix_notes_csum on notes (csum);
`;

const CSS = `.card { font-family: arial; font-size: 22px; text-align: center; color: black; background-color: white; }
img { max-width: 100%; }
.cloze { font-weight: bold; color: #2b3fd6; }
.nightMode .cloze { color: #9db0ff; }`;

async function sha1(text: string): Promise<string> {
    const hash = await crypto.subtle.digest("SHA-1", new TextEncoder().encode(text));
    return [...new Uint8Array(hash)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

/** Stable positive id, so importing the same deck again updates it. */
async function stableId(text: string): Promise<number> {
    return 1_000_000_000_000 + (parseInt((await sha1(text)).slice(0, 10), 16) % 1_000_000_000_000);
}

async function model(kind: "basic" | "reverse" | "cloze", s: ExportSettings, did: number, mod: number) {
    const say = (lang: string, field: string) => (lang ? `\n{{tts ${lang}:${field}}}` : "");
    const names = kind === "cloze" ? ["Text", "Back Extra"] : ["Front", "Back"];
    const template = (name: string, ord: number, q: string, a: string) => ({
        name, ord, qfmt: q, afmt: a, bqfmt: "", bafmt: "", did: null,
    });
    const answer = (field: string, lang: string) =>
        `{{FrontSide}}\n<hr id=answer>\n{{${field}}}${say(lang, field)}`;
    const tmpls =
        kind === "cloze"
            ? [template("Cloze", 0, `{{cloze:Text}}`, `{{cloze:Text}}<br>\n{{Back Extra}}${say(s.ttsDefinition, "Back Extra")}`)]
            : [
                  template("Card 1", 0, `{{Front}}${say(s.ttsTerm, "Front")}`, answer("Back", s.ttsDefinition)),
                  ...(kind === "reverse"
                      ? [template("Card 2", 1, `{{Back}}${say(s.ttsDefinition, "Back")}`, answer("Front", s.ttsTerm))]
                      : []),
              ];
    const label = { basic: "Basic", reverse: "Basic and reversed", cloze: "Cloze" }[kind];
    const speech = [s.ttsTerm, s.ttsDefinition].filter(Boolean).join(" ");
    const id = await stableId(`model:${kind}:${s.ttsTerm}:${s.ttsDefinition}`);
    return {
        id,
        name: `Quizlet to Anki ${label}${speech ? ` (${speech})` : ""}`,
        type: kind === "cloze" ? 1 : 0,
        mod, usn: -1, sortf: 0, did, tmpls,
        flds: names.map((name, ord) => ({ name, ord, sticky: false, rtl: false, font: "Arial", size: 20, media: [] })),
        css: CSS,
        latexPre: "\\documentclass[12pt]{article}\n\\special{papersize=3in,5in}\n\\usepackage{amssymb,amsmath}\n\\pagestyle{empty}\n\\setlength{\\parindent}{0in}\n\\begin{document}\n",
        latexPost: "\\end{document}",
        req: tmpls.map((t) => [t.ord, "any", [kind === "reverse" && t.ord === 1 ? 1 : 0]]),
        tags: [],
        vers: [],
    };
}

function deck(id: number, name: string, mod: number) {
    return {
        id, name, mod, usn: -1, desc: "", dyn: 0, collapsed: false, conf: 1,
        newToday: [0, 0], revToday: [0, 0], lrnToday: [0, 0], timeToday: [0, 0],
        extendNew: 10, extendRev: 50,
    };
}

const DCONF = {
    "1": {
        id: 1, name: "Default", mod: 0, usn: 0, maxTaken: 60, autoplay: true, timer: 0, replayq: true, dyn: false,
        new: { bury: false, delays: [1, 10], initialFactor: 2500, ints: [1, 4, 7], order: 1, perDay: 20 },
        lapse: { delays: [10], leechAction: 1, leechFails: 8, minInt: 1, mult: 0 },
        rev: { bury: false, ease4: 1.3, fuzz: 0.05, ivlFct: 1, maxIvl: 36500, perDay: 200, minSpace: 1 },
    },
};

export async function buildApkg(
    SQL: SqlJsStatic,
    cards: Card[],
    settings: ExportSettings,
    now = Date.now()
): Promise<Uint8Array> {
    const mod = Math.floor(now / 1000);
    const name = settings.deckName.trim() || "Quizlet import";
    const did = await stableId(`deck:${name}`);
    const db = new SQL.Database();
    try {
        db.run(SCHEMA);
        const models: Record<string, Awaited<ReturnType<typeof model>>> = {};
        const media: Record<string, string> = {};
        const files: Zippable = {};
        const mediaNames = new Map<string, number>();
        const seenTerms = new Map<string, number>();
        let cardId = now;

        db.run("BEGIN");
        for (const [i, card] of cards.entries()) {
            const cloze = isCloze(card);
            const kind = cloze ? "cloze" : settings.reverse ? "reverse" : "basic";
            const m = await model(kind, settings, did, mod);
            models[m.id] = m;

            const front = cloze ? normalizeCloze(card.term) : card.term;
            const fields = [toHtml(front), toHtml(card.definition)];

            for (const item of card.media ?? []) {
                const content = await sha1(String.fromCharCode(...item.data.subarray(0, 4096)) + item.data.length);
                const ext = item.name.split(".").pop()?.replace(/[^a-z0-9]/gi, "").toLowerCase() || "bin";
                const fileName = `q2a-${content.slice(0, 16)}.${ext}`;
                if (!mediaNames.has(fileName)) {
                    const n = mediaNames.size;
                    mediaNames.set(fileName, n);
                    media[n] = fileName;
                    files[n] = [item.data, { level: 0 }];
                }
                const isAudio = /^(mp3|ogg|wav|m4a|flac|webm|oga|opus|aac)$/.test(ext);
                fields[1] += isAudio ? `<br>[sound:${fileName}]` : `<br><img src="${fileName}">`;
            }

            // The guid depends on deck and term only: a changed definition updates the note.
            const repeat = seenTerms.get(card.term) ?? 0;
            seenTerms.set(card.term, repeat + 1);
            const guid = (await sha1(`${name}\u001f${card.term}\u001f${repeat}`)).slice(0, 16);
            const noteId = now + i;
            const tags = cleanTags(card.tags);
            const sortField = fields[0].replace(/<[^>]*>/g, "");

            db.run("INSERT INTO notes VALUES (?,?,?,?,-1,?,?,?,?,0,'')", [
                noteId, guid, m.id, mod, tags ? ` ${tags} ` : "",
                fields.join("\u001f"), sortField, parseInt((await sha1(sortField)).slice(0, 8), 16),
            ]);
            const ords = cloze
                ? clozeNumbers(front).map((n) => n - 1)
                : settings.reverse ? [0, 1] : [0];
            for (const ord of ords) {
                db.run("INSERT INTO cards VALUES (?,?,?,?,?,-1,0,0,?,0,0,0,0,0,0,0,0,'')", [
                    cardId++, noteId, did, ord, mod, i + 1,
                ]);
            }
        }

        const conf = {
            activeDecks: [1], curDeck: 1, newSpread: 0, collapseTime: 1200, timeLim: 0,
            estTimes: true, dueCounts: true, curModel: null, nextPos: cards.length + 1,
            sortType: "noteFld", sortBackwards: false, addToCur: true,
        };
        db.run("INSERT INTO col VALUES (1,?,?,?,11,0,0,0,?,?,?,?,'{}')", [
            mod, now, now,
            JSON.stringify(conf),
            JSON.stringify(models),
            JSON.stringify({ "1": deck(1, "Default", mod), [did]: deck(did, name, mod) }),
            JSON.stringify(DCONF),
        ]);
        db.run("COMMIT");

        files["collection.anki2"] = db.export();
        files["media"] = strToU8(JSON.stringify(media));
        return zipSync(files);
    } finally {
        db.close();
    }
}
