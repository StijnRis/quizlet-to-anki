export type FaqItem = { question: string; answer: string };

export const SITE_URL = "https://stijnris.github.io/quizlet-to-anki/";
export const ANKI_IMPORT_URL =
    "https://docs.ankiweb.net/importing/intro.html";
export const AUTHOR_NAME = "Stijn Risseeuw";

export const ANKI_IMPORT_STEPS = [
    "Open Anki on your desktop or mobile device.",
    "Click File > Import (or press Ctrl+I / Cmd+I).",
    "Select the .csv file you downloaded from this converter.",
    "Important: Set the Field Separator to Semicolon (;).",
    "Map Field 1 to Front and Field 2 to Back.",
    "Click Import to add your flashcards instantly.",
];

export const IMPORT_FAQ_QUESTION = "How do you import the CSV into Anki?";

const importFaqAnswer = [
    ...ANKI_IMPORT_STEPS.map((step, i) => `${i + 1}. ${step}`),
    `See ${ANKI_IMPORT_URL} for full details.`,
].join(" ");

export const FAQ_ITEMS: FaqItem[] = [
    {
        question: "What does Quizlet to Anki Converter do?",
        answer: "It converts Quizlet flashcard decks into a CSV file you can import into Anki. Paste the deck text, review the extracted cards, and download the CSV.",
    },
    {
        question: "Why Move From Quizlet to Anki?",
        answer: "Anki uses spaced repetition that adapts to how well you remember each card, which is better for long-term retention. It also works fully offline, has no study limits, and lets you own and customize your decks forever.",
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
        question: IMPORT_FAQ_QUESTION,
        answer: importFaqAnswer,
    },
];
