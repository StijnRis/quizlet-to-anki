import { Guide } from "../Guide";
import { guideMetadata } from "../site";

export const metadata = guideMetadata("anki-to-quizlet");

export default function Page() {
    return (
        <Guide slug="anki-to-quizlet" tool="quizlet" heading="Anki to Quizlet converter" lead="Turn an Anki text export into text you can paste straight into Quizlet.">
            <h2>Export from Anki</h2>
            <ol>
                <li>In Anki on your computer, choose File, then Export.</li>
                <li>Pick “Notes in Plain Text (.txt)” and select your deck.</li>
                <li>Keep front and back as the first two text fields. Extra deck, note type and ID columns are recognised and skipped.</li>
                <li>Upload that file above, check the cards, then choose Copy for Quizlet.</li>
            </ol>
            <h2>Import into Quizlet</h2>
            <p>Create a new set, choose Import, paste, and keep “Tab” between term and definition and “New line” between cards. Images, audio and review history stay in Anki.</p>
        </Guide>
    );
}
