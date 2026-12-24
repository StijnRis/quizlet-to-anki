import Link from "next/link";
import { Footer, TopBar } from "./Chrome";

export default function NotFound() {
    return (
        <>
            <div className="desk">
                <TopBar />
                <div className="wrap intro">
                    <h1>Page not found</h1>
                    <p>There is no page at this address. <Link href="/">Go to the Quizlet to Anki converter</Link>.</p>
                </div>
            </div>
            <Footer />
        </>
    );
}
