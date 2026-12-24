/* guide.js - the text of the Grammar & Strategy drawer. Original notes; add a
   line to any list and reload. Grammar entries: [topic, rule, examples]. */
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
      }
    },
    grammar: {
      A1: [
        ['Verb position', 'The conjugated verb is second in a statement and first in a yes/no question.', ['Heute lerne ich Deutsch.', 'Kommst du morgen?']],
        ['Articles in the accusative', 'Only the masculine changes: der → den, ein → einen, kein → keinen.', ['Ich habe einen Bruder.', 'Sie kauft die Tasche und das Buch.']],
        ['du or Sie', 'du for friends, family and children; Sie (capital S) for other adults. Sie takes the plural verb form.', ['Wo wohnst du?', 'Wo wohnen Sie?']],
        ['Modal verbs', 'The modal is second; the other verb goes to the end as an infinitive.', ['Ich möchte am Montag kommen.', 'Kannst du mir helfen?']],
        ['nicht and kein', 'kein replaces ein or no article before a noun; nicht negates the rest.', ['Ich habe kein Auto.', 'Ich komme heute nicht.']]
      ],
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
