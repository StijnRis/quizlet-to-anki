import { Guide } from "../Guide";
import { guideMetadata } from "../site";

export const metadata = guideMetadata("quizlet-to-csv");

export default function Page() {
    return (
        <Guide slug="quizlet-to-csv" tool="csv" heading="Quizlet to CSV converter" lead="Paste a Quizlet set and download a spreadsheet-ready CSV file.">
            <h2>What is in the file</h2>
            <p>One row per card: term in the first column, definition in the second, and a third column for tags if your cards have them. Fields containing commas, quotes or line breaks are quoted, and the file is UTF-8 with a byte order mark so Excel reads accents correctly.</p>
            <pre>{'la casa,the house\n"hola","hi, hello"'}</pre>
            <h2>Open it in Excel or Google Sheets</h2>
            <p>In Excel, double-click the file. In Google Sheets, choose File, then Import, then Upload.</p>
        </Guide>
    );
}
