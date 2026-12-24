/* guide.js - the text of the Grammar & Strategy drawer. Original notes; add a
   line to any list and reload. Grammar entries: [topic, rule, examples].
   The A1 grammar and the useful phrases are in guide-a1.js. */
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
    grammar: {
      A2: [
        ['Perfekt', 'haben or sein + participle at the end. sein for movement or change of state (and sein, bleiben).', ['Ich habe lange gearbeitet.', 'Wir sind nach Wien gefahren.']],
        ['Dative', 'Always after mit, nach, bei, seit, von, zu, aus. dem (m/n), der (f), den + -n (plural).', ['Ich fahre mit dem Bus.', 'Sie wohnt bei ihren Eltern.']],
        ['weil, dass, wenn', 'These send the conjugated verb to the end of their clause.', ['Ich komme nicht, weil ich krank bin.', 'Ich hoffe, dass du Zeit hast.']],
        ['Two-way prepositions', 'in, an, auf …: accusative for direction (wohin?), dative for place (wo?).', ['Ich gehe in die Küche.', 'Ich bin in der Küche.']]
      ],
      B1: [
        ['Konjunktiv II', 'For polite requests, wishes and suggestions: würde + infinitive, könnte, hätte, wäre.', ['Könnten Sie mir bitte helfen?', 'Ich hätte gern mehr Zeit.']],
        ['Connectors', 'trotzdem and deshalb take position one, so the verb follows directly; obwohl sends the verb to the end.', ['Es regnet, trotzdem gehe ich spazieren.', 'Obwohl es regnet, gehe ich spazieren.']],
        ['Relative clauses', 'The pronoun takes gender and number from the noun, case from its job in the clause.', ['Der Mann, den ich meine, ist Arzt.', 'Die Frau, der das Auto gehört, ist nicht da.']],
        ['um … zu and damit', 'um … zu when the subject stays the same; damit when it changes.', ['Ich lerne, um die Prüfung zu bestehen.', 'Ich erkläre es, damit du es verstehst.']]
      ],
      B2: [
        ['Passive', 'werden + participle. In the Perfekt the participle of werden is "worden".', ['Das Haus wird renoviert.', 'Die Stelle ist schon besetzt worden.']],
        ['Passive alternatives', 'man, sich lassen + infinitive, sein + zu + infinitive.', ['Das lässt sich leicht erklären.', 'Die Frist ist einzuhalten.']],
        ['Two-part connectors', 'Use them to structure an argument.', ['Einerseits spart es Zeit, andererseits kostet es viel.', 'Je früher man anfängt, desto besser.']],
        ['Verbs with fixed prepositions', 'Learn verb, preposition and case together.', ['sich interessieren für + Akk.', 'teilnehmen an + Dat.']]
      ]
    }
  };
})(window.GG);
