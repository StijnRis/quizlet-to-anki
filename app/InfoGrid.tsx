import React from "react";
import {
    ANKI_IMPORT_STEPS,
    ANKI_IMPORT_URL,
    FAQ_ITEMS,
    IMPORT_FAQ_QUESTION,
} from "./faq";

const InfoCard = ({
    title,
    children,
    className = "",
}: {
    title: string;
    children: React.ReactNode;
    className?: string;
}) => (
    <div
        className={`bg-white/80 dark:bg-black/30 border rounded shadow p-6 flex flex-col items-center w-full max-w-[800px] mx-auto ${className}`}
    >
        <h3 className="text-lg font-semibold mb-2">{title}</h3>
        <div className="text-center w-full">{children}</div>
    </div>
);

function ImportFaqBody() {
    return (
        <>
            <ol className="list-decimal list-inside space-y-2 text-left">
                {ANKI_IMPORT_STEPS.map((step) => (
                    <li key={step}>{step}</li>
                ))}
            </ol>
            <p className="mt-4 text-sm">
                Full details:{" "}
                <a
                    href={ANKI_IMPORT_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 dark:text-blue-400 underline"
                >
                    Anki importing documentation
                </a>
            </p>
        </>
    );
}

export const InfoGrid = () => (
    <section className="mt-12 max-w-[1800px] mx-auto text-base text-gray-700 dark:text-gray-300">
        <h2 className="text-2xl font-bold text-center mb-8">
            Frequently Asked Questions
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center">
            {FAQ_ITEMS.map((item) =>
                item.question === IMPORT_FAQ_QUESTION ? (
                    <InfoCard
                        key={item.question}
                        title={item.question}
                        className="md:col-span-3"
                    >
                        <ImportFaqBody />
                    </InfoCard>
                ) : (
                    <InfoCard key={item.question} title={item.question}>
                        {item.answer}
                    </InfoCard>
                )
            )}
        </div>
    </section>
);
