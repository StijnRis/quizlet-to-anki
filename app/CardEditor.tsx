"use client";

import { useState } from "react";
import type { Card } from "./lib/parse";

const PAGE = 60;

export function CardEditor({ cards, onChange }: { cards: Card[]; onChange: (cards: Card[]) => void }) {
    const [shown, setShown] = useState(PAGE);
    const update = (index: number, patch: Partial<Card>) =>
        onChange(cards.map((c, i) => (i === index ? { ...c, ...patch } : c)));

    async function attach(index: number, file?: File) {
        if (!file) return;
        const data = new Uint8Array(await file.arrayBuffer());
        update(index, { media: [...(cards[index].media ?? []), { name: file.name, data }] });
    }

    return (
        <>
            <ol className="cards">
                {cards.slice(0, shown).map((card, i) => (
                    <li className="card" key={i}>
                        <textarea className="term" rows={1} aria-label={`Term ${i + 1}`} value={card.term} onChange={(e) => update(i, { term: e.target.value })} />
                        <textarea rows={2} aria-label={`Definition ${i + 1}`} value={card.definition} onChange={(e) => update(i, { definition: e.target.value })} />
                        <div className="card__foot">
                            <label>
                                Add image or audio
                                <input type="file" className="sr-only" accept="image/*,audio/*" onChange={(e) => { attach(i, e.target.files?.[0]); e.target.value = ""; }} />
                            </label>
                            {card.media?.map((m, n) => (
                                <button type="button" className="linkbtn" key={n} title="Remove this file" onClick={() => update(i, { media: card.media!.filter((_, x) => x !== n) })}>
                                    {m.name} ✕
                                </button>
                            ))}
                            <button type="button" className="linkbtn" style={{ marginLeft: "auto" }} aria-label={`Delete card ${i + 1}`} onClick={() => onChange(cards.filter((_, x) => x !== i))}>
                                Delete
                            </button>
                        </div>
                    </li>
                ))}
            </ol>
            {cards.length > shown && (
                <p style={{ marginTop: "1rem" }}>
                    <button type="button" className="btn" onClick={() => setShown(shown + PAGE * 4)}>
                        Show more ({cards.length - shown} hidden, all are exported)
                    </button>
                </p>
            )}
            {cards.some((c) => c.media?.length) && (
                <p style={{ marginTop: "0.75rem" }}>Added files go into the .apkg only, and are not kept if you reload the page.</p>
            )}
        </>
    );
}
