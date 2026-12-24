import Link from "next/link";
import { Footer, JsonLd, TopBar } from "./Chrome";
import { Converter } from "./Converter";
import { FAQ_ITEMS } from "./faq";
import { AUTHOR_NAME, GUIDES, pageMetadata, SITE_URL } from "./site";

export const metadata = pageMetadata(
    "",
    "Quizlet to Anki Converter: Free .apkg Export, No Sign-Up",
    "Convert a Quizlet set to an Anki deck in your browser. Works with Export text or a copied set page, including other people’s sets. No account, no card limit."
);

const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
        { "@type": "WebSite", "@id": `${SITE_URL}#site`, name: "Quizlet to Anki", url: SITE_URL },
        {
            "@type": "WebApplication",
            "@id": `${SITE_URL}#app`,
            name: "Quizlet to Anki Converter",
            url: SITE_URL,
            applicationCategory: "EducationalApplication",
            operatingSystem: "Any",
            browserRequirements: "Requires JavaScript",
            isAccessibleForFree: true,
            offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
            featureList: ["Anki .apkg export", "CSV, text and JSON export", "Reversed and cloze cards", "Images and audio on cards", "Read-aloud", "Printable flashcards", "Works offline"],
            screenshot: `${SITE_URL}og-image.png`,
            author: { "@type": "Person", name: AUTHOR_NAME },
        },
        {
            "@type": "FAQPage",
            "@id": `${SITE_URL}#faq`,
            mainEntity: FAQ_ITEMS.map((item) => ({ "@type": "Question", name: item.question, acceptedAnswer: { "@type": "Answer", text: item.answer } })),
        },
    ],
};

export default function Home() {
    return (
        <>
            <JsonLd data={structuredData} />
            <main>
                <div className="desk desk--tool">
                    <TopBar />
                    <div className="wrap intro">
                        <h1>Quizlet to Anki converter</h1>
                        <p>Paste a set, check the cards, download an Anki deck. Free, no account, and your cards never leave your browser.</p>
                    </div>
                    <Converter />
                </div>

                <section className="section">
                    <div className="wrap">
                        <h2>How to move a Quizlet set to Anki</h2>
                        <ol className="steps">
                            <li>
                                <h3>Copy the set</h3>
                                <p>On your own set, open the “…” menu, choose Export and copy the text. On anyone else’s set, select the whole page and copy it. <Link href="/how-to-export-quizlet/">Step-by-step export guide</Link></p>
                            </li>
                            <li>
                                <h3>Paste and check</h3>
                                <p>Cards appear as you paste. Fix typos, delete strays, swap sides or add a picture before you download.</p>
                            </li>
                            <li>
                                <h3>Open in Anki</h3>
                                <p>Double-click the .apkg file, or open it with AnkiMobile or AnkiDroid. No field or separator settings needed. <Link href="/import-quizlet-into-anki/">Import help</Link></p>
                            </li>
                        </ol>
                    </div>
                </section>

                <section className="section section--tint">
                    <div className="wrap">
                        <h2>What you can do with it</h2>
                        <table className="spec">
                            <tbody>
                                <tr><th scope="row">Bring cards in</th><td>Paste Quizlet’s export or a whole copied set page, or upload a .txt, .csv or .tsv file. Tab, comma, semicolon, dash and custom separators, detected automatically. Combine several sets into one deck.</td></tr>
                                <tr><th scope="row">Tidy them up</th><td>Edit any card, remove duplicates, swap term and definition, and run a quick practice round.</td></tr>
                                <tr><th scope="row">Make better cards</th><td>Reversed cards, cloze deletions written as {"{{word}}"}, tags from a third column, bold text with **asterisks**, images, audio and read-aloud.</td></tr>
                                <tr><th scope="row">Take them out</th><td>Anki deck (.apkg), Anki text file, CSV, JSON, text for Quizlet’s import box, or printed double-sided flashcards.</td></tr>
                                <tr><th scope="row">Keep them private</th><td>Everything runs on your device and keeps working offline. No sign-up, no limit, no upload.</td></tr>
                            </tbody>
                        </table>
                    </div>
                </section>

                <section className="section" id="faq">
                    <div className="wrap">
                        <h2>Questions people ask</h2>
                        <div className="faq">
                            {FAQ_ITEMS.map((item) => (
                                <details key={item.question} name="faq">
                                    <summary>{item.question}</summary>
                                    <div>{item.answer}</div>
                                </details>
                            ))}
                        </div>
                    </div>
                </section>

                <section className="section section--tint">
                    <div className="wrap">
                        <h2>Guides and other converters</h2>
                        <ul className="guides">
                            {GUIDES.map((g) => (
                                <li key={g.slug}>
                                    <Link href={`/${g.slug}/`}>{g.title}</Link>
                                    <p>{g.description}</p>
                                </li>
                            ))}
                        </ul>
                    </div>
                </section>
            </main>
            <Footer />
        </>
    );
}
