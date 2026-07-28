export type FaqItem = { question: string; answer: string };

export const SITE_URL = "https://stijnris.github.io/quizlet-to-anki/";
export const ANKI_IMPORT_URL =
    "https://docs.ankiweb.net/importing/intro.html";

export const FAQ_ITEMS: FaqItem[] = [
    {
        question: "What does Quizlet to Anki Converter do?",
        answer: "It converts Quizlet flashcard decks into a CSV file you can import into Anki. Paste the deck text, review the extracted cards, and download the CSV.",
    },
    {
        question: "Why was Quizlet to Anki Converter created?",
        answer: "Anki works well for spaced repetition, but moving decks from Quizlet is awkward. This converter makes that transfer quick and simple.",
    },
    {
        question: "Is pasted Quizlet data sent to a server?",
        answer: "No. Extraction and CSV creation run entirely in your browser. Nothing is uploaded.",
    },
    {
        question: "Which Quizlet decks can be converted?",
        answer: "Any deck where you can copy the terms and definitions from the Quizlet page as text.",
    },
    {
        question: "Are Quizlet images or audio included in the export?",
        answer: "No. Only text terms and definitions are extracted into the CSV.",
    },
    {
        question: "How do you import the CSV into Anki?",
        answer: `In Anki, go to File > Import and select the downloaded CSV. Set the field separator to Semicolon (;), not comma or tab—this export uses semicolons so commas inside definitions stay intact. Map the first field to Front and the second to Back, then import. See ${ANKI_IMPORT_URL} for full details.`,
    },
];
