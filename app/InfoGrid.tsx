import React from "react";
import { ANKI_IMPORT_URL, FAQ_ITEMS } from "./faq";

const InfoCard = ({
    title,
    children,
}: {
    title: string;
    children: React.ReactNode;
}) => (
    <div className="bg-white/80 dark:bg-black/30 border rounded shadow p-6 flex flex-col items-center w-full max-w-[800px] mx-auto">
        <h3 className="text-lg font-semibold mb-2">{title}</h3>
        <div className="text-center">{children}</div>
    </div>
);

function FaqAnswer({ answer }: { answer: string }) {
    if (!answer.includes(ANKI_IMPORT_URL)) return <>{answer}</>;

    const [before, after] = answer.split(ANKI_IMPORT_URL);
    return (
        <>
            {before}
            <a
                href={ANKI_IMPORT_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 dark:text-blue-400 underline"
            >
                Anki importing documentation
            </a>
            {after}
        </>
    );
}

export const InfoGrid = () => (
    <section className="mt-12 max-w-[1800px] mx-auto text-base text-gray-700 dark:text-gray-300">
        <h2 className="text-2xl font-bold text-center mb-8">
            Frequently Asked Questions
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center">
            {FAQ_ITEMS.map((item) => (
                <InfoCard key={item.question} title={item.question}>
                    <FaqAnswer answer={item.answer} />
                </InfoCard>
            ))}
        </div>
    </section>
);
