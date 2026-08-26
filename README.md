# Goethe Gym

Minimalistisches Training für die Goethe-Zertifikate **A1, A2 und B1**.

No build step, no dependencies, no accounts, no network. One HTML file, three scripts,
four data files. Open `index.html` and start — everything is saved in your browser.

---

## Why this exists

Most German apps are either too soft (endless streaks, no real exam content) or too heavy
(500 MB, ads, a login). This one is built around a single idea: **five short drills that hit
the exact things Goethe exams actually test**, with a scheduler that makes sure the words you
keep missing come back and the ones you know don't waste your time.

## The five drills

| Drill | What it trains | Why it matters for the exam |
|---|---|---|
| **Vokabeln** | Spaced-repetition flashcards, EN → DE | The whole exam sits on top of your word list |
| **Artikel** | 60 seconds of `der/die/das`, scored with a combo streak | Gender is the single most common written error |
| **Verben** | Typed conjugation: Präsens, Perfekt, Präteritum | Perfekt is required in every A2/B1 writing task |
| **Kasus** | Cases, prepositions and connectors, multiple choice with the rule shown | Where most Lesen and Schreiben points are lost |
| **Prüfung** | Real Sprechen/Schreiben task shapes, on the real clock | Format familiarity is worth an easy grade band |

Each drill is keyboard-first. You should never need the mouse.

## Keyboard

| Key | Does |
|---|---|
| `Space` | Flip card / start-stop the exam clock |
| `1` – `4` | Rate a card, or pick an answer |
| `←` `↓` `→` | `der` / `die` / `das` in the Artikel round |
| `Enter` | Check answer / next question |
| `Tab` | Hint (Verben) |
| `H` | Hear it spoken |
| `N` | New exam task |
| `Shift` + `1`–`5` | Jump between drills |
| `Esc` | Close settings |

## How the scheduling works

`Vokabeln` uses a simplified **SM-2** algorithm, the same family Anki uses:

- You grade each card `Nochmal / Schwer / Gut / Leicht`.
- Each card carries an *ease* (how easy it is for you) and an *interval* (days until it returns).
- `Gut` multiplies the interval by the ease; `Nochmal` resets it to zero and the card comes
  back later **in the same session**, not tomorrow.
- The quick-fire drills (Artikel, Verben, Kasus) don't schedule by date — they weight the
  random pick, so an item you keep missing shows up several times more often than one you know.

Progress lives in `localStorage` under the `gg.*` keys. Clearing your browser data clears
your progress; there is no server to sync with.

## Running it

Just open `index.html` in a browser. That's it — it works straight off the file system.

To publish it for free at `https://<user>.github.io/goethe-gym/`:

```bash
git push -u origin main
```

Then in the repo: **Settings → Pages → Source: `main`, folder `/ (root)`**.

If you'd rather serve it locally:

```bash
python -m http.server 8000
```

## Adding your own words

`data/vokabeln.js` is a plain array. Append a line and reload — nothing to rebuild:

```js
{l:"B1",a:"die",w:"Wirtschaft",pl:"",p:"n",en:"economy",
 ex:"Die Wirtschaft wächst langsam.",exEn:"The economy is growing slowly."},
```

| Field | Meaning |
|---|---|
| `l` | Level: `A1`, `A2` or `B1` |
| `a` | Article — `der/die/das`, or `""` if it isn't a noun |
| `w` | The word itself, without the article |
| `pl` | Plural, or `""` if it has none |
| `p` | `n` noun · `v` verb · `adj` adjective · `adv` adverb |
| `en` | English meaning |
| `ex` / `exEn` | A short example sentence and its translation |

Nouns you add automatically join the Artikel round. The other three files
(`verben.js`, `kasus.js`, `pruefung.js`) work the same way — each is a documented array.

## Listening practice

The app speaks German through the browser's built-in speech synthesis, so listening
practice costs nothing and ships no audio files. Quality depends on your OS voices — on
Windows, install the German voice under *Settings → Time & language → Language & region*
for a noticeably better voice.

## A note on the word lists

These are **curated high-frequency subsets** (282 words, 52 verbs, 59 grammar items,
18 exam tasks) chosen to match the Goethe themes — not the official complete Goethe
wordlists, which run to roughly 650 / 1,300 / 2,400 entries for A1 / A2 / B1. They cover
the highest-value core; the file format above is designed so you can paste the official
list in as you work through it.

## Licence

MIT — see [LICENSE](LICENSE).
