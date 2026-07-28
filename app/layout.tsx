import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { AUTHOR_NAME, FAQ_ITEMS, SITE_URL } from "./faq";
import { Footer } from "./Footer";
import "./globals.css";

const geistSans = Geist({
    variable: "--font-geist-sans",
    subsets: ["latin"],
});

const geistMono = Geist_Mono({
    variable: "--font-geist-mono",
    subsets: ["latin"],
});

const title = "Quizlet to Anki Converter | Free & Private Online Tool";
const description =
    "Convert your Quizlet flashcards into Anki CSV format instantly in your browser. 100% free, private, and no sign-up required.";

export const metadata: Metadata = {
    metadataBase: new URL(SITE_URL),
    title,
    description,
    keywords: [
        "Quizlet to Anki",
        "Quizlet Anki converter",
        "import Quizlet to Anki",
        "Quizlet CSV",
        "Anki CSV import",
        "free Quizlet converter",
    ],
    authors: [{ name: AUTHOR_NAME }],
    alternates: {
        canonical: SITE_URL,
    },
    openGraph: {
        title: "Quizlet to Anki Converter | Free Online Tool",
        description:
            "Convert Quizlet flashcards to Anki CSV files instantly. Client-side, fast, and private.",
        type: "website",
        url: SITE_URL,
        siteName: "Quizlet to Anki Converter",
        images: [
            {
                url: "og-image.png",
                width: 1200,
                height: 630,
                alt: "Quizlet to Anki Converter - free private online tool",
            },
        ],
    },
    twitter: {
        card: "summary_large_image",
        title: "Quizlet to Anki Converter | Free Online Tool",
        description:
            "Convert Quizlet flashcards to Anki CSV files instantly. Client-side, fast, and private.",
        images: ["og-image.png"],
    },
    robots: {
        index: true,
        follow: true,
    },
    icons: {
        icon: [
            {
                url: `${SITE_URL}favicon.svg`,
                type: "image/svg+xml",
            },
        ],
    },
};

const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
        {
            "@type": "WebApplication",
            "@id": `${SITE_URL}#app`,
            name: "Quizlet to Anki Converter",
            url: SITE_URL,
            applicationCategory: "EducationalApplication",
            operatingSystem: "All",
            offers: {
                "@type": "Offer",
                price: "0",
                priceCurrency: "USD",
            },
            description:
                "Convert Quizlet flashcard decks into CSV format easily for Anki import directly in your browser.",
            author: {
                "@type": "Person",
                name: AUTHOR_NAME,
            },
        },
        {
            "@type": "FAQPage",
            "@id": `${SITE_URL}#faq`,
            mainEntity: FAQ_ITEMS.map((item) => ({
                "@type": "Question",
                name: item.question,
                acceptedAnswer: {
                    "@type": "Answer",
                    text: item.answer,
                },
            })),
        },
    ],
};

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html lang="en">
            <body
                className={`${geistSans.variable} ${geistMono.variable} antialiased`}
            >
                <script
                    type="application/ld+json"
                    dangerouslySetInnerHTML={{
                        __html: JSON.stringify(structuredData),
                    }}
                />
                {children}
                <Footer />
            </body>
        </html>
    );
}
