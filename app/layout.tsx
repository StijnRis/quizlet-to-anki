import type { Metadata, Viewport } from "next";
import { Atkinson_Hyperlegible, Bricolage_Grotesque } from "next/font/google";
import { ServiceWorker } from "./ServiceWorker";
import { AUTHOR_NAME, BASE_PATH, SITE_NAME, SITE_URL } from "./site";
import "./globals.css";

const display = Bricolage_Grotesque({ variable: "--font-display", subsets: ["latin"] });
const body = Atkinson_Hyperlegible({ variable: "--font-body", subsets: ["latin", "latin-ext"], weight: ["400", "700"] });

export const metadata: Metadata = {
    metadataBase: new URL(SITE_URL),
    applicationName: SITE_NAME,
    authors: [{ name: AUTHOR_NAME }],
    robots: { index: true, follow: true, "max-image-preview": "large" },
    manifest: `${BASE_PATH}/manifest.webmanifest`,
    icons: {
        icon: { url: `${BASE_PATH}/favicon.svg`, type: "image/svg+xml" },
        apple: `${BASE_PATH}/apple-touch-icon.png`,
    },
};

export const viewport: Viewport = { themeColor: "#2536bf" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
    return (
        <html lang="en" className={`${display.variable} ${body.variable}`}>
            <body className="antialiased">
                {children}
                <ServiceWorker />
            </body>
        </html>
    );
}
