import type { MetadataRoute } from "next";
import { BASE_PATH } from "./site";

export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
    return {
        name: "Quizlet to Anki Converter",
        short_name: "Quizlet to Anki",
        start_url: `${BASE_PATH}/`,
        scope: `${BASE_PATH}/`,
        display: "standalone",
        background_color: "#2536bf",
        theme_color: "#2536bf",
        icons: [
            { src: `${BASE_PATH}/favicon.svg`, sizes: "any", type: "image/svg+xml" },
            { src: `${BASE_PATH}/apple-touch-icon.png`, sizes: "180x180", type: "image/png" },
        ],
    };
}
