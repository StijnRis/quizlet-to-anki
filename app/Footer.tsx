"use client";

import { AUTHOR_NAME } from "./faq";

function HeartIcon() {
    return (
        <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            className="inline-block w-4 h-4 mx-1 text-red-500 align-[-2px]"
            fill="currentColor"
        >
            <path d="M12 21s-6.7-4.35-9.33-7.4C.5 11.2.5 8.1 2.6 6.3c1.8-1.6 4.5-1.3 6.1.4L12 10l3.3-3.3c1.6-1.7 4.3-2 6.1-.4 2.1 1.8 2.1 4.9-.07 7.3C18.7 16.65 12 21 12 21z" />
        </svg>
    );
}

export function Footer() {
    const year = new Date().getFullYear();
    return (
        <footer className="w-full text-center text-gray-500 text-sm py-6 mt-12 border-t border-gray-200 dark:border-gray-700 space-y-2">
            <p>© {year} Quizlet to Anki Converter</p>
            <p className="flex items-center justify-center gap-0.5">
                Made with <HeartIcon /> by {AUTHOR_NAME}
            </p>
        </footer>
    );
}
