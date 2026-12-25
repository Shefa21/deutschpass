# Exam specifications: Goethe and ÖSD, A1 to C2

Checked 25 December 2026. This page is for people; the app reads the same rules from
[`src/data/specs.json`](src/data/specs.json). If you change a rule, change both and run
`node scripts/validate-exams.mjs`.

**Do not mix the two bodies up.** They differ in structure, pass mark, dictionary rule and
preparation time, and ÖSD's pass mark is **not** 60% at every level.

## Pass rules

| Exam | Passed when | Subtest floors | Sources |
|---|---|---|---|
| Goethe A1 | 60 of 100 overall, all parts taken | none | [G1] |
| Goethe A2 | written 45 of 75 **and** oral 15 of 25 | none | [G2] [G6] |
| Goethe B1, B2, C1, C2 | 60 of 100 in **each** module, no compensation | n/a | [G3] [G5] [G8] [G10] |
| ÖSD A1 | written 38 of 75 **and** oral 12 of 25 | Lesen 6/30, Hören 6/30, Schreiben 4/15 | [O1] [O2] |
| ÖSD A2 | written 35 of 70 **and** oral 10 of 20 | Lesen 5/25, Hören 6/30, Schreiben 3/15 | [O3] [O4] |
| ÖSD B1 | 60 of 100 in **each** module | n/a | [O5] [O6] |
| ÖSD B1 Österreich (ZDÖ B1) | written 135 of 225 **and** oral 45 of 75 | none | [O11] [O12] |
| ÖSD B2 | written 42 of 70 **and** oral 18 of 30 | Lesen 10/20, Hören 10/20, Schreiben 15/30 | [O7] [O8] |
| ÖSD C1 | written 42 of 70 **and** oral 18 of 30 | Lesen 10/20, Hören 10/20, Schreiben 15/30 and 7/15 in each text | [O17] [O18] |
| ÖSD C2 | 24 of 40 in **each** module | Schreiben 10/18 in text 1 and 13/22 in text 2 | [O21] [O22] |

- **Goethe A1 and A2 are not modular.** Only B1 and above have independent modules.
- **ÖSD A1, A2, B2 and C1 have two modules**, written and oral. Within the written module, parts
  compensate for each other, but missing any floor fails the whole written module.
- **ÖSD C1 and C2, Schreiben:** a text under its own minimum makes the whole Schreiben result 0.
- **ÖSD C2 has four modules** that are passed one by one, without a total.
- **ÖSD B1 Österreich is a different exam.** "ÖSD Zertifikat Deutsch Österreich B1" (ZDÖ B1) is not the
  joint B1: other tasks, other points, and two modules (written, oral) instead of four. Age 16 and over.
- **B1 is a joint exam** by Goethe-Institut, ÖSD and the University of Fribourg, so both
  bodies share one format.

## Time, dictionary, preparation

Minutes. Hören and Sprechen times are approximate in the regulations.

| Exam | Lesen | Hören | Schreiben | Sprechen | Prep | Dictionary |
|---|---|---|---|---|---|---|
| Goethe A1 | 25 | 20 | 20 | 15, group | **0** | no |
| Goethe A2 | 30 | 30 | 30 | 15, pair | 0 | no |
| B1 (both) | 65 | 40 | 60 | 15, pair | 15 | no |
| ÖSD B1 Österreich | 90 (with Sprachbausteine) | 30 | 40 | 15, pair or individual | 10 | no |
| Goethe B2 | 65 | 40 | 75 | 15, pair (10 individual) | 15 | no |
| Goethe C1 | 65 | 40 | 75 | 20, pair (15 individual) | 20 | no |
| Goethe C2 | 80 | 35 | 80 | 15, individual | 15 | no |
| ÖSD A1 | 25 | 10 | 20 | 10, individual | 10 | no |
| ÖSD A2 | 30 | 15 | 30 | 10, pair or individual | 10 | no |
| ÖSD B2 | 90 | 30 | 90 | 20, pair (15 individual) | 15 | **yes**, general mono- or bilingual |
| ÖSD C1 | 90 | 40 | 90 | 20, individual | 20 | **yes**, German only |
| ÖSD C2 | 90 | 40 | 90 | 20, individual | 20 | **yes**, German only |

Goethe A1: the app runs Lesen and Schreiben on one shared 45-minute clock in a full mock (`shared` in
`specs.json`); the 25 and 20 minutes above are the recommended split and the single-module limits.

### Order and breaks

| Exam | Recommended order | Breaks in the rules |
|---|---|---|
| Goethe A1 | Hören, Lesen, Schreiben, Sprechen | none between the written parts |
| Goethe A2 | Lesen, Hören, Schreiben, Sprechen | none between the written parts, 90 minutes in one go [G6] |
| B1 (both), Goethe B2, C1, C2 | Lesen, Hören, Schreiben, Sprechen | at least 15 minutes between written modules |
| ÖSD A1, A2 | Lesen, Hören, Schreiben, Sprechen | an optional short one after Hören |
| ÖSD B1 Österreich | Lesen, Hören, Schreiben, Sprechen | about 15 minutes after Hören, recommended |
| ÖSD B2, C1 | Lesen, Hören, Schreiben, Sprechen | at least 15 minutes after Hören |
| ÖSD C2 | Lesen, Hören, Schreiben, Sprechen | at least 15 minutes after each written module |

### Grades (ÖSD)

Points from which each grade starts: written / oral / total.

| Exam | Sehr gut | Gut | Befriedigend | Bestanden |
|---|---|---|---|---|
| ÖSD A2 | 62 / 18 / 80 | 50 / 15 / 64 | n/a | 35 / 10 / 45 |
| ÖSD B1 Österreich | 203 / 67.5 / 270 | 180 / 60 / 240 | 158 / 52.5 / 210 | 135 / 45 / 180 ("Ausreichend") |
| ÖSD B2, C1 | 62 / 27 / 88 | 53 / 23 / 75 | n/a | 42 / 18 / 60 |

ÖSD C2 grades each module: *Sehr gut* from 36, *Gut* from 30, *Bestanden* from 24 of 40.

Goethe C1 and C2 grade each module: *sehr gut* from 90, *gut* from 80, *befriedigend* from 70, *ausreichend* from 60 of 100.

Everywhere else both exams must be passed. A total above the pass mark does not make up for a failed one.

## Part by part

"Table" means correct answers convert to points through an official table, held in `specs.json`.

### Goethe A1 (raw points × 1.66, total rounded)

| Part | Task | Items | Plays |
|---|---|---|---|
| Hören 1 / 2 / 3 | a-b-c / Richtig-Falsch / a-b-c | 6 / 4 / 5 | 2 / **1** / 2 |
| Lesen 1 / 2 / 3 | Richtig-Falsch / which of two websites / Richtig-Falsch on signs | 5 / 5 / 5 | |
| Schreiben 1 | Complete a form | 5 | |
| Schreiben 2 | Short message, about 30 words, 3 points | 10 points | |
| Sprechen 1 / 2 / 3 | Introduce yourself / ask and answer / make requests | 3 / 6 / 6 points | |

### Goethe A2 (Lesen, Hören, Schreiben: raw points × 1.25)

Rounding [G6]: Schreiben to a whole number **before** × 1.25; Sprechen to a whole number; then the total. A half
goes up. The rules round no other subtotal, so 44.75 in the written part is still a fail. Grades are for the
total only: 90 sehr gut, 80 gut, 70 befriedigend, 60 ausreichend.

| Part | Task | Items | Plays |
|---|---|---|---|
| Lesen 1 / 2 / 3 | a-b-c on article / notice board / correspondence | 5 each | |
| Lesen 4 | Match people to 6 ads; one person has no match | 5 | |
| Hören 1 / 2 / 3 / 4 | a-b-c / match pictures / a-b-c pictures / Ja-Nein | 5 each | 2 / 1 / 1 / 2 |
| Schreiben 1 / 2 | Text message, 20–30 words / semi-formal email, 30–40 words | 10 points each | |
| Sprechen 1 / 2 / 3 | Questions / talk about yourself / plan together | 4 / 8 / 8 points, plus 5 for pronunciation | |

The two official practice papers in `references/` agree on every line above. Speaking has no
preparation time. In Lesen 4 one person has no advert.

### B1, both bodies (Lesen and Hören: 30 items × 3.33)

| Part | Task | Items | Official minutes |
|---|---|---|---|
| Lesen 1 | Richtig-Falsch, blog or email | 6 | 10 |
| Lesen 2 | a-b-c on two press texts | 6 | 20 |
| Lesen 3 | Match 10 ads; one situation has no match | 7 | 10 |
| Lesen 4 | Ja-Nein: is this person for it? | 7 | 15 |
| Lesen 5 | a-b-c on house rules or similar | 4 | 10 |
| Hören 1 | Five short texts, each one Richtig-Falsch and one a-b-c. Played **twice** | 10 | |
| Hören 2 | a-b-c on a guided tour or talk. Played once, 60 seconds to read | 5 | |
| Hören 3 | Richtig-Falsch on an informal conversation. Played once, 60 seconds to read | 7 | |
| Hören 4 | Radio discussion, "Wer sagt was?": presenter and two guests. Played **twice**, 60 seconds to read | 8 | |
| Schreiben 1 / 2 / 3 | Email to a friend with 3 points, about 80 words / opinion in an online guestbook, about 80 / formal email, about 40 | 40 / 40 / 20 points | 20 / 25 / 15 |
| Sprechen 1 / 2 / 3 | Plan something together (4 points) / present one of two topics on 5 slides / give feedback, ask and answer a question | 28 / 40 / 16 points, plus 16 for pronunciation | 3 / 3 / 2 |

Hören takes about 40 minutes, 5 of them for copying the answers. The 15 minutes of preparation are
done alone, with notes; the notes may be used but not read out.

### ÖSD B1 Österreich (ZDÖ B1)

| Part | Task | Items | Plays | Points |
|---|---|---|---|---|
| Lesen 1 | Match 5 texts to 10 headings (20 min) | 5 | | 25 |
| Lesen 2 | a-b-c on an article (35 min) | 5 | | 25 |
| Lesen 3 | Match 10 situations to 12 adverts; some have none (15 min) | 10 | | 25 |
| Sprachbausteine 1 | Email with gaps, a-b-c (10 min) | 10 | | 15 |
| Sprachbausteine 2 | Letter with gaps, 15 words to choose from (10 min) | 10 | | 15 |
| Hören 1 | Five people on one topic, Richtig-Falsch | 5 | 1 | 25 |
| Hören 2 | Radio interview, Richtig-Falsch | 10 | 2 | 25 |
| Hören 3 | Five short announcements, Richtig-Falsch | 5 | 2 | 25 |
| Schreiben | One email: choose A (personal) or B (semi-formal). Four points, greeting, introduction, ending. No word count is given | | | 45 (15 × 3) |
| Sprechen 1–3 | Get to know each other / talk about a topic from three short statements / solve a task together | | | 75 (30 × 2.5) |

Written: 105 + 75 + 45 = 225. The two modules can be taken and repeated separately.

### Goethe B2 (Lesen and Hören: 30 items × 3.33)

From the Goethe model paper [G4] and the rules of September 2025 [G5].

| Part | Task | Items | Official minutes |
|---|---|---|---|
| Lesen 1 | Forum: match statements to 4 people; each can be used more than once | 9 | 18 |
| Lesen 2 | Article with gaps: 8 sentences for 6 gaps | 6 | 12 |
| Lesen 3 | a-b-c on a newspaper article | 6 | 12 |
| Lesen 4 | Match opinions to headings: 8 opinions, one is the example, one is left over | 6 | 12 |
| Lesen 5 | Match headings to paragraphs of rules: 8 headings, one is the example, four are left over | 3 | 6 |
| Hören 1 | Five short texts, each one Richtig-Falsch and one a-b-c. Played **once**, 15 seconds to read the example | 10 | |
| Hören 2 | a-b-c on a radio interview with an expert. Played **twice**, 90 seconds to read | 6 | |
| Hören 3 | Radio discussion, "Wer sagt das?": presenter and two guests. Played **once**, 60 seconds to read | 6 | |
| Hören 4 | a-b-c on a short talk. Played **twice**, 90 seconds to read | 8 | |
| Schreiben 1 / 2 | Forum post, 4 points, about 150 words / message, 4 points in your own order, about 100 words | 60 / 40 points | 50 / 25 |
| Sprechen 1 / 2 | Talk on one of two topics, then questions / discussion of a yes-or-no question | 44 / 40 points, plus 16 for pronunciation | 4 each / 5 together |

Lesen and Hören include about 5 minutes for copying the answers. Notes from the preparation may be used in
Sprechen. The opening chat (about 1 minute) is not marked. Grades for each module: 90 sehr gut, 80 gut,
70 befriedigend, 60 ausreichend.

### ÖSD A1

| Part | Task | Items | Plays | Points |
|---|---|---|---|---|
| Lesen 1 | Match situations to 6 ads | 5 | | 10, table |
| Lesen 2 | Ja-Nein, two questions on each of 3 ads | 6 | | 10, table |
| Lesen 3 | Match texts to 6 pictures | 5 | | 10, table |
| Hören 1 | Match recordings to 6 pictures | 5 | 1 | 10, table |
| Hören 2 | Fill in a note from a phone message | 5 | 2 | 10, table |
| Hören 3 | One choice per speaker | 5 | 1 | 10, table |
| Schreiben 1 | Complete a form | 10 | | 5, table |
| Schreiben 2 | Reply to an email, about 30 words | | | 10 |
| Sprechen 1–3 | Introduce yourself / describe a picture / role play | | | 25 in total |

### ÖSD A2

| Part | Task | Items | Plays | Points |
|---|---|---|---|---|
| Lesen 1 | Match 5 texts to 10 headings | 5 | | 15, table |
| Lesen 2 | a-b-c on a newspaper text | 5 | | 10, table |
| Hören 1 | Tick the 4 correct of 8. Five ticks cost 3 points, more than five score 0 | 4 | 1 | 10, table |
| Hören 2 | Fill in a note from a phone message | 5 | 2 | 10, table |
| Hören 3 | Several choices per speaker. Per row: no error 2, one error 1, otherwise 0 | 5 | 1 | 10 |
| Schreiben | Reply to an email, about 50 words | | | 15 |
| Sprechen 1–2 | Introduce yourself (5 of 6 topics) / plan together | | | 20 in total |

### ÖSD B2

| Part | Task | Items | Points |
|---|---|---|---|
| Lesen 1 | a-b-c on an article | 5 | 5 |
| Lesen 2 | Match 5 texts to 10 headings | 5 | 5 |
| Lesen 3 | Restore the cut-off right margin, up to 3 letters each | 20 | 5, table |
| Lesen 4 | One missing word per gap | 10 | 5, table |
| Hören 1 | Radio programme in 4 sections, Richtig-Falsch. Played **twice**, 90 seconds to read. All answers the same scores 0 | 10 | 10 |
| Hören 2 | Conversation comparing three offers. Played once, 90 seconds to read. A table of 10 rows: 5 to write, 5 to tick | 30 cells | 10, table |
| Schreiben 1 | Letter of complaint that uses all the notes on an advert, about 120 words | | 15 |
| Schreiben 2 | Choose A (react to three opinions) or B (a text on a headline), about 120 words | | 15 |
| Sprechen 1–3 | Get to know someone and give advice / choose 1 of 3 pictures, describe and interpret it / exchange of views in a role; about 5 minutes each | | 30 in total |

Hören 2 is first counted in measuring points: a written cell is worth 1, a ticked cell 2 (no error),
1 (one error) or 0. The most is 45, and the official table turns that into 0 to 10 points
(43–45 = 10, 24–28 = 5; the whole table is in `specs.json`).

### Goethe C1 (Lesen, Hören: raw points × 3.33)

| Part | Task | Items | Plays | Minutes |
|---|---|---|---|---|
| Lesen 1 | One word per gap, a-b-c-d | 8 | | 10 |
| Lesen 2 | a-b-c on an article | 7 | | 20 |
| Lesen 3 | Put 8 of 10 sentences back into a text | 8 | | 20 |
| Lesen 4 | Who says that? Three contributions; two statements fit nobody | 7 | | 15 |
| Hören 1 | Podcast: which of three books? 60 seconds to read | 6 | 1 | |
| Hören 2 | Interview: true, false or not said. 60 seconds to read | 9 | 2 | |
| Hören 3 | Discussion in 4 sections, a-b-c. 30 seconds to read before each | 8 | 1 | |
| Hören 4 | Talk, a-b-c. 90 seconds to read | 7 | 2 | |
| Schreiben 1 / 2 | Forum post, about 230 words / message, about 120 words | 60 / 40 points | | 50 / 25 |
| Sprechen 1 / 2 | Talk on one of two topics with questions / discussion that ends in an agreement | 52 / 32 points, plus 16 for pronunciation | | 7 / 5 |

### Goethe C2 (Großes Deutsches Sprachdiplom)

| Part | Task | Items | Plays | Points | Minutes |
|---|---|---|---|---|---|
| Lesen 1 | a-b-c-d on a commentary | 10 | | 40 | 25 |
| Lesen 2 | Match 6 of 8 statements to sections of a text | 6 | | 18 | 20 |
| Lesen 3 | Put 6 of 7 passages back into a report | 6 | | 18 | 25 |
| Lesen 4 | Match statements to 4 adverts | 8 | | 24 | 10 |
| Hören 1 | Five extracts, Ja-Nein | 15 | 1 | 30 | 12 |
| Hören 2 | Who says that: one, the other, or both? | 5 | 1 | 20 | 5 |
| Hören 3 | Interview, a-b-c | 10 | 2 | 50 | 18 |
| Schreiben 1 | Rephrase 10 passages of a talk with a given word: 2, 1 or 0 each | 10 | | 20 | 20 |
| Schreiben 2 | One of four topics, about 350 words; two of the four are about books | | | 80 | 60 |
| Sprechen 1 / 2 | Talk on one of two topics with questions / argue for or against | | | 50 / 50 | 10 / 5 |

### ÖSD C1

| Part | Task | Items | Points |
|---|---|---|---|
| Lesen 1 | a-b-c on an article | 5 | 5 |
| Lesen 2 | Match 5 texts to 10 headings | 5 | 5 |
| Lesen 3 | Put 5 of 7 passages back into a text | 5 | 5 |
| Lesen 4 | One missing word per gap | 15 | 5, table (3 gaps = 1 point) |
| Hören 1 | Radio programme, a-b-c. Played twice, 2 minutes to read | 10 | 10 |
| Hören 2 | Talk, complete a note sheet. Played twice, 90 seconds to read. Spelling does not count | 10 | 10 |
| Schreiben 1 | Formal reply to a complaint that uses all the notes, about 40 minutes | | 15 |
| Schreiben 2 | One of three topics, **at least** 250 words, about 50 minutes | | 15 |
| Sprechen 1–3 | Phone call with an apology / choose between two pictures together / short talk from a handout, with questions; about 5, 5 and 10 minutes | | 30 in total |

### ÖSD C2

| Part | Task | Items | Points |
|---|---|---|---|
| Lesen 1 | a-b-c on an article | 5 | 10 |
| Lesen 2 | Put 5 of 7 passages back into a text | 5 | 10 |
| Lesen 3 | Find and correct 10 wrong words. Each correction beyond the tenth loses 1 point | 10 | 10 |
| Lesen 4 | Restore the cut-off right margin. Spelling counts | 20 | 10, table |
| Hören 1 | Message with changes: correct 5 details in a draft. Played **once**, 90 seconds to read | 5 | 15 |
| Hören 2 | Radio programme, a-b-c. Played **once**, 2 minutes to read | 10 | 13, table |
| Hören 3 | Talk, complete a summary. Played twice, 90 seconds to read | 10 | 12, table |
| Schreiben 1 | Formal letter that uses all the notes, about 35 minutes | | 18 |
| Schreiben 2 | Information text, A or B, **at least** 250 words, about 55 minutes | | 22 |
| Sprechen 1–3 | Settle a problem / present one of two topics for 5 to 10 minutes / defend your position on the same topic | | 40 in total |

## Marking criteria

| Exam | Schreiben | Sprechen |
|---|---|---|
| Goethe A1 | 3 content points (3 / 1.5 / 0 each), form (1 / 0.5 / 0) | full, half or no points per part |
| Goethe A2 | Aufgabenerfüllung and Sprache, 5 each per task. Under 50% of the word count, or 0 for the task, scores 0 | Aufgabenerfüllung and Sprache per part, plus Aussprache |
| ÖSD A1 [O9] [O10] | Task (0, −1, −2, or off topic: everything 0), text type 1, coherence 1, vocabulary 4, accuracy 4. 20–24 words lose 1 point, 15–19 lose 2, under 15 scores 0 | One sheet for all tasks: tasks 1–3 4 each, vocabulary 5, pronunciation and fluency 4, accuracy 4 |
| ÖSD A2 | Task (+1 to −2), text type 2, coherence 2, vocabulary 5, accuracy 5. Under 40 words loses 1 to 3 points; under 26 scores 0 | Task 1: 3, task 2: 3, vocabulary 5, pronunciation and fluency 4, accuracy 5 |
| B1 (both) | Tables below. 0 for Erfüllung makes the whole task 0 | Tables below, plus Aussprache 16 for the module |
| ÖSD B1 Österreich [O13] [O14] | Task (0 to −4), text type 3, coherence 2, vocabulary 5, accuracy 5; total × 3. Off topic, or 0 in one of the last four: everything 0 | One sheet: task 1 3, task 2 4, task 3 4, vocabulary 7, clarity 5, accuracy 7; total × 2.5 |
| ÖSD B2 [O15] [O16] | Task (0 to −3), then for text 1 / 2: text type 3 / 2, coherence 2 / 3, vocabulary 5, accuracy 5. Off topic, or 0 in one of the last four: 0. Under half the words scores 0 for text 2 only | One sheet: tasks 1–3 3 each, vocabulary 7, clarity 7, accuracy 7. 0 in one of the last three fails the oral exam |
| ÖSD C1 [O19] [O20] | Task (0 to −3), then for text 1 / 2: text type 3 / 2, coherence 2 / 3, vocabulary 5, accuracy 5. Off topic, or 0 in one of the last four: 0. Text 2 loses 1 point under 250 words, 2 under 230, 3 under 210, 4 under 190, and is 0 under 170 | One sheet: tasks 1–3 3 each, vocabulary 7, clarity 7, accuracy 7. 0 anywhere fails the oral exam |
| ÖSD C2 [O23] [O24] | As C1, with text type 3 / 5, coherence 3 / 5, vocabulary 6, accuracy 6 | One sheet: tasks 6, 7 and 6, vocabulary 7, clarity 7, accuracy 7. 0 anywhere fails the module |
| Goethe B2 [G4] | Tables below. 0 for Erfüllung makes the whole task 0 | Tables below, plus Aussprache 16 for the module |
| Goethe C1 [G7] | As B2: 60 and 40 points | Tables below, plus Aussprache 16 for the module |
| Goethe C2 [G9] [G10] | Text 1: 2, 1 or 0 per passage. Text 2: Aufgabenerfüllung, Textaufbau, Kohärenz, Wortschatz, Strukturen, 16 / 12 / 8 / 4 / 0 each. 0 in any of them, or under half the words, makes text 2 0 | Each part: Erfüllung, Kohärenz, Wortschatz, Strukturen, Aussprache, 10 / 7.5 / 5 / 2.5 / 0 each |

### B1 (Goethe and ÖSD), points per criterion

| Task | Erfüllung | Kohärenz / Interaktion | Wortschatz | Strukturen | Total |
|---|---|---|---|---|---|
| Schreiben 1 and 2 | 10 / 7.5 / 5 / 2.5 / 0 | 10 / 7.5 / 5 / 2.5 / 0 | 10 / 7.5 / 5 / 2.5 / 0 | 10 / 7.5 / 5 / 2.5 / 0 | 40 each |
| Schreiben 3 | 4 / 3 / 2 / 1 / 0 | 4 / 3 / 2 / 1 / 0 | 6 / 4.5 / 3 / 1.5 / 0 | 6 / 4.5 / 3 / 1.5 / 0 | 20 |
| Sprechen 1 | 8 / 6 / 4 / 2 / 0 | 4 / 3 / 2 / 1 / 0 | 8 / 6 / 4 / 2 / 0 | 8 / 6 / 4 / 2 / 0 | 28 |
| Sprechen 2 | 12 / 9 / 6 / 3 / 0 | 4 / 3 / 2 / 1 / 0 | 12 / 9 / 6 / 3 / 0 | 12 / 9 / 6 / 3 / 0 | 40 |
| Sprechen 3 | 16 / 12 / 8 / 4 / 0 | | | | 16 |
| Aussprache, whole module | 16 / 12 / 8 / 4 / 0 | | | | 16 |

Each step stands for A to E. For Erfüllung in Schreiben, A means all content points done well in content
and length, and E means under half the words or off topic.

### Goethe B2, points per criterion

| Task | Erfüllung | Kohärenz / Interaktion | Wortschatz | Strukturen | Total |
|---|---|---|---|---|---|
| Schreiben 1 | 14 / 10.5 / 7 / 3.5 / 0 | 14 / 10.5 / 7 / 3.5 / 0 | 16 / 12 / 8 / 4 / 0 | 16 / 12 / 8 / 4 / 0 | 60 |
| Schreiben 2 | 10 / 7.5 / 5 / 2.5 / 0 | 10 / 7.5 / 5 / 2.5 / 0 | 10 / 7.5 / 5 / 2.5 / 0 | 10 / 7.5 / 5 / 2.5 / 0 | 40 |
| Sprechen 1 | 8 / 6 / 4 / 2 / 0 | 8 / 6 / 4 / 2 / 0 | 8 / 6 / 4 / 2 / 0 | 8 / 6 / 4 / 2 / 0 | 44, with 12 / 9 / 6 / 3 / 0 for the answers to questions |
| Sprechen 2 | 10 / 7.5 / 5 / 2.5 / 0 | 10 / 7.5 / 5 / 2.5 / 0 | 10 / 7.5 / 5 / 2.5 / 0 | 10 / 7.5 / 5 / 2.5 / 0 | 40 |
| Aussprache, whole module | 16 / 12 / 8 / 4 / 0 | | | | 16 |

Under half the words, or off topic, is E for Erfüllung, and then the text gets 0 points.

### Goethe C1, points per criterion

Schreiben has the same table as Goethe B2.

| Task | Erfüllung | Kohärenz / Interaktion | Wortschatz | Strukturen | Total |
|---|---|---|---|---|---|
| Sprechen 1 | 10 / 7.5 / 5 / 2.5 / 0 | 10 / 7.5 / 5 / 2.5 / 0 | 10 / 7.5 / 5 / 2.5 / 0 | 10 / 7.5 / 5 / 2.5 / 0 | 52, with 12 / 9 / 6 / 3 / 0 for the answers to questions |
| Sprechen 2 | 8 / 6 / 4 / 2 / 0 | 4 / 3 / 2 / 1 / 0 | 10 / 7.5 / 5 / 2.5 / 0 | 10 / 7.5 / 5 / 2.5 / 0 | 32 |
| Aussprache, whole module | 16 / 12 / 8 / 4 / 0 | | | | 16 |

## Language

- **ÖSD** uses standard texts from Austria, Germany and Switzerland. At A1, regional words that
  matter for an answer are explained. The model papers show this in use: *CHF 1'200,–* and
  *ein E-Mail* (neuter in Austria).
- **Goethe** uses standard German. The app shows regional notes only for ÖSD and joint B1 tests.
- **A1 vocabulary (ÖSD):** words outside the A1 lists are allowed only if they are built from A1
  words, clear from context, explained, or not needed for the answer.

## Not confirmed

Nothing at the moment. A missing rule goes on this list and into `unverified` in `specs.json`; the app
won't offer a timed full mock for that exam until it is confirmed.

Every exam here has a model test and complete rules: Goethe A1, A2, B1, B2, C1 and C2,
and ÖSD A1, A2, B1, B1 Österreich, B2, C1 and C2. Goethe B1 and ÖSD B1 share one test, because it is the same paper.

## Conflicts and app decisions

- **ÖSD A1 Schreiben floor.** The June 2026 score sheet [O1] says 4 of 15 across both tasks; the 2024
  brochure and the April 2025 marking sheet [O9] say 4 of 10 on task 2. The app follows the newest one.
- **ÖSD A1 marking sheets.** The app uses the 2025 sheets [O9] [O10]. Newer versions may exist, but
  could not be downloaded when this was checked.
- **Module order.** Only Goethe A1 recommends Hören first [G1]. The rules for Goethe A2 [G6], Goethe B1
  and B2 [G3] and all ÖSD levels [O2, O4, O6, O8] recommend Lesen, Hören, Schreiben. Exam centres may change the order.
- **Exam day.** The checklist in the drawer uses the same documents: photo ID, phones and watches handed
  in, non-erasable pens, a dictionary only at ÖSD B2, C1 and C2, and the breaks (Goethe A1 and A2 none; Goethe B1 to C2 and
  ÖSD B1 at least 15 minutes between modules; ÖSD B2 and C1 at least 15 minutes after Hören; ÖSD C2 at least 15 minutes after each written module; ÖSD A1/A2 an
  optional one after Hören). Arriving about 30 minutes early, the invitation and the water bottle come
  from pages of single Goethe exam centres.
- **ÖSD B2 floors.** Older papers and websites say 7 for Lesen and Hören. The June 2026 score
  sheet says 10.
- **Goethe A1 Sprechen 2 and 3.** The paper gives full, half or no points for each part. The app
  applies that to the 6 points as a whole.
- **Goethe A2 preparation.** The examiner script allows about 20 seconds to read each task and no
  separate preparation, so the app uses 0 minutes.
- **Goethe regional German.** "Standard German only" comes from the project brief, not from a
  regulation.
- **ÖSD C2 Sprechen.** Only the length of the talk is published (5 to 10 minutes). The app's split of the
  20 minutes into 5, 10 and 5 is its own estimate.
- **ÖSD C1 and C2 notes.** Spelling mistakes do not count in Hören. The app accepts one wrong letter in words
  of five letters or more and two from nine letters on; a human marker may be more generous.
- **Goethe C2 Schreiben 2.** The exam offers two free topics and two about books from a list that changes every
  year. The app has the two free ones only.
- **Goethe C2 Schreiben 1.** The app accepts listed solutions at once and gives 0 where the given word is
  missing or changed. Any other one is rated 2, 1 or 0 by the learner
  or the AI, because more than one can be right.
- **Goethe C2 Hören.** The time to read the questions is not published, so the app names only the length of each part.
- **Part time limits.** Only B1, Goethe B2, C1 and C2 and ÖSD B1 Österreich publish minutes per part, and ÖSD C1 for Sprechen. Elsewhere the exam times the whole
  module, so the app's part targets are its own, shared out by points.

## Reference papers

`references/` holds practice papers for Goethe A1, A2 (two) and B1, and ÖSD A1, A2, B1 Österreich, B2,
C1 and C2. For Goethe C1 and C2 the public model papers [G7] [G9] were read online. The folder is git-ignored because the papers are copyrighted. Practice items must be original and only match format and difficulty.

[G1]: https://lansad.unistra.fr/websites/lge/LANSAD/CERTIFICATIONS/Cellule_de_certifications_en_langues/Durchfuehrungsbestimmungen_A1_Start_Deutsch_1.pdf
[G2]: https://goethe.szczecin.pl/wp-content/uploads/2019/01/A2_Modellsatz_Erwachsene.pdf
[G3]: https://www.unifr.ch/centredelangues/fr/assets/public/documents/Goethe/DFB_Sept25_DE_FR.pdf
[G4]: https://www.goethe.de/pro/relaunch/prf/materialien/B2/b2_modellsatz_erwachsene.pdf
[G5]: https://www.goethe.de/pro/relaunch/prf/de/Durchfuehrungsbestimmungen_B2.pdf
[G6]: https://www.goethe.de/pro/relaunch/prf/de/Durchfuehrungsbestimmungen_A2.pdf
[G7]: https://www.goethe.de/pro/relaunch/prf/materialien/C1_modular/c1-modular_modellsatz.pdf
[G8]: https://www.goethe.de/pro/relaunch/prf/de/Durchfuehrungsbestimmungen_C1.pdf
[G9]: https://www.goethe.de/pro/relaunch/prf/materialien/C2/c2_modellsatz.pdf
[G10]: https://www.goethe.de/pro/relaunch/prf/de/Durchfuehrungsbestimmungen_C2_neu.pdf
[O1]: https://osd.at/wp-content/uploads/2026/08/ZA1-GB_Ver.3.0_05_06_26.pdf
[O2]: https://www.osd.at/wp-content/uploads/2023/09/ZA1-Durchfuhrungsbestimmungen_10_2023.pdf
[O3]: https://osd.at/wp-content/uploads/2026/08/ZA2-GB_Ver.3.0_05_06_26.pdf
[O4]: https://osd.at/wp-content/uploads/2023/09/ZA2-Durchfuhrungsbestimmungen_10_2023.pdf
[O5]: https://osd.at/wp-content/uploads/2026/08/ZB1-GB_Ver.2.0_05_06_26.pdf
[O6]: https://www.osd.at/wp-content/uploads/2023/09/ZB1-Durchfuhrungsbestimmungen_10_2023.pdf
[O7]: https://osd.at/wp-content/uploads/2026/08/ZB2-GB_Ver.5.0_05_06_26.pdf
[O8]: https://www.osd.at/wp-content/uploads/2023/09/ZB2-Durchfuhrungsbestimmungen_10_2023.pdf
[O9]: https://osd.at/wp-content/uploads/2025/04/ZA1-AW_SA_Ver.5.0_24_04_25.pdf
[O10]: https://www.osd.at/wp-content/uploads/2025/05/ZA1-AW_MA_Ver.4.0_25_04_24.pdf
[O11]: https://osd.at/wp-content/uploads/2026/08/ZDOe-B1-GB_Ver.2.0_05_06_26.pdf
[O12]: https://www.osd.at/wp-content/uploads/2023/09/ZDO-B1-Durchfuhrungsbestimmungen_10_2023.pdf
[O13]: https://www.osd.at/wp-content/uploads/2025/09/ZDO-B1-AW_s_Ver.4.0_WEB_13_08_25.pdf
[O14]: https://www.osd.at/wp-content/uploads/2025/09/ZDO-B1-AW_m_Ver.4.0_WEB_13_08_25.pdf
[O15]: https://osd.at/wp-content/uploads/2018/10/zb2_eq_fq_auswertungsbogen_schriftlich.pdf
[O16]: https://osd.at/wp-content/uploads/2018/10/zb2_eq_fq_auswertungsbogen_muendlich.pdf
[O17]: https://osd.at/wp-content/uploads/2026/08/ZC1-GB_Ver.2.0_05_06_26.pdf
[O18]: https://www.osd.at/wp-content/uploads/2023/09/ZC1-Durchfuhrungsbestimmungen_10_2023.pdf
[O19]: https://osd.at/wp-content/uploads/2026/10/ZC1-AW_s_Ver.5.0_WEB_11_09_26.pdf
[O20]: https://osd.at/wp-content/uploads/2026/10/ZC1-AW_m_Ver.4.0_WEB_11_09_26.pdf
[O21]: https://osd.at/wp-content/uploads/2026/10/ZC2-GB_Ver.2.0_05_06_26.pdf
[O22]: https://osd.at/wp-content/uploads/2026/10/ZC2-Durchfuehrungsbestimmungen_08_2026.pdf
[O23]: https://www.osd.at/wp-content/uploads/2025/09/ZC2-AW-Schreiben_Ver.4.0_27_05_25.pdf
[O24]: https://www.osd.at/wp-content/uploads/2025/09/ZC2-AW-Sprechen_WEB_Ver.3.0_24_09_25.pdf
