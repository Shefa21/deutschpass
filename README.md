# Goethe Gym

Minimalistisches Training für die Goethe-Zertifikate **A1, A2, B1 und B2** —
alle vier Prüfungsteile: **Lesen, Hören, Schreiben, Sprechen**.

No build step, no dependencies, no framework. One HTML file, five scripts, six data
files. Open `index.html` and start — everything is saved in your browser.

An account is **optional**: sign in and your progress follows you between devices;
skip it and nothing ever leaves the browser.

---

## Why this exists

Most German apps are either too soft (endless streaks, no real exam content) or too heavy
(500 MB, ads, a login). This one is built around a single idea: **short drills that hit the
exact things Goethe exams actually test**, with a scheduler that makes sure the words you
keep missing come back and the ones you know don't waste your time.

## What's in it

**Training** — the daily habit, a few minutes each:

| Drill | What it trains | Why it matters for the exam |
|---|---|---|
| **Vokabeln** | Spaced-repetition flashcards, EN → DE | The whole exam sits on top of your word list |
| **Artikel** | 60 seconds of `der/die/das`, scored with a combo streak | Gender is the single most common written error |
| **Verben** | Typed conjugation: Präsens, Perfekt, Präteritum | Perfekt is required in every A2+ writing task |
| **Kasus** | Cases, prepositions, connectors, Passiv and Konjunktiv II | Where most Lesen and Schreiben points are lost |

**Prüfung** — the four exam sections, in their real formats:

| Section | Format | Notes |
|---|---|---|
| **Lesen** | Richtig/Falsch, Multiple Choice, Zuordnung, Dafür/Dagegen | One question at a time, each with the reason it's right |
| **Hören** | Same formats, spoken aloud | **Two plays only**, like the real exam. Transcript unlocks after you answer |
| **Schreiben** | E-Mail, Forumsbeitrag, formelle Nachricht | Live word count against the target, drafts auto-saved |
| **Sprechen** | Vortrag, Diskussion, Planungsaufgabe | Exam clock, plus Redemittel you can have read aloud |

Every drill is keyboard-first. You should never need the mouse.

### Content per level

| | A1 | A2 | B1 | B2 |
|---|---|---|---|---|
| Wörter | 132 | 84 | 66 | 49 |
| Verben | 34 | 14 | 4 | 12 |
| Grammatik | 13 | 26 | 20 | 15 |
| Lesetexte | 4 | 3 | 5 | 3 |
| Hörtexte | 3 | 3 | 3 | 2 |
| Prüfungsaufgaben | 4 | 5 | 9 | 6 |

331 words, 64 verbs, 74 grammar items, 26 reading and listening texts carrying
104 comprehension questions, 24 speaking and writing tasks.

## Keyboard

| Key | Does |
|---|---|
| `Space` | Flip card / play the listening text / start-stop the exam clock |
| `1` – `6` | Rate a card, or pick an answer |
| `←` `↓` `→` | `der` / `die` / `das` in the Artikel round |
| `Enter` | Check answer / next question |
| `Tab` | Hint (Verben) |
| `H` | Hear it spoken |
| `N` | New exam task |
| `Shift` + `1`–`8` | Jump between drills |
| `Esc` | Close settings |

## How the scheduling works

`Vokabeln` uses a simplified **SM-2** algorithm, the same family Anki uses:

- You grade each card `Nochmal / Schwer / Gut / Leicht`.
- Each card carries an *ease* (how easy it is for you) and an *interval* (days until it returns).
- `Gut` multiplies the interval by the ease; `Nochmal` resets it to zero and the card comes
  back later **in the same session**, not tomorrow.
- The other drills don't schedule by date — they weight the random pick, so an item you keep
  missing shows up several times more often than one you know.

Progress lives in `localStorage` under the `gg.*` keys. Without an account, clearing your
browser data clears your progress — see [Sync across devices](#sync-across-devices).

## Listening without audio files

The Hören section has no `.mp3` anywhere. The browser speaks the text through its built-in
speech synthesis, which means the repo stays tiny and every text is replayable at will.
You get **two plays per text**, as in the real exam, and the transcript stays locked until
you've answered — otherwise it isn't listening practice.

Quality depends on your installed voices. On Windows, add the German voice under
*Settings → Time & language → Language & region* for a noticeably better one.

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

## Sync across devices

By default there is no account and no network: your progress lives in this browser only.
Turning on sync gives you an email/password login, and the same streak, schedule and drafts
on your phone and your laptop.

It runs on [Supabase](https://supabase.com)'s free tier and still ships **no dependencies** —
`js/sync.js` talks to the REST endpoints with plain `fetch`.

### Setup (about five minutes, once)

1. Create a free project at [supabase.com](https://supabase.com).
2. Open **SQL Editor**, paste the contents of [`supabase/schema.sql`](supabase/schema.sql), press **Run**.
3. Go to **Project Settings → API** and copy the **Project URL** and the **anon** (publishable) key.
4. Paste both into [`js/config.js`](js/config.js) and push.
5. Optional: under **Authentication → Providers → Email**, turn off *Confirm email* if you
   want sign-up to log you straight in instead of sending a confirmation link first.

An "Konto" section then appears in the settings (⚙) with sign up / sign in.

### Is it safe to commit the key to a public repo?

Yes — the **anon** key is designed to be shipped inside a browser. It is useless on its own
because the table has row-level security switched on: every request is evaluated as the
signed-in user and can only ever touch that user's own row. **Never** put the `service_role`
key in `config.js`; that one bypasses row-level security.

### How the merge works

This is the part that decides whether sync can lose your progress. It can't, by construction.

Everything synced is **monotonic** — counts only rise, card schedules only move forward — so
merging is "keep the further-along value", field by field:

| State | Rule |
|---|---|
| Card schedules | Keep the one due further out; ties go to more repetitions |
| Daily answers | Bucketed **per device**, then per-bucket maximum |
| Best scores | Maximum |
| Writing drafts | Newest timestamp wins |

That makes the merge commutative and idempotent: sync in any order, as often as you like,
online or after a week offline, and you converge on the same answer. Nothing is lost and
nothing is double-counted.

Daily answers are bucketed per device rather than summed directly, so drilling 20 cards on
your laptop and 15 on your phone — both offline, same day — gives you 35, not 20.

XP and the streak are **never stored**; they are derived from those buckets on the fly. That
is what removes the whole class of "which device's XP is right?" conflicts. One consequence
of upgrading: your XP number is recomputed from your day records, so it may shift slightly
the first time you open this version.

Syncing happens on sign-in, four seconds after your last answer, and when you close the tab.
"Fortschritt löschen" while signed in overwrites the server too, rather than merging — you
asked to delete it, so it deletes on every device.

## About the exam content

**These are original practice items, not reprints of past papers.** Real Goethe exams and
the published Modellsätze are the Goethe-Institut's copyrighted material and can't be
redistributed here. Every text, question and task in this repo was written from scratch to
match the *format* of the corresponding exam part — the same task types, the same answer
formats, the same time limits — so the practice transfers even though the content is new.

Use it alongside the real thing: the Goethe-Institut publishes **free official
Übungsmaterialien and Modellsätze** for every level, with audio and answer keys. Find them at
[goethe.de](https://www.goethe.de) under *Deutschprüfungen* → your level → *Übungsmaterialien*.
Work this app daily; do the official model sets under exam conditions in the weeks before
your date.

The vocabulary lists are likewise **curated high-frequency subsets** matched to the Goethe
themes, not the official complete wordlists (which run to roughly 650 / 1,300 / 2,400 entries
for A1 / A2 / B1). They cover the highest-value core, and the format below is designed so you
can paste the official list in as you work through it.

## Adding your own content

Every data file is a plain array. Append a line and reload — nothing to rebuild.

**`data/vokabeln.js`**

```js
{l:"B2",a:"die",w:"Wirtschaft",pl:"",p:"n",en:"economy",
 ex:"Die Wirtschaft wächst langsam.",exEn:"The economy is growing slowly."},
```

| Field | Meaning |
|---|---|
| `l` | Level: `A1`, `A2`, `B1` or `B2` |
| `a` | Article — `der/die/das`, or `""` if it isn't a noun |
| `w` | The word itself, without the article |
| `pl` | Plural, or `""` if it has none |
| `p` | `n` noun · `v` verb · `adj` adjective · `adv` adverb |
| `en` | English meaning |
| `ex` / `exEn` | A short example sentence and its translation |

Nouns you add automatically join the Artikel round.

**`data/lesen.js`** and **`data/hoeren.js`** — one text, any number of questions:

```js
{l:"B1",teil:"Teil 1",typ:"Richtig / Falsch",quelle:"Blogeintrag",
 text:"Der Text ...",
 fragen:[
  {q:"Aussage zum Text.",opts:["Richtig","Falsch"],a:"Richtig",why:"Begründung."}
 ]},
```

Listening items use `sprecher` ("Durchsage am Bahnhof") instead of `quelle`; the `text` is
spoken rather than shown. Up to six options per question are supported.

`data/verben.js`, `data/kasus.js` and `data/pruefung.js` follow the same idea — each file
documents its own fields at the top.

## Licence

MIT — see [LICENSE](LICENSE). The practice content in `data/` is original and covered by
the same licence.
