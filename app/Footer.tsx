"use client";

export function Footer() {
    const year = new Date().getFullYear();
    return (
        <footer className="w-full text-center text-gray-500 text-sm py-6 mt-12 border-t border-gray-200 dark:border-gray-700">
            © {year} Quizlet to Anki Converter
        </footer>
    );
}
