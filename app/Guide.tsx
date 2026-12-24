import Link from "next/link";
import { Footer, JsonLd, TopBar } from "./Chrome";
import { Converter, type Target } from "./Converter";
import { AUTHOR_NAME, GUIDES, SITE_URL, UPDATED, type GuideSlug } from "./site";

export function Guide({ slug, heading, lead, tool, children }: {
    slug: GuideSlug;
    heading: string;
    lead: string;
    tool?: Target;
    children: React.ReactNode;
}) {
    const guide = GUIDES.find((g) => g.slug === slug)!;
    const url = `${SITE_URL}${slug}/`;
    return (
        <>
            <JsonLd data={{
                "@context": "https://schema.org",
                "@graph": [
                    { "@type": "Article", headline: guide.title, description: guide.description, url, dateModified: UPDATED, author: { "@type": "Person", name: AUTHOR_NAME }, image: `${SITE_URL}og-image.png` },
                    { "@type": "BreadcrumbList", itemListElement: [
                        { "@type": "ListItem", position: 1, name: "Quizlet to Anki converter", item: SITE_URL },
                        { "@type": "ListItem", position: 2, name: guide.nav, item: url },
                    ] },
                ],
            }} />
            <div className={`desk${tool ? " desk--tool" : ""}`}>
                <TopBar />
                <div className="wrap intro">
                    <h1>{heading}</h1>
                    <p>{lead}</p>
                </div>
                {tool && <Converter target={tool} />}
            </div>
            <main className="section">
                <div className="wrap">
                    <article className="prose">
                        {children}
                        <h2>Related pages</h2>
                        <ul>
                            {!tool && <li><Link href="/">Quizlet to Anki converter</Link></li>}
                            {GUIDES.filter((g) => g.slug !== slug).map((g) => <li key={g.slug}><Link href={`/${g.slug}/`}>{g.title}</Link></li>)}
                        </ul>
                    </article>
                </div>
            </main>
            <Footer />
        </>
    );
}
