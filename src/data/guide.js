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
        'A dictionary only for ÖSD B2, where one- and two-language dictionaries are allowed and checked. In the other exams here they stay at home.',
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
        'goethe-b1': 'At least 15 minutes of break between the written modules. You can also take the modules on their own.',
        'goethe-b2': 'At least 15 minutes of break between the written modules. You can also take the modules on their own.',
        'oesd-a1': 'A short break after Hören is possible.',
        'oesd-a2': 'A short break after Hören is possible.',
        'oesd-b1': 'At least 15 minutes of break after each written module. You can also take the modules on their own.',
        'oesd-b2': 'At least 15 minutes of break after Hören.'
      }
    }
  };
})(window.GG);
