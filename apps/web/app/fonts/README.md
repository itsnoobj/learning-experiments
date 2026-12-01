# Self-hosted fonts

Fonts live here and load through `next/font/local` in `app/layout.tsx`. The site does not use
`next/font/google`, so `next build` makes no network request for fonts.

## Fonts

| Family        | File                             | Weights (variable `wght`) | Subset | License                            |
| ------------- | -------------------------------- | ------------------------- | ------ | ---------------------------------- |
| IBM Plex Sans | `ibm-plex-sans-latin-wght.woff2` | 400-700 (upright only)    | latin  | SIL OFL 1.1, `OFL-IBMPlexSans.txt` |

Copyright 2017 IBM Corp. with Reserved Font Name "Plex". The OFL text comes from
`google/fonts` (`ofl/ibmplexsans/OFL.txt`).

The woff2 file is the unmodified latin subset that Google Fonts serves for
`family=IBM+Plex+Sans:wght@400;500;600;700` (`fonts.gstatic.com/s/ibmplexsans/v23/...`). Its SHA-1
is `6148594dc0d91d9285222f8ff1349f5aed19d8a9`.

Not included: latin-ext, cyrillic, greek, vietnamese. The content uses a few latin-ext letters
(for example the o with double acute in one name, and macron vowels) and two Japanese passages.
These fall back to `system-ui`.

## Add a font

1. Download the woff2 file (latin subset is enough for English text) from Google Fonts or a
   `@fontsource/*` package. Check that the file starts with the bytes `wOF2`.
2. Put it in this directory and add its license text file next to it. Add a row to the table above.
3. In `app/layout.tsx`, call `localFont({ src: './fonts/<file>.woff2', weight, variable, display: 'swap' })`
   and add `<name>.variable` to the `<html>` className.
4. Reference it in CSS through the variable, for example `font-family: var(--font-<name>)`.
   `next/font/local` names the family after the JavaScript variable (`ibmPlexSans`), not the
   real family name, so do not write `'IBM Plex Sans'` in CSS.
