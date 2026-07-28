type Flashcard = {
    term: string;
    definition: string;
};

const FlashcardItem = ({ card }: { card: Flashcard }) => (
    <div className="bg-white dark:bg-black/30 border rounded shadow p-3 flex flex-col gap-1 items-center min-h-[120px] max-h-[180px] w-full max-w-[600px] mx-auto overflow-hidden">
        <div
            className="text-sm font-semibold text-center w-full overflow-hidden"
            style={{
                lineHeight: "1.25",
                display: "-webkit-box",
                WebkitLineClamp: 2,
                WebkitBoxOrient: "vertical",
            }}
            title={card.term}
        >
            {card.term}
        </div>
        <div
            className="text-xs text-center text-gray-700 dark:text-gray-200 w-full overflow-hidden"
            style={{
                lineHeight: "1.25",
                display: "-webkit-box",
                WebkitLineClamp: 5,
                WebkitBoxOrient: "vertical",
            }}
            title={card.definition}
        >
            {card.definition}
        </div>
    </div>
);

export const FlashcardGrid = ({ flashcards }: { flashcards: Flashcard[] }) => (
    <div className="mb-4 max-h-[60vh] overflow-y-auto pr-2 grid grid-cols-1 sm:grid-cols-2 gap-3">
        {flashcards.map((card, index) => (
            <FlashcardItem key={index} card={card} />
        ))}
    </div>
);
