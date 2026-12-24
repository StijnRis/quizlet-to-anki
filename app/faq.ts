export type FaqItem = { question: string; answer: string };

export const FAQ_ITEMS: FaqItem[] = [
    {
        question: "How do I convert a Quizlet set to Anki?",
        answer: "Copy your set from Quizlet, paste it into the box at the top of this page, check the cards, then choose Download Anki deck. Open the .apkg file and Anki imports it with no settings to change.",
    },
    {
        question: "Can I convert a set someone else made?",
        answer: "Yes. Quizlet only offers Export on your own sets, but you can open any set you can see, select the whole page with Ctrl+A (Cmd+A on a Mac), copy it and paste it here. The converter picks the terms and definitions out of the page text.",
    },
    {
        question: "Is my data uploaded anywhere?",
        answer: "No. Reading your cards and building the file both happen in your browser. There is no account and no server that receives your text. A copy of your current deck is kept in this browser so a reload doesn’t lose it; Start over deletes it.",
    },
    {
        question: "Are images and audio included?",
        answer: "Quizlet’s text does not contain them. You can add a picture or recording to any card here before downloading, paste image links into a card, or turn on read-aloud so Anki speaks each card with your device’s voice.",
    },
    {
        question: "Is there a card limit or a paid plan?",
        answer: "No. There is no card limit, no watermark and nothing to pay or sign up for.",
    },
    {
        question: "Will importing again create duplicate cards?",
        answer: "Importing an .apkg again with the same deck name and terms updates the existing notes, so your review history stays. Changing a term creates a new note.",
    },
    {
        question: "Does my Quizlet study progress transfer?",
        answer: "No. Quizlet does not export progress, so Anki treats every card as new.",
    },
    {
        question: "Does it work offline?",
        answer: "Yes. After your first visit the converter keeps working without a connection.",
    },
    {
        question: "Why move from Quizlet to Anki?",
        answer: "Anki schedules each card based on how well you remember it, works fully offline, and keeps your decks in files you control.",
    },
    {
        question: "Is this made by Quizlet or Anki?",
        answer: "No. This is an independent open-source project, not affiliated with or endorsed by Quizlet or Anki.",
    },
];
