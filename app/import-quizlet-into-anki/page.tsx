import Link from "next/link";
import { Guide } from "../Guide";
import { guideMetadata } from "../site";

export const metadata = guideMetadata("import-quizlet-into-anki");

export default function Page() {
    return (
        <Guide slug="import-quizlet-into-anki" heading="How to import Quizlet cards into Anki" lead="An .apkg file opens with no settings. Text and CSV files take one or two more clicks.">
            <h2>Anki on a computer</h2>
            <ol>
                <li>Make your deck with the <Link href="/">Quizlet to Anki converter</Link> and download the .apkg.</li>
                <li>Double-click the file, or in Anki choose File, then Import.</li>
                <li>Confirm the import. The deck appears under the name you gave it.</li>
            </ol>
            <h2>iPhone and iPad (AnkiMobile)</h2>
            <p>Download the .apkg in Safari, open it from the Files app, tap Share and choose AnkiMobile.</p>
            <h2>Android (AnkiDroid)</h2>
            <p>Tap the downloaded .apkg and choose AnkiDroid, or use Import from the AnkiDroid menu.</p>
            <h2>Importing the text or CSV file instead</h2>
            <p>The Anki .txt file carries headers that set the separator, deck, note type and tags for you (Anki 2.1.54 or newer). For a CSV, choose File, then Import, check that the separator is Comma, and map the first column to Front and the second to Back. The <a href="https://docs.ankiweb.net/importing/text-files.html">Anki manual on text files</a> covers every option.</p>
            <h2>Common problems</h2>
            <ul>
                <li>The whole card is in one field: the separator is wrong. Change it in the import window.</li>
                <li>Accents look broken: the file was re-saved in another encoding. Save it as UTF-8 or use the .apkg.</li>
                <li>Nothing new was imported: these notes already exist. Anki updates them instead of adding copies.</li>
                <li>Read-aloud is silent: install a voice for that language in your device settings.</li>
            </ul>
        </Guide>
    );
}
