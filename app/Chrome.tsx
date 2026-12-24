import Link from "next/link";
import { AUTHOR_NAME, BASE_PATH, GUIDES, REPO_URL } from "./site";

export function TopBar() {
    return (
        <header className="wrap topbar">
            <Link href="/" className="brand">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`${BASE_PATH}/favicon.svg`} alt="" width={28} height={28} />
                Quizlet to Anki
            </Link>
            <nav aria-label="Guides">
                {GUIDES.slice(0, 3).map((g) => <Link key={g.slug} href={`/${g.slug}/`}>{g.nav}</Link>)}
            </nav>
        </header>
    );
}

export function Footer() {
    return (
        <footer className="foot">
            <div className="wrap">
                <nav aria-label="All pages">
                    <Link href="/">Converter</Link>
                    {GUIDES.map((g) => <Link key={g.slug} href={`/${g.slug}/`}>{g.nav}</Link>)}
                    <a href={REPO_URL}>Source code</a>
                </nav>
                <p>Made by {AUTHOR_NAME}. Not affiliated with Quizlet or Anki.</p>
            </div>
        </footer>
    );
}

export function JsonLd({ data }: { data: object }) {
    return (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />
    );
}
