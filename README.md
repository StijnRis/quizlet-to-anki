# Quizlet to Anki

Convert Quizlet flashcards into Anki decks, entirely in your browser:
[stijnris.github.io/quizlet-to-anki](https://stijnris.github.io/quizlet-to-anki/)

![Screenshot of the converter](homepage.png)

## Features

- Paste Quizlet's export text or a whole copied set page, or upload `.txt`, `.csv` or `.tsv`.
- Separator auto-detection, with tab, comma, semicolon, dash and custom options.
- Edit cards, remove duplicates, swap sides, merge sets and practise before exporting.
- Export to `.apkg`, Anki text, CSV, JSON, Quizlet text or printable cards.
- Reversed cards, cloze (`{{word}}`), tags, images, audio and read-aloud.
- Anki text export back to Quizlet.
- No account, no upload, works offline.

## Development

```bash
pnpm install
pnpm dev
```

```bash
pnpm test
```

```bash
pnpm build
```

Built with [Next.js](https://nextjs.org/) as a static export and deployed to GitHub Pages
on every push to `main`.
