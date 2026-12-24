import Link from "next/link";
import { Guide } from "../Guide";
import { guideMetadata } from "../site";

export const metadata = guideMetadata("quizlet-images-audio");

export default function Page() {
    return (
        <Guide slug="quizlet-images-audio" heading="Images and audio from Quizlet to Anki" lead="Quizlet’s export is plain text, so pictures and recordings have to be added back. Here are three ways.">
            <h2>Add files to cards before downloading</h2>
            <p>Paste your set into the <Link href="/">converter</Link>, then use “Add image or audio” under a card. The file is packed into the .apkg and placed on the back of the card. This works offline once you are in Anki.</p>
            <h2>Paste an image link</h2>
            <p>Put the address of a .png, .jpg, .gif, .webp or .svg picture in a term or definition. It shows as a picture in Anki while you are online.</p>
            <h2>Let Anki read the cards aloud</h2>
            <p>For vocabulary, open “Read cards aloud” and pick a language for each side. The deck then uses the text-to-speech voice on your phone or computer, so there are no audio files to manage.</p>
            <h2>What this can’t do</h2>
            <p>This converter does not download media from Quizlet. If you need hundreds of original images, you will need a browser extension or an Anki add-on that reads the set from Quizlet directly.</p>
        </Guide>
    );
}
