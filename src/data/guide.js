/* guide.js - the text of the Grammar & Strategy drawer. Original notes; add a
   line to any list and reload. The A1 grammar and the useful phrases are in
   guide-a1.js, the grammar from A2 to B2 in guide-a2b2.js. */
(function (GG) {
  'use strict';
  GG.guide = {
    strategy: {
      lesen: ['Lesen', [
        'Read the question first, then search the text for the answer.',
        'The same word in the text and in an option is often a trap. Look for the same meaning in other words.',
        'Watch small words that turn a sentence around: nicht, kein, nur, erst, schon, leider, aber.',
        'Before you choose, point to the sentence that proves your answer.',
        'Leave nothing empty.'
      ]],
      hoeren: ['Hören', [
        'Use the time before the audio to read the question and mark the key word.',
        'You will often hear all the options. Wait for the correction: nein, doch, aber, lieber.',
        'Listen to how often a text plays. If it plays once, answer immediately.',
        'Numbers and times: "halb neun" is 8.30; "Viertel nach" and "Viertel vor" go opposite ways.',
        'Missed one? Guess, and move your attention to the next question.'
      ]],
      schreiben: ['Schreiben', [
        'Answer every point. A missing point costs more than a grammar mistake.',
        'Write one or two clear sentences per point. Simple and correct beats long and wrong.',
        'In a message: greeting, your points, closing. Keep du or Sie the same all the way through.',
        'Keep two minutes to check: verb position, verb endings, capital letters on nouns.'
      ]],
      sprechen: ['Sprechen', [
        'Say something for every point, even a very short sentence.',
        'If you did not understand: "Wie bitte?" or "Können Sie das bitte wiederholen?"',
        'Missing a word? Describe it instead of switching to English.',
        'Answer your partner and then ask back: "Und du?"',
        'Keep talking after a mistake. Correct it once and go on.'
      ]]
    },
    /* Extra notes for one exam, shown under the module's general tips. */
    exam: {
      'goethe-a1': {
        lesen: ['Teil 2: two adverts or websites per question. Check every condition (day, time, price) in both.'],
        hoeren: ['Teil 1 and Teil 3 play twice; Teil 2 plays only once.'],
        schreiben: ['The form is marked on exact information, so copy names and places carefully.', 'The message needs about 30 words and all three points.'],
        sprechen: ['Practise spelling your name and saying your phone number and postcode.']
      },
      'oesd-a1': {
        lesen: [
          'Three tasks of 10 points each. In tasks 1 and 3 one advert or picture is left over, so do not try to use them all.',
          'You need at least 6 of 30 points here and in Hören, or the whole written exam is failed.',
          'Texts come from Austria, Germany and Switzerland. Useful to know: Jänner = Januar, Semmel = Brötchen, Jause = kleines Essen (Austria); Velo = Fahrrad, Billett = Fahrkarte, CHF = Franken (Switzerland).'
        ],
        hoeren: [
          'Tasks 1 and 3 play once, task 2 (the phone message) plays twice.',
          'In task 2 you write a day, a date, a time, a spelled name and a phone number. Practise the alphabet: a spelled name must be completely right.',
          'You may hear Grüß Gott, Servus or Grüezi instead of Guten Tag.'
        ],
        schreiben: [
          'The email needs at least 25 words. 20 to 24 words cost 1 point, 15 to 19 cost 2, and under 15 words you get 0.',
          'Answer all three questions from the email, and finish with a greeting.',
          'You need at least 4 of 15 points for form and email together.'
        ],
        sprechen: [
          'You are alone with the examiners and get 10 minutes to prepare all three tasks.',
          'Task 1: choose four of six topics and say two or three sentences on each.',
          'The picture you choose in task 2 is also the scene for the role play in task 3, so pick one with words you know.',
          'You need 12 of 25 points. A good written exam cannot make up for the oral exam.'
        ]
      },
      'goethe-a2': {
        lesen: ['Four parts of 5 points. In part 4 one person has no matching advert, so mark that one with X.'],
        hoeren: ['Parts 1 and 4 play twice, parts 2 and 3 only once.'],
        schreiben: ['The text message needs 20 to 30 words, the email 30 to 40.', 'Under half the words, or off topic, means 0 points for that text.'],
        sprechen: ['There is no time to prepare. You see your card and start.', 'Written and oral exam count separately: 45 of 75 and 15 of 25.']
      },
      'oesd-a2': {
        lesen: ['In task 1 five of the ten headings are left over.', 'You need at least 5 of 25 points here and 6 of 30 in Hören, or the whole written exam is failed.'],
        hoeren: [
          'Task 1 plays once: tick exactly 4 of 8 statements. Five ticks cost 3 points, and six or more score 0.',
          'Task 2, the phone message, plays twice. Write numbers, times and spelled names completely.',
          'Task 3 plays once. A person can give more than one answer.'
        ],
        schreiben: ['Answer all four questions in about 50 words. Under 40 words you lose points, and under 26 you get 0.'],
        sprechen: ['You get 10 minutes to prepare both tasks.', 'Task 1: choose five of six topics. Task 2: agree on where, when, how and what to take.', 'You need 10 of 20 points here, whatever you scored in the written exam.']
      },
      'goethe-b1': {
        lesen: ['Official times for parts 1 to 5: 10, 20, 10, 15 and 10 minutes.', 'In part 3 one situation has no advert. In part 4 ask only one thing: is this person for it or against it?'],
        hoeren: ['Parts 1 and 4 play twice, parts 2 and 3 only once.', 'In part 4 you match statements to the presenter or one of two guests.'],
        schreiben: ['Three tasks: about 80, 80 and 40 words, in 20, 25 and 15 minutes.', '0 points for the task itself means 0 for the whole text, so cover every point.'],
        sprechen: ['You have 15 minutes to prepare alone, and you may use your notes but not read them out.', 'Your talk needs all five slides: introduction, own experience, home country, pros and cons with your opinion, ending.']
      },
      'oesd-b1-at': {
        lesen: ['90 minutes for three reading tasks and two gap texts. Official times: 20, 35, 15, 10 and 10 minutes.', 'In task 3 an advert can fit more than one situation, and some situations have none.'],
        hoeren: ['Task 1 plays once, tasks 2 and 3 twice. Everything is true or false.'],
        schreiben: ['Read both options and write only one email. All four points, a greeting, an introduction and an ending count.'],
        sprechen: ['You get 10 minutes to prepare all three tasks.', 'You need 45 of 75 points here and 135 of 225 in the written exam.']
      },
      'goethe-b2': {
        lesen: ['Official times for parts 1 to 5: 18, 12, 12, 12 and 6 minutes. The last 5 minutes are for the answer sheet.', 'Part 1: each person can be the answer more than once. In part 2 two sentences are left over, in part 4 one opinion and in part 5 four headings.', 'In part 2 look at the words that point back, such as "so", "die beiden" or "deshalb".'],
        hoeren: ['Parts 1 and 3 play only once, parts 2 and 4 twice.', 'You get 90 seconds to read the questions of parts 2 and 4, and 60 seconds for part 3. Mark the key words.', 'In part 3 you decide who says it: the presenter or one of two guests.'],
        schreiben: ['Two texts: a forum post of about 150 words (60 points) and a message of about 100 words (40 points). Plan 50 and 25 minutes.', 'Write about all four points. In the message you choose the order yourself, so do not simply follow the task.', 'Under half the words, or off topic, means 0 points for that text.'],
        sprechen: ['You get 15 minutes to prepare alone. Notes are allowed, reading them out is not.', 'Choose one of two topics and talk for about 4 minutes: several options, one in detail, pros and cons. The answers to the questions afterwards bring 12 of the 44 points.', 'In the discussion react to what your partner says, and at the end say clearly whether you are for or against.']
      },
      'goethe-c1': {
        lesen: ['Official times for parts 1 to 4: 10, 20, 20 and 15 minutes. 18 of 30 right answers are a pass.', 'Part 1 is about words that fit together. Read the whole sentence, not only the gap.', 'In part 3 two of ten sentences are left over. Look at the words that point back, such as "diese", "dennoch" or "stattdessen".', 'In part 4 two statements fit none of the three experts: mark 0.'],
        hoeren: ['Parts 1 and 3 play only once, parts 2 and 4 twice.', 'In part 2 there are three answers. "Dazu wird nichts gesagt" is right when the topic comes up but this point does not.', 'Part 3 comes in four sections, with 30 seconds to read two questions before each.', 'You get 3 minutes at the end to copy your answers.'],
        schreiben: ['Two texts: a forum post of about 230 words (60 points) and a message of about 120 words (40 points). Plan 50 and 25 minutes.', 'Each point names an action: explain, argue, give an example, suggest. Do exactly that.', 'Under half the words, or off topic, means 0 points for that text.'],
        sprechen: ['You get 20 minutes to prepare alone. Notes are allowed, reading them out is not.', 'Choose one of two topics and talk for about 5 minutes. The answers to the questions afterwards bring 12 of the 52 points.', 'The discussion has to end with an agreement, so leave a minute for it.']
      },
      'goethe-c2': {
        lesen: ['Official times for parts 1 to 4: 25, 20, 25 and 10 minutes. The commentary in part 1 is worth 40 of 100 points.', 'In part 2 two statements fit no section, in part 3 one passage is left over.', 'Part 4: read the statements first and then look for them in the four adverts.'],
        hoeren: ['Parts 1 and 2 play only once, part 3 twice. The interview in part 3 is worth half of all points.', 'In part 2 decide whether only one person thinks so or both. Listen for short reactions such as "stimmt" or "na ja".', 'You get 3 minutes at the end to copy your answers.'],
        schreiben: ['Part 1: say ten passages again with a given word that must not change. Check what else has to change: case, word order, prepositions. 20 minutes, 20 points.', 'Part 2: about 350 words in 60 minutes. Refer to all three quotes and give examples.', '0 points in any one of the five criteria means 0 for the whole text; so do fewer than 175 words.', 'Two of the four topics are about books from the yearly reading list on goethe.de. You can always take one of the free topics instead.'],
        sprechen: ['You get 15 minutes to prepare. The exam is about 15 minutes, alone with two examiners.', 'Part 1: a talk of 5 minutes, then questions. Weigh up different views before you give your own.', 'Part 2: choose a topic and a side, for or against, and open the discussion yourself.']
      },
      'oesd-b2': {
        lesen: ['Task 3 is a badly copied text: write only the missing letters at the end of each line.', 'You need at least 10 of 20 points here and in Hören, and 15 of 30 in Schreiben.'],
        hoeren: ['Task 1 plays twice. Never answer everything the same way: that scores 0.', 'Task 2 plays once. Fill in the table while you listen, row by row.'],
        schreiben: ['Two texts of about 120 words in 90 minutes. In the letter of complaint use every note on the advert.', 'A general one- or two-language dictionary is allowed.'],
        sprechen: ['You get 15 minutes to prepare three tasks of about 5 minutes each.', 'Describe your picture first, then say what you think it means.', '0 points for vocabulary, clarity or accuracy fails the whole oral exam.']
      },
      'oesd-c1': {
        lesen: ['Four tasks in 90 minutes: a long article, headings, missing passages and an advert with 15 gaps. You need at least 10 of 20 points.', 'In task 4 three right gaps make one point, so fill in every gap.', 'In task 3 two passages are left over. Look for words that point back: "solche", "andere", "stattdessen".'],
        hoeren: ['Both recordings play twice. You get 2 minutes to read before task 1 and 90 seconds before task 2.', 'Task 2 is a note sheet: one word or a short phrase. The meaning counts, not the spelling.'],
        schreiben: ['Two texts in 90 minutes. Each needs at least 7 of 15 points; below that the whole module counts 0.', 'In the reply use every note, but in your own words. Apologise where the firm is wrong and stay firm where it is right.', 'Text 2 needs 250 words. Every 20 words less cost a point, and under 170 words it counts 0.', 'Keep facts and your own opinion clearly apart. Only a German-German dictionary is allowed.'],
        sprechen: ['20 minutes to prepare, 20 minutes alone with two examiners: a phone call, a discussion about two pictures and a short talk.', '0 points in any one of the six criteria fails the oral exam, so never skip a task.', 'In the talk say something about each point: the facts, your opinion, your home country, your own habits.']
      },
      'oesd-c2': {
        lesen: ['Every module is marked on its own: at least 24 of 40 points in each.', 'Task 3: ten lines have one wrong word. Every correction beyond ten costs a point, so do not guess everywhere.', 'Task 4: write the missing ends of the lines. Here the spelling counts.'],
        hoeren: ['Tasks 1 and 2 play only once, task 3 twice.', 'In task 1 correct five facts in a programme. Read it well first and look for times, places and prices.', 'In task 3 the meaning counts, not the spelling.'],
        schreiben: ['Text 1 needs at least 10 of 18 points and text 2 at least 13 of 22; otherwise the whole module counts 0.', 'Text 2 starts with a heading and a short summary. It needs 250 words, and under 170 words it counts 0.', 'The notes are in everyday language. Turn them into polished sentences and leave nothing out.'],
        sprechen: ['20 minutes to prepare, 15 to 20 minutes alone with two examiners: a phone call, a talk of 5 to 10 minutes and questions about it.', 'Prepare for the questions too: which objections could come, and what do you answer?', '0 points in any criterion fails the module.']
      }
    },
    /* The exam-day tab. Sources: the Goethe and ÖSD rules for running the exams
       (exam-specs.md) and the Goethe pages for candidates. The order and the times of
       the modules come from src/data/specs.json. */
    examDay: {
      bring: ['What to bring', 'Pack it the evening before', [
        'Your passport or national ID card: the original, not a copy, and not expired. Without it you cannot take part.',
        'Your invitation or confirmation from the exam centre, printed if you can.',
        'Two or three dark ballpoint pens. No pencils and no erasable pens for your answers. Some centres hand out pens.',
        'A clear bottle of water, and glasses or medicine if you need them.',
        'A dictionary only for ÖSD from B2 on, and it will be checked: one or two languages for B2, German-German only for C1 and C2. In the other exams here it stays at home.',
        'Phones and watches of every kind must be off and are handed in. Notes and course books stay in your bag.'
      ]],
      arrive: ['Before you go in', 'Arrive early, start calm', [
        'The time and the room on your invitation count. Many centres want you there about 30 minutes before the start.',
        'Look up the way the day before and plan for one late bus or train. If you are late, you may not be let in.',
        'First your ID is checked and your bag, jacket and phone go away. Go to the toilet before that.',
        'Fill in your name exactly as it is on your ID.',
        'Not sure what to do? Ask before the clock starts: "Entschuldigung, ich habe eine Frage."'
      ]],
      breaks: ['Breaks and changing over', 'Finished is finished', [
        'When a module ends, put your pen down and let it go. You cannot go back, and thinking about it costs you the next one.',
        'In a break: drink, eat something small, move. Do not compare answers.',
        'Before Hören, sit where you can hear well, and say at once if the volume is wrong.',
        'The oral exam can be hours later or on another day. Check the time and stay close to the room.',
        'While you wait, say a few sentences in German quietly to yourself, so that your voice is warm.'
      ]],
      time: ['Managing your time', 'Every point counts the same', [
        'Look at the whole module for half a minute first: how many parts, how many questions.',
        'Give each part its share of the time and move on when it is over. Mark open questions and come back.',
        'Copy your answers to the answer sheet in time: only the sheet counts, and there is no extra time for it. Keep about 5 minutes for this in Lesen.',
        'Never leave a question empty. A guess can be right.',
        'In Schreiben, keep the last 3 minutes to check: every point answered, verb position, capital letters.'
      ]],
      /* What the rules say about breaks, by exam. */
      pause: {
        'goethe-a1': 'There is no break between the written parts.',
        'goethe-a2': 'There is no break between the written parts: Lesen, Hören and Schreiben take 90 minutes in one go.',
        'goethe-b1': 'At least 15 minutes of break between the written modules. You can also take the modules on their own.',
        'goethe-b2': 'At least 15 minutes of break between the written modules. You can also take the modules on their own.',
        'goethe-c1': 'At least 15 minutes of break between the written modules. You can also take the modules on their own.',
        'goethe-c2': 'At least 15 minutes of break between the written modules. You can also take the modules on their own.',
        'oesd-a1': 'A short break after Hören is possible.',
        'oesd-a2': 'A short break after Hören is possible.',
        'oesd-b1': 'At least 15 minutes of break after each written module. You can also take the modules on their own.',
        'oesd-b1-at': 'A break of about 15 minutes after Hören is recommended.',
        'oesd-b2': 'At least 15 minutes of break after Hören.',
        'oesd-c1': 'At least 15 minutes of break after Hören.',
        'oesd-c2': 'At least 15 minutes of break after each written module. You can also take the modules on their own.'
      }
    }
  };
  /* Goethe B1 and ÖSD B1 are the same paper. */
  GG.guide.exam['oesd-b1'] = GG.guide.exam['goethe-b1'];
})(window.GG);
