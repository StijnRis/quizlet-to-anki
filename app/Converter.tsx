"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { CardEditor } from "./CardEditor";
import { Practice } from "./Practice";
import { safeFileName, toAnkiText, toCsv, toJson, toQuizletText, type ExportSettings } from "./lib/format";
import { loadSql } from "./lib/loadSql";
import { parseCards, removeDuplicates, type Card, type InputFormat, type ParseOptions, type RowSeparator } from "./lib/parse";

export type Target = "apkg" | "csv" | "quizlet";

const EXAMPLE = "la casa\tthe house\nel perro\tthe dog\nla manzana\tthe apple\nel libro\tthe book\nla ventana\tthe window";

const LANGUAGES = [
    ["", "Off"], ["en_US", "English"], ["es_ES", "Spanish"], ["fr_FR", "French"], ["de_DE", "German"],
    ["it_IT", "Italian"], ["pt_BR", "Portuguese"], ["nl_NL", "Dutch"], ["ja_JP", "Japanese"],
    ["ko_KR", "Korean"], ["zh_CN", "Chinese"], ["ru_RU", "Russian"], ["ar_SA", "Arabic"],
];

const FORMATS: [InputFormat, string][] = [
    ["auto", "Detect automatically"], ["page", "Copied Quizlet page"], ["tab", "Tab"], ["comma", "Comma"],
    ["semicolon", "Semicolon"], ["dash", "Dash ( - )"], ["custom", "Custom"],
];

const DEFAULT_SETTINGS: ExportSettings = { deckName: "", reverse: false, ttsTerm: "", ttsDefinition: "" };
const MAX_FILE = 5 * 1024 * 1024;

/** Quizlet pages show the set name just above the study modes. */
function guessTitle(text: string): string {
    const lines = text.split("\n").map((l) => l.trim()).filter(Boolean);
    let i = lines.findIndex((l, n) => l === "Flashcards" && lines[n + 1] === "Learn");
    while (--i >= 0) {
        if (!/^(groups|save|share)$/i.test(lines[i]) && !/^\d[\d.,]*(\s*\(.*\))?$/.test(lines[i])) {
            return lines[i].slice(0, 80);
        }
    }
    return "";
}

function download(name: string, data: BlobPart, type: string) {
    const url = URL.createObjectURL(new Blob([data], { type }));
    const a = document.createElement("a");
    a.href = url;
    a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function Converter({ target = "apkg" }: { target?: Target }) {
    const storageKey = `q2a:${target}`;
    const [input, setInput] = useState("");
    const [options, setOptions] = useState<ParseOptions>({ format: "auto", rowSeparator: "newline" });
    const [settings, setSettings] = useState(DEFAULT_SETTINGS);
    const [cards, setCards] = useState<Card[]>([]);
    const [skipped, setSkipped] = useState<string[]>([]);
    const [message, setMessage] = useState("");
    const [over, setOver] = useState(false);
    const [busy, setBusy] = useState(false);
    const [practising, setPractising] = useState(false);
    const [printing, setPrinting] = useState(false);
    const [ready, setReady] = useState(false);
    const textarea = useRef<HTMLTextAreaElement>(null);

    const guessed = useMemo(() => guessTitle(input), [input]);
    const exportSettings = { ...settings, deckName: settings.deckName.trim() || guessed || "Quizlet import" };
    const has = cards.length > 0;
    const pasted = useMemo(() => parseCards(input, options), [input, options]);
    const duplicates = useMemo(() => cards.length - removeDuplicates(cards).length, [cards]);

    /** Replace the cards from the paste box; cards from earlier sets stay, edits and all. */
    function reparse(nextInput: string, nextOptions = options, base = cards) {
        const result = parseCards(nextInput, nextOptions);
        setInput(nextInput);
        setOptions(nextOptions);
        setCards([...base.filter((c) => !c.fresh), ...result.cards.map((c) => ({ ...c, fresh: true }))]);
        setSkipped(result.skipped);
        setMessage("");
    }

    useEffect(() => {
        try {
            const saved = JSON.parse(localStorage.getItem(storageKey) ?? "null");
            // Don't overwrite text typed before the page finished loading.
            const typed = textarea.current?.value;
            if (typed) {
                setInput(typed);
                setCards(parseCards(typed).cards.map((c) => ({ ...c, fresh: true })));
            } else if (saved) {
                setInput(saved.input ?? "");
                setOptions(saved.options ?? {});
                setSettings({ ...DEFAULT_SETTINGS, ...saved.settings });
                setCards(saved.cards ?? []);
            }
        } catch {
            // Storage blocked or corrupt: start empty.
        }
        setReady(true);
    }, [storageKey]);

    useEffect(() => {
        if (!ready) return;
        const timer = setTimeout(() => {
            const strip = (list: Card[]) => list.map(({ media: _, ...card }) => card);
            try {
                localStorage.setItem(storageKey, JSON.stringify({ input, options, settings, cards: strip(cards) }));
            } catch {
                // Too large to store; the deck still works until the tab closes.
            }
        }, 400);
        return () => clearTimeout(timer);
    }, [ready, storageKey, input, options, settings, cards]);

    // Fetch the deck builder early so it is cached and the download is instant.
    useEffect(() => {
        if (has && target === "apkg") {
            loadSql().catch(() => {});
            import("./lib/apkg").catch(() => {});
        }
    }, [has, target]);

    useEffect(() => {
        if (!printing) return;
        const done = () => setPrinting(false);
        window.addEventListener("afterprint", done);
        window.print();
        return () => window.removeEventListener("afterprint", done);
    }, [printing]);

    async function readFile(file?: File) {
        if (!file) return;
        if (file.size > MAX_FILE) return setMessage("That file is over 5 MB. Split it into smaller files.");
        if (/\.apkg$|\.colpkg$/i.test(file.name)) {
            return setMessage("That is an Anki package. Export from Anki as “Notes in Plain Text” and upload the .txt file.");
        }
        const text = await file.text();
        let format = options.format;
        if (format === "auto" && /\.csv$/i.test(file.name) && parseCards(text).detected === "page") format = "comma";
        setSettings((s) => ({ ...s, deckName: s.deckName || file.name.replace(/\.[^.]+$/, "") }));
        reparse(text, { ...options, format });
    }

    async function saveApkg() {
        setBusy(true);
        try {
            const [{ buildApkg }, SQL] = await Promise.all([import("./lib/apkg"), loadSql()]);
            const data = await buildApkg(SQL, cards, exportSettings);
            download(`${safeFileName(exportSettings.deckName)}.apkg`, data as BlobPart, "application/octet-stream");
            setMessage("Deck downloaded. Open the .apkg file to add it to Anki.");
        } catch (error) {
            console.error(error);
            setMessage("The .apkg could not be built in this browser. Download the Anki text file instead.");
        } finally {
            setBusy(false);
        }
    }

    const file = (ext: string) => `${safeFileName(exportSettings.deckName)}.${ext}`;
    const saveCsv = () => download(file("csv"), "\uFEFF" + toCsv(cards), "text/csv;charset=utf-8");
    const saveTxt = () => download(file("txt"), toAnkiText(cards, exportSettings), "text/plain;charset=utf-8");
    const saveJson = () => download(file("json"), toJson(cards, exportSettings.deckName), "application/json");
    async function copyQuizlet() {
        const text = toQuizletText(cards);
        try {
            await navigator.clipboard.writeText(text);
            setMessage("Copied. In Quizlet, create a set, choose Import and paste.");
        } catch {
            download(file("quizlet.txt"), text, "text/plain;charset=utf-8");
            setMessage("Copying was blocked, so a text file was downloaded instead.");
        }
    }

    function startOver() {
        if (has && !window.confirm("Delete this deck from the converter?")) return;
        setSettings(DEFAULT_SETTINGS);
        reparse("", { format: "auto", rowSeparator: "newline" }, []);
    }

    const primary = {
        apkg: { label: busy ? "Building deck…" : "Download Anki deck (.apkg)", run: saveApkg },
        csv: { label: "Download CSV", run: saveCsv },
        quizlet: { label: "Copy for Quizlet", run: copyQuizlet },
    }[target];

    return (
        <>
            <div className="wrap bench">
                <div
                    className={`indexcard${over ? " is-over" : ""}`}
                    onDragOver={(e) => { e.preventDefault(); setOver(true); }}
                    onDragLeave={() => setOver(false)}
                    onDrop={(e) => {
                        e.preventDefault();
                        setOver(false);
                        if (e.dataTransfer.files[0]) readFile(e.dataTransfer.files[0]);
                        else reparse(e.dataTransfer.getData("text"));
                    }}
                >
                    <div className="indexcard__head">
                        <label htmlFor="paste">{target === "quizlet" ? "Paste your Anki export" : "Paste your Quizlet set"}</label>
                        <div className="btnrow">
                            <label className="btn btn--small">
                                Upload a file
                                <input type="file" className="sr-only" accept=".txt,.csv,.tsv,text/*" onChange={(e) => { readFile(e.target.files?.[0]); e.target.value = ""; }} />
                            </label>
                            <button type="button" className="btn btn--small" onClick={() => reparse(EXAMPLE)}>Try an example</button>
                        </div>
                    </div>
                    <textarea
                        id="paste"
                        ref={textarea}
                        className="paste"
                        spellCheck={false}
                        placeholder={"Paste here, or drop a .txt or .csv file.\nQuizlet’s Export text and a whole copied set page both work."}
                        value={input}
                        onChange={(e) => reparse(e.target.value)}
                    />
                    <div className="indexcard__foot">
                        <details className="more">
                            <summary>Separators</summary>
                            <div>
                                <label className="field">Between term and definition
                                    <select className="input" value={options.format} onChange={(e) => reparse(input, { ...options, format: e.target.value as InputFormat })}>
                                        {FORMATS.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                                    </select>
                                </label>
                                {options.format === "custom" && (
                                    <label className="field">Custom separator (\t is a tab)
                                        <input className="input" value={options.customSeparator ?? ""} onChange={(e) => reparse(input, { ...options, customSeparator: e.target.value })} />
                                    </label>
                                )}
                                <label className="field">Between cards
                                    <select className="input" value={options.rowSeparator} onChange={(e) => reparse(input, { ...options, rowSeparator: e.target.value as RowSeparator })}>
                                        <option value="newline">New line</option>
                                        <option value="semicolon">Semicolon</option>
                                        <option value="custom">Custom</option>
                                    </select>
                                </label>
                                {options.rowSeparator === "custom" && (
                                    <label className="field">Custom card separator (\n is a new line)
                                        <input className="input" value={options.customRowSeparator ?? ""} onChange={(e) => reparse(input, { ...options, customRowSeparator: e.target.value })} />
                                    </label>
                                )}
                            </div>
                        </details>
                        {skipped.length > 0 && (
                            <p>{skipped.length} line(s) had no definition and were left out, starting with “{skipped[0].slice(0, 50)}”.</p>
                        )}
                        {input.trim() && !has && <p>No cards found yet. Check the separators, or copy the whole set page again.</p>}
                    </div>
                </div>

                <div className="panel">
                    <p className="count" aria-live="polite">
                        {has ? `${cards.length.toLocaleString("en-US")} ${cards.length === 1 ? "card" : "cards"} ready` : "Your cards will show up here"}
                    </p>
                    {pasted.seeMore && (
                        <p className="warning" role="alert">
                            <strong>Cards are missing.</strong> Your paste has {pasted.cards.length}{pasted.total ? ` of the set’s ${pasted.total}` : ""} cards and a “See more” button. On Quizlet, click “See more” until every card is listed, then copy the whole page again. If Quizlet asks you to sign up, log in first.
                        </p>
                    )}
                    {target !== "quizlet" && (
                        <label className="field">Deck name
                            <input className="input" value={settings.deckName} placeholder={guessed || "Quizlet import"} onChange={(e) => setSettings({ ...settings, deckName: e.target.value })} />
                        </label>
                    )}
                    {target === "apkg" && (
                        <>
                            <label className="check">
                                <input type="checkbox" checked={settings.reverse} onChange={(e) => setSettings({ ...settings, reverse: e.target.checked })} />
                                Also make reversed cards (definition first)
                            </label>
                            <details className="more">
                                <summary>Read cards aloud</summary>
                                <div>
                                    {(["ttsTerm", "ttsDefinition"] as const).map((key) => (
                                        <label className="field" key={key}>{key === "ttsTerm" ? "Speak terms in" : "Speak definitions in"}
                                            <select className="input" value={settings[key]} onChange={(e) => setSettings({ ...settings, [key]: e.target.value })}>
                                                {LANGUAGES.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                                            </select>
                                        </label>
                                    ))}
                                </div>
                            </details>
                        </>
                    )}
                    <button type="button" className="btn btn--main" disabled={!has || busy} onClick={primary.run}>{primary.label}</button>
                    <div className="btnrow">
                        {target !== "apkg" && <button type="button" className="btn btn--small" disabled={!has || busy} onClick={saveApkg}>Anki .apkg</button>}
                        <button type="button" className="btn btn--small" disabled={!has} onClick={saveTxt}>Anki .txt</button>
                        {target !== "csv" && <button type="button" className="btn btn--small" disabled={!has} onClick={saveCsv}>CSV</button>}
                        {target !== "quizlet" && <button type="button" className="btn btn--small" disabled={!has} onClick={copyQuizlet}>Copy for Quizlet</button>}
                        <button type="button" className="btn btn--small" disabled={!has} onClick={saveJson}>JSON</button>
                        <button type="button" className="btn btn--small" disabled={!has} onClick={() => setPrinting(true)}>Print cards</button>
                    </div>
                    <p className="status" role="status">{message}</p>
                </div>
            </div>

            {has && (
                <section className="deck-area" aria-label="Your cards">
                    <div className="wrap deck">
                        <div className="deck__bar">
                            <h2>Check your cards</h2>
                            <div className="btnrow">
                                <button type="button" className="btn btn--small" onClick={() => setPractising(true)}>Practise</button>
                                <button type="button" className="btn btn--small" onClick={() => setCards(cards.map((c) => ({ ...c, term: c.definition, definition: c.term })))}>Swap term and definition</button>
                                {duplicates > 0 && <button type="button" className="btn btn--small" onClick={() => setCards(removeDuplicates(cards))}>Remove {duplicates} duplicate(s)</button>}
                                <button type="button" className="btn btn--small" onClick={() => setCards([...cards, { term: "", definition: "" }])}>Add a card</button>
                                <button type="button" className="btn btn--small" onClick={() => { setSettings({ ...settings, deckName: exportSettings.deckName }); reparse("", options, cards.map((c) => ({ ...c, fresh: false }))); textarea.current?.focus(); }}>Add another set</button>
                                <button type="button" className="btn btn--small" onClick={startOver}>Start over</button>
                            </div>
                        </div>
                        <CardEditor cards={cards} onChange={setCards} />
                    </div>
                </section>
            )}

            {practising && <Practice cards={cards} onClose={() => setPractising(false)} />}
            {printing && createPortal(<PrintSheet cards={cards} />, document.body)}
        </>
    );
}

/** Eight cards a page; backs are mirrored so they line up when printed double-sided. */
function PrintSheet({ cards }: { cards: Card[] }) {
    const pages = [];
    for (let i = 0; i < cards.length; i += 8) {
        const group = cards.slice(i, i + 8);
        const backs: (Card | undefined)[] = [];
        for (let j = 0; j < group.length; j += 2) backs.push(group[j + 1], group[j]);
        pages.push(
            <div className="print-page" key={`f${i}`}>
                {group.map((c, n) => <div className="print-card" key={n}>{c.term}</div>)}
            </div>,
            <div className="print-page" key={`b${i}`}>
                {backs.map((c, n) => <div className="print-card" key={n}>{c?.definition}</div>)}
            </div>
        );
    }
    return <div className="print-sheet">{pages}</div>;
}
