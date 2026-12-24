import Link from "next/link";
import { Guide } from "../Guide";
import { guideMetadata } from "../site";

export const metadata = guideMetadata("how-to-export-quizlet");

export default function Page() {
    return (
        <Guide slug="how-to-export-quizlet" heading="How to export a Quizlet set" lead="Use Export for your own sets. For everyone else’s, copy the page.">
            <h2>Your own set: use Export</h2>
            <ol>
                <li>Open the set on the Quizlet website in a desktop browser.</li>
                <li>Open the “…” menu and choose Export.</li>
                <li>Keep “Tab” between term and definition and “New line” between cards.</li>
                <li>Choose Copy text, then paste it into the <Link href="/">converter</Link>.</li>
            </ol>
            <p>The text looks like this, with a tab between the two sides:</p>
            <pre>{"la casa\tthe house\nel perro\tthe dog"}</pre>
            <h2>Someone else’s set: copy the page</h2>
            <p>Quizlet does not offer Export on sets you didn’t create. You can still copy what your browser shows:</p>
            <ol>
                <li>Open the set and scroll to the bottom of the term list. If there is a button to show more terms, press it.</li>
                <li>Press Ctrl+A to select the whole page, then Ctrl+C to copy. On a Mac use Cmd+A and Cmd+C.</li>
                <li>Paste into the converter. It looks for the “Terms in this set” list and ignores menus and footers.</li>
            </ol>
            <p>Check the card count against the number Quizlet shows. If a definition with several lines was split in the wrong place, fix it in the card list before downloading.</p>
            <h2>If the cards look wrong</h2>
            <ul>
                <li>Everything landed in one card: open Separators and pick the one your text uses.</li>
                <li>Terms and definitions are the wrong way round: choose Swap term and definition.</li>
                <li>No cards at all: copy the page again after it has fully loaded.</li>
            </ul>
        </Guide>
    );
}
