"use client";

import { useEffect, useRef, useState } from "react";
import type { Card } from "./lib/parse";

function shuffle<T>(list: T[]): T[] {
    const out = [...list];
    for (let i = out.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
}

export function Practice({ cards, onClose }: { cards: Card[]; onClose: () => void }) {
    const dialog = useRef<HTMLDialogElement>(null);
    const [queue, setQueue] = useState(() => shuffle(cards));
    const [back, setBack] = useState(false);
    const card = queue[0];

    useEffect(() => {
        if (!dialog.current?.open) dialog.current?.showModal();
    }, []);

    const next = (again: boolean) => {
        setQueue(again ? [...queue.slice(1), card] : queue.slice(1));
        setBack(false);
    };

    return (
        <dialog ref={dialog} className="practice" onClose={onClose} aria-label="Practise your cards">
            {card ? (
                <>
                    <p>{queue.length} left. Select the card to turn it over.</p>
                    <button type="button" className="flip" autoFocus onClick={() => setBack(!back)} aria-live="polite">
                        {back ? card.definition : card.term}
                    </button>
                    <div className="btnrow">
                        <button type="button" className="btn" onClick={() => next(true)}>Show again later</button>
                        <button type="button" className="btn" onClick={() => next(false)}>I knew it</button>
                        <button type="button" className="btn" style={{ marginLeft: "auto" }} onClick={onClose}>Close</button>
                    </div>
                </>
            ) : (
                <>
                    <p className="count">You got through all {cards.length}.</p>
                    <div className="btnrow" style={{ marginTop: "1rem" }}>
                        <button type="button" className="btn" onClick={() => setQueue(shuffle(cards))}>Go again</button>
                        <button type="button" className="btn" onClick={onClose}>Close</button>
                    </div>
                </>
            )}
        </dialog>
    );
}
