# DeutschPass

**Goethe A1–C2 · ÖSD A1–C2**

DeutschPass trains for the **Goethe-Zertifikat** and the **ÖSD Zertifikat** alike, A1 to C2: timed mock
exams that show where you lose points and time, a predicted grade, and a path of short daily drills.

No build step, no dependencies, no framework: plain HTML, CSS and JavaScript. Progress is saved in
your browser. An account and AI grading are both optional.

## What's in it

The home page sums this up under **Everything for your German exam**: an 84-second film of the app
(`assets/demo.mp4`, no sound), with a bar that jumps to each part, and four rows that open. The second each
part starts at is in `SCENES` in `src/ui/overview.js`. The numbers there are counted from the data files,
so a new word or test shows up by itself. The film is a recording: record it again after a big redesign.
The skyline in the hero is drawn in code (`src/ui/skyline.js`), without image files.

### Exam simulation

- **Timed full mock:** module clocks with automatic submission, 5-minute and 1-minute warnings,
  limited audio replays, and no help until the end. In Goethe A1, Lesen and Schreiben share one
  45-minute clock: switch between their parts as you like, with 25 and 20 minutes as the
  recommended pace.
- **Single-module practice:** timed or untimed, with optional instant feedback when untimed.
- **Lesen and Hören:** graded on your device, with the proof highlighted in the text or transcript,
  an explanation of the trap, and a **Retry mistakes** queue.
- **Schreiben and Sprechen:** editor with word count and umlaut keys, printable rubric, speaking
  cards, microphone recording, and self-assessment against the rubric.
- **Mark it later:** the **Last mock** card on the home page reopens your newest full mock, to rate
  Schreiben and Sprechen or look at the answers again. Recordings are gone after a reload.
- **Evaluate with AI:** a score by the official criteria, corrections, a better answer and one tip for
  Schreiben and Sprechen, in the drills and after an exam. Learners need no key. It is locked while a
  mock's clock runs. A drill task counts only from 60 % on; below that you correct it and check again.
- **Diagnosis and study roadmap** after a timed full mock: score, pacing per part, weak areas, and a
  daily plan with tasks you can tick off.
- **Exam date and study plan:** set a probable date, the exam and the level on the home page. A countdown
  and a plan appear: phases up to the exam, a realistic daily pace from the words you do not know yet,
  and "Today's focus" with links into the app. More than 45 days left: vocabulary and grammar first;
  14 to 45 days: a balanced plan with one mock a week; under 14 days: timed practice and weak words.
  It is worked out on the device ([`src/engine/studyplan.js`](src/engine/studyplan.js)), is part of the
  backup, is not synced between devices, and is hidden while a full mock is open.
- **Rules & tips drawer** (to look things up): exam tips, grammar from A1 to B2 in 34 topics with English
  explanations, tables and examples, useful phrases (Redemittel) by situation, and an exam-day
  checklist. **Practise this** under a rule starts a round with that rule only, where the drills have at least three
  questions for it; **Regel lesen** after an answer in Artikel, Verben or Kasus opens the matching rule
  ([`src/engine/rules.js`](src/engine/rules.js) holds the map). A tap reads phrases and grammar examples aloud. The speaking and writing tasks open the matching ones in practice; a full mock locks them. The drawer is everywhere except while a timed full mock is on screen or its clock
  is running.

- **ÖSD A1** runs by its own rules: 10 minutes to prepare speaking, pictures to choose from, the
  minimum points per part, separate passes for the written and the oral exam, and notes on Austrian
  and Swiss words after you answer.

**Current coverage:** the exam rules in [`src/data/specs.json`](src/data/specs.json) span Goethe
and ÖSD, A1–C2. There is a **model test for every exam**: Goethe A1, A2, B1, B2, C1 and C2, and
ÖSD A1, A2, B1, B1 Österreich, B2, C1 and C2. Words, grammar and drills end at B2; at C1 and C2 the
app uses the B2 ones. Goethe B1 and ÖSD B1 are the same paper. The two literature topics of Goethe C2
Schreiben are left out, because they depend on the book list of the year.
See [`exam-specs.md`](exam-specs.md) for the rules and their sources.

The time targets per part are the app's own estimate where the exam does not set them.

### Help in English and Bangla

For A1 and A2, a small line in English, Bangla or both appears under German instructions, buttons and feedback,
and each mock module is explained in the same language before it starts. The useful phrases (Redemittel) follow it too. While a mock's clock is running everything is in
German, as in the exam. Choose Off, English, বাংলা or Both under ⚙ → Help language. Questions and texts are not translated.
The meanings on the word cards, in the word list and in the Artikel and Verben drills follow this setting too, and so do
the translated example sentences, the "Why der?" rules, the memory tricks, the Good to know notes and the grammar guide.
The word list can be searched in Bangla. Off means English meanings and no help lines.

The menus, messages, settings, exam tips, the hints under the exam answers and the descriptions of the points are written in English. With বাংলা they appear in Bangla, with Both the Bangla stands under
the English. The remarks of the AI follow the help language as well. A text that was marked in English stays in English until it is marked again.

### Vocabulary: A1 to B2

All headwords of the official Goethe A1, A2 and B1 lists in 17 topics. A1 has 798 cards plus 12 useful extras.
A2 adds the 673 words that are new at that level, plus 21 extras. B1 adds another 1,820, plus 10 extras,
and marks the words used only in Austria or Switzerland.

The Goethe-Institut publishes no list for B2. The B2 set has 419 cards: the words of a B2 theme list that are not
already taught at A1 to B1, its noun-verb combinations (*in Anspruch nehmen*) and phrases for arguing
(*meines Erachtens*), plus 185 useful extras.

Levels are never mixed on their own: at A1 you only see A1 words. Each word appears once, at the lowest level
that has it, so to practise everything the B1 exam expects, turn on A1, A2 and B1 together under ⚙.

Choose a topic or a word type above the card, or open **Word list** to search and browse. The search finds a word by
its English meaning (or its Bangla one, when Bangla help is on), its German form, its plural or another form (*Häuser*, *gefahren*, *größer*).
**Practice only weak words** keeps the words you got wrong until you remember them for a week. The back of a card shows
the forms (plural and genitive; er/sie/es, Präteritum and Perfekt; comparative and superlative), an
example, and for nouns the reason for the article with a memory trick.

On the cards you answer before the card turns, by typing the German word or saying it
(**🎤 Sprechen**, shown where the browser has speech recognition). A right answer moves to the next word.
A wrong one, or **Weiß ich nicht**, turns the card to teach it, and the word comes back later. Speech
recognition can mishear, so after a spoken miss you can overrule it. Edge and Chrome send that audio to
their own online speech services.

### Predicted exam score

The home page and the mock results show an estimated total out of 100 for the chosen level, a bar per
module with the 60 % line, and the weakest module.

| Score | Grade |
|---|---|
| 90–100 | Sehr gut |
| 80–89 | Gut |
| 70–79 | Befriedigend |
| 60–69 | Ausreichend (pass) |
| under 60 | Nicht bestanden |

Only exam results count: full mocks and single exam modules. Per module it takes your last three
results; newer ones and full mocks count more. Drills and Retry Mistakes never change the score, because
they say little about a timed exam. The badge says how much to trust it: **No data yet** (no exam result),
**Low data** (no full mock, or a module missing; then it names the modules and gives no grade), **Estimated**, or **solid data** (two full mocks with all
four modules). It is the app's estimate, not an exam result, and it ignores the per-part minimums some
exams have. The study plan still uses drill answers to find your weakest skill until exam results show one.

### Skill path

The drills sit on a path: Vokabeln → Artikel → Verben → Kasus → Lesen → Hören → Schreiben → Sprechen.
A few answers on one stop open the next. Each stop counts what you know of everything there is at the
chosen level, for example 27 of 810 words: something counts while your last answer to it was right (a whole
text once a pass had no mistake, a writing or speaking task once it passed). A stop is complete only when
all of it is learned. The recommended stop moves on after a good start.
Stops you practised before the path existed stay open. The **Guided / Free practice** switch opens all
eight at once, for example to go straight to Schreiben or Sprechen; progress and the recommended next stop
stay the same. Each drill runs as a round with a progress
bar, XP, sounds and a summary where you can retry your mistakes.

### Daily drills

**Training** — the daily habit, a few minutes each:

| Drill | What it trains | Why it matters for the exam |
|---|---|---|
| **Vokabeln** | Spaced-repetition flashcards, EN → DE | The whole exam sits on top of your word list |
| **Artikel** | `der/die/das` in rounds of 20 nouns without a clock, with the reason after every answer and a trick after a miss. A 60-second speed round is optional | Gender is the single most common written error |
| **Verben** | Typed conjugation: Präsens, Perfekt, Präteritum | Perfekt is required in every A2+ writing task |
| **Kasus** | Cases, prepositions, connectors, Passiv and Konjunktiv II | Where most Lesen and Schreiben points are lost |

There are also short Lesen, Hören, Schreiben and Sprechen drills. In the last two, **Fertig** has the answer graded: it
needs half the words the task asks for and 60 % to count. Without a connection to the grading nothing is counted, and a
written text stays saved.

### Drill content per level

Picking a level on the home page sets the drills to that level. To mix levels, turn on more
than one under ⚙.

| | A1 | A2 | B1 | B2 |
|---|---|---|---|---|
| Wörter | 810 | 694 | 1,830 | 419 |
| Verben | 34 | 24 | 55 | 28 |
| Grammatik | 13 | 30 | 37 | 24 |
| Lesetexte | 4 | 7 | 9 | 3 |
| Hörtexte | 3 | 7 | 7 | 2 |
| Prüfungsaufgaben | 15 | 8 | 14 | 10 |

3,753 words, 141 verbs, 134 grammar items, 42 reading and listening texts carrying
179 comprehension questions, 47 speaking and writing tasks.

## Running it locally

The exam screens load JSON files, so the app needs a small web server. Opening `index.html` straight
from disk does not work. In the project folder:

```bash
python -m http.server 8000
```

Then open <http://localhost:8000>. Any other static file server works too.

## Deploy to Vercel

There is nothing to build; [`vercel.json`](vercel.json) only sets a few security headers.

1. Push the repository to GitHub. `references/` is in `.gitignore`: keep it that way, those PDFs are copyrighted.
2. On [vercel.com](https://vercel.com), choose **Add New → Project** and import the repository.
3. Leave the framework on **Other** and the build and output settings as they are. Press **Deploy**.
4. Open the `https://….vercel.app` address and share it. Every later push to `main` redeploys.

If you use accounts, add the new address in Supabase under **Authentication → URL Configuration**, or
confirmation emails will link to the old one. GitHub Pages works too: **Settings → Pages → Source:
`main`, folder `/ (root)`**.

## Tests

They need [Node.js](https://nodejs.org) and no packages:

```bash
node scripts/test-engine.mjs
```

```bash
node scripts/test-api.mjs
```

```bash
node scripts/validate-exams.mjs
```

## The app: installing and offline use

The site can be installed on phones and computers: [`manifest.webmanifest`](manifest.webmanifest) holds the name and
the icons, [`src/ui/install.js`](src/ui/install.js) the **Install app** button on the home page and in the settings.
Browsers that cannot be asked show where to find it in their menu; iPhones and iPads get the two steps by hand. There
the installed app does not see what a guest has practised in Safari, so guests are told to create an account first.

[`sw.js`](sw.js) keeps a copy of the whole app (about 1 MB), so it opens without internet, with the drills and
exams. AI grading, signing in, syncing and the film need a connection; what was practised offline is synced once
there is one. With internet every file comes from the site, so an update is there at once. A new script in
`index.html` or a new exam is copied by itself; another JSON file has to be added to `LATER` in `sw.js` (a test
checks this). All this needs HTTPS or `localhost`, and the site at the root of its address.

## Browser features

| Feature | Needs | Without it |
|---|---|---|
| Hören audio | Speech synthesis with a German voice | Practice cannot play the text |
| Speaking recording | Microphone permission | Mark the part done without a recording |
| Live weather on the home page | Location already allowed for the site | The season's look. The app never asks |
| Speech to text (Sprechen) | Chrome or Edge | Type what you said |
| AI grading | The site's grading function, see below | Self-assessment |

⚙ → **German voice** lists the German voices your browser has, natural ones first, or explains how to get
one. On Windows, add one under *Settings → Time & language → Speech*. Edge has natural ones built in. Recordings
stay in the open tab and are gone after a reload.

## AI grading

[`api/evaluate.js`](api/evaluate.js) runs on Vercel and asks Google Gemini. To switch it on:

1. Create a free key at <https://aistudio.google.com/apikey>.
2. In Vercel, open the project → **Settings → Environment Variables**. Add `GEMINI_API_KEY` with the key as
   its value. Never put the key into a file of this project.
3. **Deployments → ⋯ → Redeploy**, because a new variable only counts from the next deployment.

Until then the button answers that AI grading is not switched on yet. All visitors share the free limit of
that one key. A copy of the app at another address works by itself; for a plain local server on port 8765,
the app uses the live function.

With বাংলা or Both as the help language, the text is marked in English and a second request puts the remarks into Bangla
(`lang: "bn"`), so the points never depend on the language and changing it later needs no second marking. If the Bangla fails, the English is shown. With English or Off it writes English only.

Every exam uses the official points table in `specs.json`, including the word minimums and the cases that
score 0. Pronunciation is never rated, because only text is sent.

> **Before you share it:** [Google's terms](https://ai.google.dev/gemini-api/terms) require users to be 18 or over,
> and allow only a paid key for apps offered to people in the EEA, the UK or Switzerland.

## Privacy

- Nothing goes to Google until you press **Evaluate with AI**: then the task and your text do, through the
  site's own function, which stores neither. Recordings never leave the tab.
- On the free tier Google may use what is sent to improve its products, and people may review it.
- Speech to text is done by the browser. Chrome and Edge use a Google or Microsoft service for it.
- With live weather, your position (rounded to about 1 km) is sent to
  [Open-Meteo](https://open-meteo.com).

## Adding a model test

1. Copy [`src/data/exams/goethe-a1-01.json`](src/data/exams/goethe-a1-01.json) to a new file named
   after its `id`, for example `goethe-a1-02.json`.
2. Set `id`, `title`, `body` (`goethe` or `oesd`) and `level` (`A1`–`C2`), then replace the content.
3. Add the file name to [`src/data/exams/index.json`](src/data/exams/index.json).
4. Run `node scripts/validate-exams.mjs` and fix what it reports.
5. Reload the app and do a run of each module.

### File shape

```json
{
  "id": "goethe-a1-02",
  "title": "Goethe A1 Model Test 2",
  "body": "goethe",
  "level": "A1",
  "modules": {
    "lesen": { "parts": [] },
    "hoeren": { "parts": [] },
    "schreiben": { "parts": [] },
    "sprechen": { "parts": [] }
  }
}
```

Times, replay limits, scoring and pass marks come from `specs.json`, never from a test file. Part
ids, types and item counts must match the rules for that exam. Every id must be unique in the file.

A Lesen part:

```json
{
  "id": "l1",
  "type": "true_false",
  "instructions": "Sind die Sätze richtig oder falsch?",
  "texts": [{ "id": "l1-t1", "title": "Eine E-Mail", "body": "Ich komme am Freitag." }],
  "items": [{
    "id": "l1-1", "textId": "l1-t1", "prompt": "Er kommt am Samstag.", "answer": "falsch",
    "evidence": "Ich komme am Freitag.", "trap": "Friday, not Saturday."
  }]
}
```

- **Hören** texts use `lines` instead of `body`: `{ "speaker": "Frau", "voice": "f", "text": "…" }`,
  with `voice` `f` or `m`.
- `evidence` must be copied **word for word** from the text; it is what gets highlighted.
- `trap` is the short explanation shown after answering. Its Bangla belongs in `src/data/hints-bn.json`, found by the exact English text.
- **Multiple choice** items carry `options: [{ "id": "a", "text": "…" }]`; `answer` is an option id.
  For picture answers use `icon` and `alt` instead of `text`.
- **Writing** parts need `prompt`, `points` and `sample`. **Speaking** parts need `prompt`, `points`,
  `phrases` and, where used, `cards`, `topics`, or for planning together a calendar in `texts` and
  the other person's `partner.lines`. Both can name `situations`: ids of the phrase groups
  in [`src/data/guide-a1.js`](src/data/guide-a1.js).
- **Corrections** (`corrections`): `rows` with `text`, or `head`, `label` and `text`; a row with `example` shows a
  corrected sample. Each item names its `row` (counted from 1), the `wrong` words in it and the accepted `answer` list.
- **Rephrasing** (`rewrite`): `texts[0].body` holds the talk with `{0}` for the solved `example` and one `{item id}` per
  passage. The example and each item have the old `passage` and the `word` to use; an item's `answer` lists the accepted
  solutions, and each must contain the word unchanged. Other solutions are rated 2, 1 or 0 by the learner or the AI.
- **Choice of topic:** `variants` on a writing or speaking part. A part with `follows: "p2"` takes the topic
  chosen in `p2`: each of its variants names it in `for`.
- `freeSpelling: true` on an item accepts small spelling mistakes, `sheet: true` on a gap text shows a note
  sheet, and `pictures` puts pictures into a speaking task.
- `regional`: notes on Austrian or Swiss words, a list on the item, for example
  `[{ "term": "Velo", "standard": "das Fahrrad", "region": "CH", "en": "bicycle" }]`.

A new test counts as a **full mock** only if it has all four modules and its exam has no `unverified`
rules in `specs.json`; otherwise it is practice only.

### Limits to know before writing for another exam

Every exam in `specs.json` has one test that uses all its task types, so copy the one of the same exam.

## Keyboard

| Key | Does |
|---|---|
| `Alt` + `A` `O` `U` `S` | `ä` `ö` `ü` `ß` in German text fields (with `Shift`: capitals) |
| `Space` | Turn the card / play the listening text / start-stop the exam clock |
| `1` – `6` | Pick an answer |
| `←` `↓` `→` | `der` / `die` / `das` in the Artikel round |
| `Enter` | Check answer / next question |
| `Tab` | Hint (Verben) |
| `H` | Hear it spoken |
| `N` | New exam task |
| `Shift` + `1`–`8` | Jump between drills |
| `Esc` | Close settings or the Rules & tips drawer |

## How the scheduling works

`Vokabeln` uses a simplified **SM-2** algorithm, the same family Anki uses:

- You grade each card `Nochmal / Schwer / Gut / Leicht`.
- Each card carries an *ease* (how easy it is for you) and an *interval* (days until it returns).
- `Gut` multiplies the interval by the ease; `Nochmal` resets it to zero and the card comes
  back later **in the same session**, not tomorrow.
- The other drills don't schedule by date — they weight the random pick, so an item you keep
  missing shows up several times more often than one you know.

Progress lives in `localStorage` under the `gg.*` keys (the prefix is from the app's old name and is
kept so that nobody loses progress). Without an account, clearing your
browser data clears your progress — see [Sync across devices](#sync-across-devices).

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

The home page then has a **Sign in** button at the top right (a small person on phones) for signing in or creating
an account. Once signed in, it is a circle with the first letter of the email address and opens the **Account** section
in the settings (⚙), which has **Sync now** and **Sign out**. A first
visit starts with a small card: an account, or go on as a guest. It is shown once, never to someone who
has progress or an exam open. Guests who have finished a mock or practised on three days see a small reminder on the
home page. **Not now** hides it for two weeks, and the second time for good.

### When accounts stop working

Supabase [pauses free projects](https://supabase.com/docs/guides/platform/free-project-pausing) after about
a week with little use. The project's address then disappears, and the browser only reports "Failed to
fetch". The app says that the sync server cannot be reached, and everything stays on the device.
To fix it, open the project in the Supabase dashboard and press **Resume project** (possible for a year).

Supabase's own email service only writes to members of your Supabase team, about two emails an hour. So
for other people to sign up, turn off *Confirm email* (step 5) or set up your own SMTP server.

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

Also merged: practice per skill (the device with more answers wins) and the last 20 exam results.

The **exam in progress** is not monotonic, so it has its own rule: starting or resuming it takes a new,
higher turn, and the highest turn wins. The device that opened the exam last holds it; the other one closes
its copy within about 20 seconds (or when it is next online) and says so. A timed exam keeps its end time, so
the clock runs on while you change devices. Finishing or discarding it ends it everywhere. There is one exam
in progress per account. Voice recordings are never sent.

Missed questions, diagnoses, the study plan and the exam date stay on the device. **⚙ → Backup** saves
everything as one file and loads it in another browser.

Syncing happens on sign-in, four seconds after your last answer, and when you close the tab.
"Fortschritt löschen" while signed in overwrites the server too, rather than merging — you
asked to delete it, so it deletes on every device: each deletion has a time, and a device that has synced
with the account before empties itself when it hears of a newer one.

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

The A1, A2 and B1 vocabulary covers every headword of the official lists; the translations, example
sentences, rules and memory tricks were written for this app. B2 has no official list; its
headwords follow a published theme list, with some additions. Each word appears once, at the lowest level whose list has it.

## Adding drill content

**The words** live in [`a1.json`](src/data/words/a1.json), [`a2.json`](src/data/words/a2.json),
[`b1.json`](src/data/words/b1.json) and [`b2.json`](src/data/words/b2.json) in `src/data/words/`, one word per line. Edit them, then run
`node scripts/test-engine.mjs`, which reports missing articles, plurals, verb forms and duplicates.
The Bangla meanings and example sentences are in files next to them (`bn-a1.json` to `bn-b2.json`), listed by the word, or by its `id` where it has
one. They are only loaded when the learner chose Bangla. A new word needs its Bangla there, or the tests fail.
The rules, tricks and notes of the word cards and the whole grammar guide have their Bangla in `src/data/notes-bn.json`, found by
the exact English text (the example sentences of the guide by the German). Change the English and the Bangla needs changing too.

The Bangla for menus, messages and exam tips is in `src/data/menu-bn.json`, also by the exact English text; `src/ui/menus.js` shows it.
The Bangla for the hints under the exam answers (`trap`), for the regional words and for what the points mean (`note` in `src/data/specs.json`)
is in `src/data/hints-bn.json`.
In these texts `{n}` stands for a number, `{}` for a part that stays as it is and `{t}` for a part that is translated too. The Bangla uses
`{1}`, `{2}` … in the order of the English. The tests name every tip or menu text without Bangla.

| Field | Meaning |
|---|---|
| `w`, `a`, `pl`, `gen` | Word, article, plural, genitive |
| `pos`, `p` | `noun`, `verb`, `adjective` or `other`; `p` is the finer type (`prep`, `num`, …) |
| `t` | Topic, one of the `topics` at the top of `a1.json` |
| `en`, `ex`, `exEn` | Meaning, example, translated example |
| `rule`, `trick` | Nouns: why it has this article, and a memory trick |
| `num`, `noart` | Nouns: `sg` or `pl` only; used without an article |
| `forms`, `aux`, `kind`, `sep`, `refl` | Verbs: er-form, Präteritum, Perfekt; helper verb; type |
| `comp`, `sup` | Comparative and superlative |
| `f`, `note`, `alt`, `say` | Female form, usage note, other accepted answers, how to read it aloud |
| `id` | Only for a word spelled like another one: its own progress key |
| `src` | `list` (in the source list), `intro` (named only in its introduction or word groups), `combination` and `phrase` (B2) or `extra` |

The other data files are plain arrays. Append a line and reload — nothing to rebuild.

**`data/vokabeln.js`** — empty; a quick place for words of your own:

```js
{l:"B2",a:"die",w:"Gelassenheit",pl:"",p:"n",en:"calmness, composure",
 ex:"Ich bewundere deine Gelassenheit.",exEn:"I admire your composure."},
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

MIT — see [LICENSE](LICENSE). The practice content in `data/` and `src/data/exams/` is original and covered by
the same licence.
