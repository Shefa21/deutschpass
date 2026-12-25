/* help.js - English for the German the app uses to give instructions and
   feedback. Exercise content (questions, texts, answers) is left in German.
   The Bangla for the same lines is in help-bn.js: a new line here needs one there. */
(function (GG) {
  'use strict';

  /* Exact German line -> English. */
  var TEXT = {
    /* cards and rounds */
    'Wie heißt das auf Deutsch?': 'How do you say this in German?', '▶ anhören': 'Listen',
    'Nochmal': 'Again', 'Schwer': 'Hard', 'Gut': 'Good', 'Leicht': 'Easy', 'Stapel geschafft': 'Deck finished',
    'In Ruhe üben': 'Practise without a clock', 'Runde geschafft': 'Round finished',
    'Eine Runde hat bis zu 20 Nomen. Nach jeder Antwort siehst du, warum. Weiter geht es erst, wenn du willst.':
      'Up to 20 nouns per round. After every answer you see why. You move on when you are ready.',
    'Tempo-Runde: 60 Sekunden': 'Speed round: 60 seconds',
    'Regel lesen': 'Read the rule', 'Übung zur Regel': 'Practice for one rule', 'Alle Aufgaben': 'All exercises',
    'Für Wörter, die du schon kannst. Jeder Treffer in Serie zählt mehr.': 'For words you already know. A streak scores more.',
    'Neuer Bestwert!': 'New best score!', 'Zeit um': 'Time is up',
    'Prüfen': 'Check', 'Weiter ↵': 'Next', 'Weiter →': 'Next', 'Richtig': 'True / correct', 'Falsch': 'False',
    'Präsens': 'present tense', 'Perfekt': 'past tense (spoken)', 'Präteritum': 'past tense (written)',
    'Durch': 'Finished', 'Alles richtig': 'All correct',
    /* reading and listening */
    '▶ Anhören': 'Listen', '▶ Nochmal hören': 'Listen again', 'Beliebig oft anhören': 'Play as often as you like',
    'Transkript zeigen': 'Show the text', 'Ergebnis ↵': 'Result', 'Nächster Text': 'Next text',
    'Richtig / Falsch': 'True / false', 'Multiple Choice': 'Multiple choice', 'Zuordnung': 'Matching',
    'Anzeigen': 'Adverts', 'Dafür / Dagegen': 'For / against', 'Wer sagt was?': 'Who says what?',
    /* writing and speaking */
    'Pause': 'Pause', '▸ Redemittel': 'Useful phrases', '▾ Redemittel': 'Useful phrases',
    'Neue Aufgabe (N)': 'New task', 'Tipp': 'Hint',
    'Die Zeit ist um. Schreib oder sprich ruhig zu Ende.': 'Time is up. You can still finish your answer.',
    'Das ist die einzige Aufgabe für dieses Niveau. Schreib sie noch einmal mit anderen Worten oder übe mit den Modelltests auf der Startseite.': 'This is the only task for this level. Write it again in other words, or practise with the model tests on the home page.', 'Fertig: Antwort prüfen ✓': 'Done: check my answer', 'Noch einmal prüfen': 'Check again',
    'Starte die Uhr, drück auf 🎤 und sprich laut. Sprich weiter, auch wenn du hängst.':
      'Start the clock, press 🎤 and speak out loud. Keep going even if you get stuck.',
    /* exam screens */
    'Modul beginnen': 'Start the module', 'Zur Übersicht': 'Back to the overview', '🔊 Stimme testen': 'Test the voice',
    'Sofort-Feedback': 'Instant feedback', 'Jetzt beginnen': 'Start now', '← Zurück': 'Back',
    '← Zurück zur Übersicht': 'Back to the overview', 'Modul abgeben': 'Hand in this module',
    'Lesen + Schreiben abgeben': 'Hand in reading and writing', 'Verlassen (die Zeit läuft weiter)': 'Leave (the clock keeps running)',
    'Verlassen (wird pausiert)': 'Leave (the clock pauses)', 'Ergebnis': 'Result', 'Gesamtergebnis': 'Overall result',
    'Nächstes Modul': 'Next module', 'Antworten mit Belegen ansehen': 'See answers with the proof',
    'Diagnose und Lernplan ansehen': 'See your diagnosis and study plan', 'Nur Fehler zeigen': 'Show only mistakes',
    'Keine Fehler.': 'No mistakes.', 'Runde fertig': 'Round finished', 'Keine offenen Fehler': 'No mistakes left',
    'Fehler aus Lesen und Hören landen hier.': 'Reading and listening mistakes are collected here.',
    'Lösungen und Punkte siehst du nach dem letzten Modul.': 'You see answers and points after the last module.',
    'Teil': 'Part', 'Zeit': 'Time', 'Ziel': 'Target', 'Offen': 'Unanswered', 'Tempo': 'Pace', 'Roh': 'Raw points',
    'Zu langsam': 'Too slow', 'Zu hastig': 'Rushed', 'Nicht bearbeitet': 'Not attempted', 'Im Rahmen': 'On pace',
    'Bewertungsbogen drucken': 'Print the marking sheet',
    /* keyboard hints */
    'Enter = prüfen / weiter · H = anhören': 'Enter = check / next · H = listen',
    '🎤 Sprechen': 'Say it', 'Karte ansehen': 'See the full card', 'Weiß ich nicht': "I don't know, show me", 'Ich habe es richtig gesagt': 'I said it correctly',
    '1/2/3 oder ← ↓ → = der/die/das': '1/2/3 or arrow keys = der/die/das',
    'Tippen und Enter · Tab = Tipp': 'Type, then Enter · Tab = hint',
    '1-4 = antworten · Enter = weiter': '1-4 = answer · Enter = next',
    '1-4 = antworten · Enter = weiter · H = vorlesen': '1-4 = answer · Enter = next · H = read aloud',
    'Leertaste = abspielen · 1-4 = antworten · Enter = weiter': 'Space = play · 1-4 = answer · Enter = next',
    'Leertaste = Uhr starten/stoppen · N = neue Aufgabe': 'Space = start/stop clock · N = new task',

    /* model test instructions */
    'Was ist richtig? Wählen Sie a, b oder c. Sie hören jeden Text zweimal.': 'What is correct? Choose a, b or c. You hear each text twice.',
    'Wählen Sie: Richtig oder Falsch. Sie hören jeden Text einmal.': 'Choose true or false. You hear each text once.',
    'Lesen Sie die beiden Texte und die Aufgaben 1 bis 5. Wählen Sie: Richtig oder Falsch.': 'Read both texts and questions 1 to 5. Choose true or false.',
    'Lesen Sie die Texte und die Aufgaben 6 bis 10. Wo finden Sie Informationen? Wählen Sie a oder b.': 'Read the texts and questions 6 to 10. Where do you find the information? Choose a or b.',
    'Lesen Sie die Texte und die Aufgaben 11 bis 15. Wählen Sie: Richtig oder Falsch.': 'Read the texts and questions 11 to 15. Choose true or false.',
    'In dem Formular fehlen fünf Informationen. Helfen Sie Ihrer Freundin und ergänzen Sie das Formular.': 'Five details are missing from the form. Help your friend and fill them in.',
    'Schreiben Sie zu jedem Punkt ein bis zwei Sätze (circa 30 Wörter). Vergessen Sie Anrede und Gruß nicht.': 'Write one or two sentences on each point (about 30 words). Do not forget a greeting and a sign-off.',
    'Teil 1: Sich vorstellen.': 'Part 1: introduce yourself.',
    'Teil 2: Um Informationen bitten und Informationen geben.': 'Part 2: ask for and give information.',
    'Teil 3: Bitten formulieren und darauf reagieren.': 'Part 3: make requests and respond to them.',

    /* Goethe A2 model test */
    'Sie lesen in einer Zeitung diesen Text. Wählen Sie für die Aufgaben 1 bis 5 die richtige Lösung a, b oder c.': 'You read this text in a newspaper. For questions 1 to 5 choose the correct answer a, b or c.',
    'Sie lesen die Informationstafel in einem Bürgerzentrum. Lesen Sie die Aufgaben 6 bis 10 und den Text. In welchen Stock gehen Sie? Wählen Sie die richtige Lösung a, b oder c.': 'You read the information board in a community centre. Read questions 6 to 10 and the text. Which floor do you go to? Choose a, b or c. (EG = ground floor, UG = basement, anderer Stock = another floor)',
    'Sie lesen eine E-Mail. Wählen Sie für die Aufgaben 11 bis 15 die richtige Lösung a, b oder c.': 'You read an email. For questions 11 to 15 choose the correct answer a, b or c.',
    'Fünf Personen suchen im Internet eine Unterkunft. Lesen Sie die Aufgaben 16 bis 20 und die Anzeigen a bis f. Welche Anzeige passt zu welcher Person? Für eine Aufgabe gibt es keine Lösung.': 'Five people are looking online for a place to stay. Read questions 16 to 20 and adverts a to f. Which advert fits which person? One question has no match.',
    'Sie hören fünf kurze Texte. Sie hören jeden Text zweimal. Wählen Sie für die Aufgaben 1 bis 5 die richtige Lösung a, b oder c.': 'You hear five short texts, twice each. For questions 1 to 5 choose the correct answer a, b or c.',
    'Sie hören ein Gespräch. Sie hören den Text einmal. Was macht Jana in dieser Woche nach der Arbeit? Wählen Sie für die Aufgaben 6 bis 10 ein passendes Bild aus a bis i. Wählen Sie jeden Buchstaben nur einmal. Beispiel: Montag, Bild f.': 'You hear a conversation, once. What does Jana do after work this week? For questions 6 to 10 choose a picture from a to i. Use each letter only once. Example: Monday, picture f.',
    'Sie hören fünf kurze Gespräche. Sie hören jeden Text einmal. Wählen Sie für die Aufgaben 11 bis 15 die richtige Lösung a, b oder c.': 'You hear five short conversations, once each. For questions 11 to 15 choose the correct answer a, b or c.',
    'Sie hören ein Interview. Sie hören den Text zweimal. Wählen Sie für die Aufgaben 16 bis 20 Ja oder Nein.': 'You hear an interview, twice. For questions 16 to 20 choose yes or no.',
    'Schreiben Sie eine SMS mit 20 bis 30 Wörtern. Schreiben Sie zu allen drei Punkten.': 'Write a text message of 20 to 30 words. Write something about all three points.',
    'Schreiben Sie eine E-Mail mit 30 bis 40 Wörtern. Schreiben Sie zu allen drei Punkten.': 'Write an email of 30 to 40 words. Write something about all three points.',
    'Teil 1: Fragen zur Person.': 'Part 1: personal questions.',
    'Teil 2: Von sich erzählen.': 'Part 2: talk about yourself.',
    'Teil 3: Gemeinsam etwas planen.': 'Part 3: plan something together.',
    'Sie besuchen gerade Ihre Schwester und bleiben länger als geplant. Schreiben Sie eine SMS an Ihren Mitbewohner Nico.': 'You are visiting your sister and staying longer than planned. Write a text message to your flatmate Nico.',
    'Schreiben Sie, wann Sie nach Hause kommen.': 'Say when you are coming home.',
    'Erklären Sie, warum Sie länger bleiben.': 'Explain why you are staying longer.',
    'Bitten Sie Nico um Hilfe in der Wohnung.': 'Ask Nico for help in the flat.',
    'Ihre Sprachschule macht ein Sommerfest. Die Leiterin, Frau Reuter, sucht noch Helfer. Schreiben Sie Frau Reuter eine E-Mail.': 'Your language school is having a summer party. The head, Ms Reuter, still needs helpers. Write her an email.',
    'Sagen Sie, dass Sie gern helfen und was Sie machen können.': 'Say that you would like to help and what you can do.',
    'Informieren Sie Frau Reuter, wann Sie Zeit haben.': 'Tell Ms Reuter when you are free.',
    'Fragen Sie, wo sich die Helfer treffen.': 'Ask where the helpers are meeting.',
    'Auf jeder Karte steht ein Wort. Fragen Sie Ihren Partner oder Ihre Partnerin etwas zu diesem Wort. Danach werden Sie gefragt und antworten. In der Prüfung hat jede Person vier Karten.': 'Each card has one word. Ask your partner a question about it. Then you are asked and answer. In the exam each person gets four cards.',
    'Stellen Sie zu jeder Karte eine Frage.': 'Ask one question for each card.',
    'Antworten Sie mit ein bis zwei Sätzen.': 'Answer in one or two sentences.',
    'Wählen Sie eine Karte. Darauf stehen eine Frage und vier Stichwörter. Erzählen Sie von sich. Danach stellen die Prüfer noch ein bis zwei Fragen.': 'Choose a card. It has a question and four keywords. Talk about yourself. The examiners then ask one or two more questions.',
    'Sprechen Sie zu allen vier Stichwörtern auf Ihrer Karte.': 'Say something about all four keywords on your card.',
    'Sagen Sie auch, warum.': 'Say why, too.',
    'Was machen Sie für Ihre Gesundheit? (Sport? · Essen? · Schlafen? · Stress?)': 'What do you do for your health? (sport, food, sleep, stress)',
    'Wie lernen Sie Deutsch? (Wo? · Mit wem? · Filme, Musik? · Was ist schwierig?)': 'How do you learn German? (where, with whom, films and music, what is difficult)',
    'Sie möchten am Samstag zusammen eine Ausstellung im Stadtmuseum besuchen. Das Museum hat von 10 bis 18 Uhr geöffnet, und Sie brauchen circa zwei Stunden. Finden Sie einen Termin.': 'You want to visit an exhibition at the city museum together on Saturday. The museum is open from 10 am to 6 pm and you need about two hours. Find a time.',
    'Machen Sie Vorschläge.': 'Make suggestions.',
    'Sagen Sie, warum etwas nicht geht.': 'Say why something does not work.',
    'Einigen Sie sich auf eine Uhrzeit und einen Treffpunkt.': 'Agree on a time and a meeting place.',
    'Ihr Kalender: Samstag, 12. Juni': 'Your calendar: Saturday 12 June',
    'Dein Partner sagt: höre und antworte': 'Your partner speaks: listen and answer',
    'Die KI hört deine Aussprache nicht. Hör dir deine Aufnahmen an und bewerte sie selbst.': 'The AI cannot hear your pronunciation. Listen to your recordings and rate it yourself.',

    /* ÖSD A1 model test */
    'Sie suchen verschiedene Dinge in der Zeitung. Welche Anzeige passt zu welcher Situation? Achtung: Eine Anzeige ist zu viel.': 'You are looking for different things in the newspaper. Which advert fits which situation? One advert is left over.',
    'Sie lesen drei Anzeigen. Zu jeder Anzeige gibt es zwei Fragen. Antworten Sie mit Ja oder Nein.': 'You read three adverts, each with two questions. Answer yes or no.',
    'Sie lesen fünf kurze Texte. Welches Bild passt zu welchem Text? Achtung: Ein Bild ist zu viel.': 'You read five short texts. Which picture fits which text? One picture is left over.',
    'Sie hören fünf kurze Texte. Welches Bild passt zu welchem Text? Sie hören jeden Text einmal. Achtung: Ein Bild ist zu viel.': 'You hear five short texts, once each. Which picture fits which text? One picture is left over.',
    'Sie hören eine Nachricht. Schreiben Sie die wichtigsten Informationen auf. Sie hören den Text zweimal.': 'You hear a message, twice. Write down the most important information.',
    'Fünf Personen antworten auf eine Frage: Wie kommen Sie zur Arbeit? Wählen Sie pro Person eine Antwort. Sie hören die Texte einmal.': 'Five people answer one question: how do you get to work? Choose one answer per person. You hear the texts once.',
    'Helfen Sie Ihrem Freund und füllen Sie das Formular aus.': 'Help your friend and fill in the form.',
    'Antworten Sie auf die E-Mail. Schreiben Sie circa 30 Wörter.': 'Answer the email in about 30 words.',
    'Schreiben Sie am Ende einen Gruß.': 'Finish with a greeting.',
    'Aufgabe 1: Über sich sprechen.': 'Task 1: talk about yourself.', 'Aufgabe 2: Ein Bild beschreiben.': 'Task 2: describe a picture.',
    'Aufgabe 3: Miteinander sprechen.': 'Task 3: talk with a partner.',
    'Ihre Gesprächspartnerin möchte Sie kennenlernen. Wählen Sie vier Themen. Sprechen Sie zu jedem Thema ein paar Sätze.': 'Your partner would like to get to know you. Choose four topics and say a few sentences on each.',
    'zwei bis drei Sätze zu jedem Thema': 'two or three sentences on each topic', 'Antworten Sie auch auf Fragen.': 'Answer questions too.',
    'Sie bekommen drei Bilder. Wählen Sie ein Bild und sprechen Sie darüber.': 'You get three pictures. Choose one and talk about it.',
    'Was sehen Sie?': 'What do you see?', 'Wie viele Personen sehen Sie?': 'How many people do you see?', 'Wo sind diese Personen?': 'Where are they?', 'Was machen diese Personen?': 'What are they doing?',
    'Sie sind jetzt in der Situation von Ihrem Bild. Spielen Sie die Situation mit Ihrer Gesprächspartnerin.': 'You are now in the situation from your picture. Act it out with your partner.',
    'Grüßen Sie.': 'Say hello.', 'Antworten Sie und fragen Sie auch selbst.': 'Answer, and ask questions yourself too.', 'Verabschieden Sie sich.': 'Say goodbye.',
    'Sie sind auf dem Markt und möchten Obst und Gemüse kaufen. Ihre Gesprächspartnerin ist die Verkäuferin.': 'You are at the market and want to buy fruit and vegetables. Your partner is the seller.',
    'Sie sind mit einer Freundin im Park und möchten zusammen essen. Ihre Gesprächspartnerin ist die Freundin.': 'You are in the park with a friend and want to eat together. Your partner is the friend.',
    'Sie sind am Bahnhof und möchten eine Fahrkarte kaufen. Ihre Gesprächspartnerin arbeitet am Schalter.': 'You are at the station and want to buy a ticket. Your partner works at the counter.',
    'Sieh dir alle Aufgaben an und überleg dir, was du sagst. Danach startet die Prüfung von selbst.': 'Look at all the tasks and think about what to say. The exam then starts by itself.',
    'Wähle zuerst ein Bild. Es gilt für Aufgabe 2 und 3.': 'Choose a picture first. It counts for tasks 2 and 3.',
    'Das fragt deine Gesprächspartnerin vielleicht': 'Questions your partner may ask', 'Deine Gesprächspartnerin sagt: höre und antworte': 'Your partner speaks: listen and answer',
    'Bewertung für alle Aufgaben zusammen': 'Marks for all tasks together',
    'Sei streng mit dir. Erst wenn alle Kriterien bewertet sind, zählt das Modul.': 'Be strict with yourself. The module counts only when every criterion is rated.',
    'Thema verfehlt: alles 0': 'off topic: 0 for everything',
    'Beispiele ansehen': 'See examples',
    'Beispiel': 'example',
    'Kein Text: 0 Punkte.': 'No text: 0 points.',
    '2 Punkte: richtig, gleicher Sinn, das Wort ist unverändert. 1 Punkt: noch ein kleiner Fehler. 0 Punkte: Sinn oder Wort fehlt. Bekannte Lösungen sind schon bewertet. Es gibt oft mehrere richtige.': '2 points: correct, same meaning, the word is unchanged. 1 point: one small mistake is left. 0 points: the meaning or the word is missing. Known solutions are already marked. Often there are several right ones.',

    /* What is marked in Schreiben and Sprechen; the page shows the name only. */
    'Kriterium: Inhaltspunkt 1': 'content point 1',
    'Kriterium: Inhaltspunkt 2': 'content point 2',
    'Kriterium: Inhaltspunkt 3': 'content point 3',
    'Kriterium: Kommunikative Gestaltung': 'greeting, closing and the right tone',
    'Kriterium: Aufgabe und sprachliche Realisierung': 'the task and how you say it',
    'Kriterium: Aufgabenerfüllung': 'how well you do what the task asks',
    'Kriterium: Sprache': 'language: words and grammar',
    'Kriterium: Aussprache': 'pronunciation',
    'Kriterium: Aufgabe': 'doing what the task asks',
    'Kriterium: Kommunikative Angemessenheit / Textsorte': 'the right tone and kind of text',
    'Kriterium: Textaufbau / Textkohärenz': 'build of the text and links between sentences',
    'Kriterium: Lexik': 'vocabulary',
    'Kriterium: Formale Richtigkeit': 'grammar and spelling',
    'Kriterium: Erfüllung der Aufgabe': 'how well you do the task',
    'Kriterium: Erfüllung der Aufgabe 1': 'how well you do task 1',
    'Kriterium: Erfüllung der Aufgabe 2': 'how well you do task 2',
    'Kriterium: Erfüllung der Aufgabe 3': 'how well you do task 3',
    'Kriterium: Ausdruck, Wortschatz': 'expression and vocabulary',
    'Kriterium: Verständlichkeit, Aussprache und Intonation, Flüssigkeit': 'clear speech, pronunciation, melody and flow',
    'Kriterium: Erfüllung': 'doing what the task asks',
    'Kriterium: Kohärenz': 'build and links between sentences',
    'Kriterium: Wortschatz': 'vocabulary',
    'Kriterium: Strukturen': 'grammar and sentence structure',
    'Kriterium: Interaktion': 'taking part in the conversation',
    'Kriterium: Wortschatz, Register': 'vocabulary, du or Sie',
    'Kriterium: Fragen und Antworten': 'questions and answers',
    'Kriterium: Textaufbau': 'build of the text',
    'Kriterium: Aussprache und Intonation': 'pronunciation and melody',
    'Kriterium: Aufgabe 1: Kontaktaufnahme': 'task 1: getting in touch',
    'Kriterium: Aufgabe 2: Gespräch über ein Thema': 'task 2: talking about a topic',
    'Kriterium: Aufgabe 3: gemeinsam eine Aufgabe lösen': 'task 3: solving a task together',
    'Kriterium: Verständlichkeit, Aussprache, Flüssigkeit': 'clear speech, pronunciation and flow',
    'Kriterium: Lexik / Ausdruck': 'vocabulary and expression',
    'Kriterium: Aufgabe 1: kennenlernen und beraten': 'task 1: getting to know someone and giving advice',
    'Kriterium: Aufgabe 2: ein Bild beschreiben und interpretieren': 'task 2: describing a picture and saying what it means',
    'Kriterium: Aufgabe 3: Meinungsaustausch': 'task 3: exchanging opinions',
    'Kriterium: Ausdruck, Redemittel': 'expression and useful phrases',
    'Kriterium: Aufgabe 1: sich am Telefon entschuldigen und etwas aushandeln': 'task 1: apologising and negotiating on the phone',
    'Kriterium: Aufgabe 2: diskutieren, argumentieren, überzeugen': 'task 2: discussing, arguing, convincing',
    'Kriterium: Aufgabe 3: Kurzreferat': 'task 3: a short talk',
    'Kriterium: Aufgabe 1: ein Problem am Telefon klären': 'task 1: solving a problem on the phone',
    'Kriterium: Aufgabe 2: Präsentation zu einem Thema': 'task 2: a presentation on a topic',
    'Kriterium: Aufgabe 3: überzeugend argumentieren': 'task 3: arguing convincingly',
    'Sprechen: Vorbereitung': 'Speaking: preparation',
    'Schreiben und Sprechen sind geschätzt (von dir oder der KI). Prüfer können strenger sein.': 'Writing and speaking are estimates (by you or the AI). Examiners can be stricter.',

    /* A1 and A2 speaking and writing tasks */
    'Teil 1 - Sich vorstellen': 'Introduce yourself', 'Teil 2 - Um Informationen bitten': 'Ask for information',
    'Teil 3 - Bitten formulieren': 'Make requests', 'Teil 2 - Kurze Mitteilung': 'Short message',
    'Teil 1 - Fragen zur Person': 'Personal questions', 'Teil 2 - Von sich erzählen': 'Talk about yourself',
    'Teil 3 - Gemeinsam planen': 'Plan together', 'Teil 1 - Nachricht an Freunde': 'Message to friends',
    'Teil 2 - Halbformelle E-Mail': 'Semi-formal email',
    'Stell dich vor. Sag etwas zu jedem Stichwort. Buchstabiere danach deinen Namen und nenne deine Telefonnummer.': 'Introduce yourself. Say something about each keyword, then spell your name and give your phone number.',
    'Name': 'name', 'Alter': 'age', 'Land': 'country', 'Wohnort': 'where you live', 'Sprachen': 'languages', 'Beruf': 'job', 'Hobby': 'hobby',
    "Thema: Einkaufen. Stell eine Frage mit dem Stichwort 'Brot' und beantworte danach die Gegenfrage zu 'Supermarkt'.": "Topic: shopping. Ask a question using 'bread', then answer the question about 'supermarket'.",
    'Frage stellen': 'Ask a question', 'Antwort geben': 'Give an answer', 'W-Frage oder Ja/Nein-Frage': 'A question word, or yes/no',
    'Du siehst eine Bildkarte: ein geschlossenes Fenster. Formuliere eine höfliche Bitte und reagiere auf die Bitte deines Partners.': "Your picture card shows a closed window. Make a polite request and respond to your partner's request.",
    'Höfliche Bitte': 'A polite request', 'Reaktion: ja oder nein': 'Respond yes or no', "Immer 'bitte' benutzen": "Always say 'bitte' (please)",
    'Deine Freundin Maria hat Geburtstag. Du kannst nicht zur Party kommen. Schreib ihr eine kurze Nachricht.': "It is your friend Maria's birthday and you cannot come to the party. Write her a short message.",
    'Entschuldige dich.': 'Apologise.', 'Schreib, warum du nicht kommst.': 'Say why you are not coming.', 'Mach einen anderen Vorschlag.': 'Suggest something else.',
    'Sie haben eine neue Wohnung und machen am Samstag eine Party. Schreiben Sie eine E-Mail an Ihren Freund Paul.': 'You have a new flat and are having a party on Saturday. Email your friend Paul.',
    'Wann und wo ist die Party?': 'When and where is the party?',
    'Was soll Paul mitbringen?': 'What should Paul bring?',
    'Bitten Sie Paul um eine Antwort.': 'Ask Paul to reply.',
    'Sie haben am Donnerstag einen Termin beim Zahnarzt, aber Sie müssen arbeiten. Schreiben Sie eine E-Mail an die Praxis.': 'You have a dentist\'s appointment on Thursday, but you have to work. Email the practice.',
    'Warum schreiben Sie?': 'Why are you writing?',
    'Bitten Sie um einen neuen Termin.': 'Ask for a new appointment.',
    'Wann haben Sie Zeit?': 'When are you free?',
    'Sie suchen eine Wohnung. Im Internet finden Sie eine Anzeige von Frau Albers: zwei Zimmer, Küche, Bad. Schreiben Sie eine E-Mail an Frau Albers.': 'You are looking for a flat. Online you find an advert from Ms Albers: two rooms, kitchen, bathroom. Email Ms Albers.',
    'Wer sind Sie?': 'Who are you?',
    'Fragen Sie: Miete?': 'Ask about the rent.',
    'Wann können Sie die Wohnung sehen?': 'When can you see the flat?',
    'Ihre Freundin Elif ist neu in Ihrer Stadt. Sie schreibt: „Ich möchte gern Sport machen. Welchen Sport machst du? Wann machst du das? Kann ich einmal mitkommen?“ Antworten Sie Elif.': 'Your friend Elif is new in your town. She writes: "I would like to do some sport. What sport do you do? When do you do it? Can I come along some time?" Answer Elif.',
    'Welchen Sport machen Sie?': 'What sport do you do?',
    'Wann machen Sie das?': 'When do you do it?',
    'Kann Elif mitkommen?': 'Can Elif come along?',
    'Ihr Freund Marek kommt morgen um 15 Uhr mit dem Zug. Er schreibt: „Kannst du mich am Bahnhof abholen? Wie komme ich zu deiner Wohnung? Was machen wir am Abend?“ Sie müssen bis 17 Uhr arbeiten. Antworten Sie Marek.': 'Your friend Marek arrives by train at 3 pm tomorrow. He writes: "Can you pick me up at the station? How do I get to your flat? What are we doing in the evening?" You have to work until 5 pm. Answer Marek.',
    'Können Sie Marek abholen?': 'Can you pick Marek up?',
    'Wie kommt Marek zu Ihrer Wohnung?': 'How does Marek get to your flat?',
    'Was machen Sie zusammen am Abend?': 'What will you do together in the evening?',
    'Teil 2 - Auf eine Nachricht antworten': 'Answer a message',
    "Stichwortkarte: 'Sport'. Stell deinem Partner eine Frage dazu und beantworte seine Frage zu 'Urlaub'.": "Keyword card: 'sport'. Ask your partner about it, then answer their question about 'holidays'.",
    'Eine klare Frage stellen': 'Ask a clear question', 'Mit Begründung antworten': 'Answer and give a reason', 'Nachfragen': 'Ask a follow-up',
    'Bildkarte: eine Familie beim Frühstück. Erzähl von deinem Alltag am Morgen.': 'Picture card: a family at breakfast. Talk about your mornings.',
    'Was passiert auf dem Bild?': 'What is happening in the picture?', 'Wie ist das bei dir?': 'How is it for you?', 'Wie war das früher?': 'How was it in the past?',
    'Ihr wollt zusammen für einen Freund ein Geburtstagsgeschenk kaufen. Plant, was ihr kauft, wann ihr einkauft und wie viel Geld ihr ausgebt.': 'You want to buy a friend a birthday present together. Plan what to buy, when, and how much to spend.',
    'Vorschlag machen': 'Make a suggestion', 'Auf Vorschläge reagieren': 'React to suggestions', 'Zu einer Entscheidung kommen': 'Reach a decision',
    'Du bist umgezogen. Schreib deinem Freund Tom eine Nachricht über deine neue Wohnung.': 'You have moved. Write your friend Tom about your new flat.',
    'Beschreib die Wohnung.': 'Describe the flat.', 'Schreib, was dir gefällt.': 'Say what you like.', 'Lade Tom ein.': 'Invite Tom.',
    'Du hast einen Termin beim Zahnarzt, kannst aber nicht kommen. Schreib eine E-Mail an die Praxis.': 'You cannot make your dentist appointment. Email the practice.',
    'Nenne den Grund.': 'Give the reason.', 'Sag den Termin ab.': 'Cancel the appointment.', 'Bitte um einen neuen Termin.': 'Ask for a new one.',

    /* ÖSD A2 model test and later exercises */
    'Lesen, Aufgabe 1: Lesen Sie zuerst die 10 Überschriften und dann die 5 Texte. Welche Überschrift (A bis K) passt zu welchem Text? Pro Text passt nur eine Überschrift.': 'Task 1: read the 10 headings first, then the 5 texts. Which heading (A to K) fits which text? Only one heading fits each text.',
    'Lesen, Aufgabe 2: Lesen Sie den Text und die 5 Aufgaben. Für jede Aufgabe gibt es nur eine richtige Lösung (A, B oder C).': 'Task 2: read the text and the 5 questions. Each has only one correct answer (A, B or C).',
    'Hören, Aufgabe 1: Sie hören zwei kurze Texte aus dem Radio über das Wetter. Welche Aussagen sind richtig? Von den 8 Aussagen sind 4 richtig. Wählen Sie genau 4 Aussagen. Sie hören die Texte einmal.': 'Task 1: you hear two short radio texts about the weather, once. 4 of the 8 statements are true. Choose exactly 4.',
    'Hören, Aufgabe 2: Sie hören eine Nachricht am Telefon. Schreiben Sie die Informationen auf den Notizzettel. Sie hören den Text zweimal.': 'Task 2: you hear a phone message, twice. Write the information on the note.',
    'Hören, Aufgabe 3: Sie hören fünf Personen. Alle beantworten dieselbe Frage. Welche Antworten geben die Personen? Es können auch mehrere Antworten richtig sein. Sie hören die Texte einmal. Frage: Was machen Sie in Ihrem Garten oder auf Ihrem Balkon?': 'Task 3: five people answer the same question. Which answers do they give? More than one can be right. You hear them once. The question: what do you do in your garden or on your balcony?',
    'Schreiben: Antworten Sie auf das E-Mail und beantworten Sie alle vier Fragen. Schreiben Sie circa 50 Wörter. Vergessen Sie nicht die Anrede und den Gruß.': 'Answer the email and all four questions in about 50 words. Do not forget a greeting and a sign-off.',
    'Ihre Freundin Nina schreibt Ihnen dieses E-Mail:': 'Your friend Nina sends you this email:',
    'Mögen Sie Hunde?': 'Do you like dogs?',
    'Haben Sie ein Tier, oder haben Sie früher eines gehabt?': 'Do you have a pet, or did you use to have one?',
    'Wann können Sie kommen?': 'When can you come?',
    'Was möchten Sie zusammen machen?': 'What would you like to do together?',
    'Sprechen, Aufgabe 1: Über sich sprechen.': 'Task 1: talk about yourself.',
    'Ihre Gesprächspartnerin möchte Sie kennenlernen. Wählen Sie fünf von den sechs Themen. Sprechen Sie zu jedem Thema ein paar Sätze und antworten Sie auf ihre Fragen.': 'Your partner would like to get to know you. Choose five of the six topics, say a few sentences on each and answer her questions.',
    'drei bis vier Sätze zu jedem Thema': 'three or four sentences on each topic',
    'Erzählen Sie auch von früher.': 'Talk about the past, too.',
    'Antworten Sie auf die Fragen.': 'Answer the questions.',
    'Sprechen, Aufgabe 2: Gemeinsam etwas planen.': 'Task 2: plan something together.',
    'Sie möchten am Wochenende mit Ihrer Gesprächspartnerin einen Ausflug machen. Planen Sie den Ausflug zusammen. Machen Sie Vorschläge und antworten Sie auf ihre Vorschläge.': 'You want to go on a trip with your partner at the weekend. Plan it together. Make suggestions and react to hers.',
    'Wohin?': 'Where to?',
    'Wann?': 'When?',
    'Wie reisen?': 'How will you travel?',
    'Was mitnehmen?': 'What will you take?',
    'Noch etwas?': 'Anything else?',
    '0 Punkte für die Aufgabenerfüllung heißt: Die ganze Aufgabe bekommt 0 Punkte.': '0 points for Aufgabenerfüllung (doing the task) means 0 points for the whole task.',
    'Wählen Sie zuerst eine Aufgabe.': 'Choose a task first.',
    'Keine passt': 'None fits',
    'Danken Sie Sara für das Wochenende.': 'Thank Sara for the weekend.',
    'Wie sieht die Jacke aus?': 'What does the jacket look like?',
    'Wann können Sie die Jacke holen?': 'When can you collect the jacket?',
    'Sie waren am Wochenende bei Ihrer Freundin Sara. Ihre Jacke ist noch bei ihr. Schreiben Sie Sara eine E-Mail.': 'You spent the weekend at your friend Sara\'s. Your jacket is still there. Write Sara an email.',
    'Sie möchten schwimmen lernen. Im Internet finden Sie die Schwimmschule Delfin. Schreiben Sie eine E-Mail an die Schule.': 'You want to learn to swim. Online you find the swimming school Delfin. Email the school.',
    'Fragen Sie: Preis und Uhrzeit?': 'Ask about the price and the time.',
    'Was brauchen Sie für den Kurs?': 'Ask what you need for the course.',
    'Ihr Sohn Leo ist krank und kann heute nicht in die Schule gehen. Schreiben Sie eine E-Mail an die Lehrerin, Frau Berg.': 'Your son Leo is ill and cannot go to school today. Email his teacher, Ms Berg.',
    'Was hat Leo?': 'What is wrong with Leo?',
    'Wie lange bleibt er zu Hause?': 'How long is he staying at home?',
    'Fragen Sie: Hausaufgaben?': 'Ask about homework.',
    'Sie fahren zwei Wochen weg. Ihre Nachbarin, Frau Vogel, soll Ihnen helfen. Schreiben Sie ihr eine Nachricht.': 'You are going away for two weeks. Your neighbour, Ms Vogel, is to help you. Write her a message.',
    'Wann fahren Sie weg?': 'When are you going away?',
    'Was soll Frau Vogel machen?': 'What should Ms Vogel do?',
    'Wo ist der Schlüssel?': 'Where is the key?',
    'Sie arbeiten seit einer Woche in einem Café. Schreiben Sie eine E-Mail an Ihren Freund Ali.': 'You have been working in a café for a week. Email your friend Ali.',
    'Was machen Sie bei der Arbeit?': 'What do you do at work?',
    'Wie sind die Kollegen?': 'What are your colleagues like?',
    'Laden Sie Ali in das Café ein.': 'Invite Ali to the café.',
    'Ihre Kollegin Nora schreibt: „Am Freitag machen wir für unseren Chef ein Frühstück. Er hat Geburtstag. Kannst du um acht Uhr da sein? Was bringst du mit? Hast du eine Idee für ein Geschenk?“ Antworten Sie Nora.': 'Your colleague Nora writes: "On Friday we are making breakfast for our boss. It is his birthday. Can you be there at eight? What will you bring? Do you have an idea for a present?" Answer Nora.',
    'Können Sie um acht Uhr kommen?': 'Can you come at eight?',
    'Was bringen Sie mit?': 'What will you bring?',
    'Welches Geschenk ist gut?': 'What would be a good present?',
    'Aufgabe 1 - E-Mail mit vier Fragen': 'Email with four questions',
    'Dein Fahrrad ist kaputt. Schreib deinem Freund Emil eine SMS.': 'Your bike is broken. Text your friend Emil.',
    'Schreib, was passiert ist.': 'Say what happened.',
    'Frag, ob er dir sein Fahrrad leihen kann.': 'Ask if he can lend you his bike.',
    'Schreib, wann du es zurückbringst.': 'Say when you will bring it back.',
    'Du besuchst einen Computerkurs. Die Kursleiterin, Frau Reuter, hat die nächste Stunde auf Montag verschoben. Schreib ihr eine E-Mail.': 'You are taking a computer course. The teacher, Ms Reuter, has moved the next lesson to Monday. Email her.',
    'Schreib, dass du am Montag nicht kommen kannst.': 'Say that you cannot come on Monday.',
    'Frag, ob du die Stunde in einem anderen Kurs nachholen kannst.': 'Ask if you can make up the lesson in another course.',
    'Dein Freund Luca schreibt: „Ich habe eine neue Wohnung gleich neben dem Bahnhof! Wie wohnst du? Was gefällt dir an deiner Wohnung? Was gefällt dir nicht? Und kannst du mir am Wochenende mit den Möbeln helfen?“ Antworte Luca und beantworte alle vier Fragen.': 'Your friend Luca writes: "I have a new flat right next to the station! What is your home like? What do you like about it? What do you not like? And can you help me with the furniture at the weekend?" Answer Luca and all four questions.',
    'Wie wohnst du?': 'What is your home like?',
    'Was gefällt dir an deiner Wohnung?': 'What do you like about your flat?',
    'Was gefällt dir nicht?': 'What do you not like?',
    'Kannst du Luca am Wochenende helfen?': 'Can you help Luca at the weekend?',
    'Karte: „Wie sieht dein Morgen aus?“ Erzähl von dir. Die Stichwörter helfen dir.': 'Card: "What is your morning like?" Talk about yourself. The keywords help you.',
    'Aufstehen?': 'getting up',
    'Frühstück?': 'breakfast',
    'Weg zur Arbeit oder Schule?': 'the way to work or school',
    'Am Wochenende?': 'at the weekend',
    'sich freuen auf + Akkusativ: Der Samstag kommt noch.': 'sich freuen auf = looking forward to something: Saturday is still to come.',
    'sich freuen über + Akkusativ: Das Geschenk ist schon da.': 'sich freuen über = being glad about something that is already here.',
    '"weil seine Freundin dort studiert". Er selbst studiert nicht.': '"Because his girlfriend studies there." He is not a student himself.',
    '"ich war immer drinnen", also nie draußen.': '"I was always indoors", so never outside.',
    '"immer nur vier Sorten, aber jeden Tag andere".': '"Only ever four flavours, but different ones every day."',
    '"Bei Regen bleibt Paolo zu Hause."': '"When it rains, Paolo stays at home."',
    'Er arbeitet in einer Skischule in Österreich.': 'He works at a ski school in Austria.',
    'Eine Pfanne gehört zu "Geschirr und Töpfe".': 'A pan belongs to "dishes and pots".',
    'Eine Puppe ist ein Spielzeug.': 'A doll is a toy.',
    'Koffer gibt es im 2. Stock.': 'Suitcases are on the 2nd floor.',
    'Der Friseur ist im 4. Stock.': 'The hairdresser is on the 4th floor.',
    'Karten und Stifte sind "Schreibwaren".': 'Cards and pens are "stationery".',
    '"Vor drei Wochen habe ich meine Ausbildung ... angefangen, und ich bin jeden Abend furchtbar müde."': '"Three weeks ago I started my training, and I am terribly tired every evening."',
    'Montag und Dienstag, das sind zwei Tage.': 'Monday and Tuesday: that is two days.',
    '"Nur das frühe Aufstehen ist schlimm".': '"Only getting up early is awful."',
    '"ob ich zu deiner Hochzeit komme". Bei einer Hochzeit heiratet jemand.': '"Whether I am coming to your wedding." At a wedding someone gets married.',
    '"Kannst du mir ein günstiges Hotel empfehlen?"': '"Can you recommend an inexpensive hotel?"',
    '"Finde kostenlos einen Partner!"': '"Find a partner for free!"',
    'Fahrräder "für Groß und Klein" zum Ausleihen.': 'Bikes "for big and small" to hire.',
    'Anzeige C passt nicht: Dort muss man selbst fahren.': 'Advert C does not fit: you have to drive yourself.',
    'Katzen und Hunde "suchen ein Zuhause".': 'Cats and dogs "are looking for a home".',
    'Der Kochkurs beginnt um 18 Uhr.': 'The cookery course starts at 6 pm.',
    '"steigen Sie bitte am Rathaus in den Bus um".': '"Please change to the bus at the town hall."',
    '"der Vater von Jan bringt mich nach Hause".': '"Jan\'s father is taking me home."',
    'Bis 19 Uhr gilt nur für heute, morgen ist Samstag.': 'Until 7 pm is only for today; tomorrow is Saturday.',
    '"mit meiner Schwester schwimmen", im Hallenbad.': '"Swimming with my sister", at the indoor pool.',
    'Das Museum ist geschlossen: "Also räume ich endlich meinen Keller auf."': 'The museum is closed: "So I am finally tidying my cellar."',
    '"wir backen zusammen Brot".': '"We are baking bread together."',
    'Kino ist nur der Vorschlag. Am Donnerstag hilft sie im Garten.': 'The cinema is only a suggestion. On Thursday she is helping in the garden.',
    '"am Freitag habe ich Zeit fürs Kino".': '"On Friday I have time for the cinema."',
    'Blau gibt es nicht mehr, weiße hat sie schon: "Dann nehme ich die grüne."': 'Blue is sold out and she already has white ones: "Then I will take the green one."',
    'Tee gibt es nicht, Kaffee möchte er nicht.': 'There is no tea, and he does not want coffee.',
    'Der Film beginnt um 20:45 Uhr, sie treffen sich eine halbe Stunde vorher.': 'The film starts at 8:45 pm and they meet half an hour before.',
    '"Nein, gar nicht." Sie war zuerst Friseurin.': '"No, not at all." She was a hairdresser first.',
    '"Probleme mit dem Rücken vom vielen Stehen".': '"Back problems from standing so much."',
    'Erst beim zweiten Mal.': 'Only the second time.',
    '"Die Menschen! Manche Fahrgäste kenne ich seit Jahren."': '"The people! I have known some passengers for years."',
    'Manchmal muss sie am Wochenende arbeiten, und das mag sie nicht.': 'Sometimes she has to work at the weekend, and she does not like that.',

    /* A1 and A2 grammar explanations */
    'Wohin? Bewegung → Akkusativ (die Wand).': 'Where to? Movement takes the accusative.',
    'Wo? Position → Dativ (die Wand → der).': 'Where? Position takes the dative (die → der).',
    "Wohin? → Akkusativ. Meist zu 'ins' verkürzt.": "Where to takes the accusative, usually shortened to 'ins'.",
    "Wo? → Dativ. Meist zu 'im' verkürzt.": "Where takes the dative, usually shortened to 'im'.",
    'stellen = Bewegung → Akkusativ (der Tisch → den).': 'stellen (to put) is movement: accusative (der → den).',
    'stehen = Position → Dativ (der Tisch → dem).': 'stehen (to stand) is position: dative (der → dem).',
    'Wo? → Dativ (das Haus → dem).': 'Where takes the dative (das → dem).', 'Wo? → Dativ.': 'Where takes the dative.',
    "Wohin? → Akkusativ (das Bett bleibt 'das').": "Where to takes the accusative ('das' stays 'das').",
    'Wohin? in + das = ins.': 'Where to: in + das = ins.', 'zu + der = zur (die Apotheke).': 'zu + der = zur.', 'zu + dem = zum (der Arzt).': 'zu + dem = zum.',
    'mit + Dativ, immer.': 'mit (with) always takes the dative.', 'nach + Dativ (die Arbeit → der).': 'nach (after) takes the dative.',
    'seit + Dativ (das Jahr → einem).': 'seit (since) takes the dative.', 'aus + Dativ; Länder mit Artikel behalten ihn.': 'aus (from) takes the dative; countries with an article keep it.',
    'bei + Dativ.': 'bei (at, with) takes the dative.', 'für + Akkusativ (der Bruder → meinen).': 'für (for) takes the accusative.',
    'ohne + Akkusativ (die Jacke → meine).': 'ohne (without) takes the accusative.', 'durch + Akkusativ.': 'durch (through) takes the accusative.',
    'um + Akkusativ.': 'um (around) takes the accusative.', 'helfen + Dativ (die Nachbarin → der).': 'helfen (to help) takes the dative.',
    'danken + Dativ.': 'danken (to thank) takes the dative.', 'gehören + Dativ.': 'gehören (to belong) takes the dative.',
    'Es geht + Dativ. Feste Wendung.': "'Es geht' + dative is a fixed phrase.", 'gratulieren + Dativ.': 'gratulieren (to congratulate) takes the dative.',
    'geben: Person im Dativ, Sache im Akkusativ.': 'geben (to give): the person is dative, the thing accusative.',
    'zeigen: Person im Dativ (der Tourist → dem Touristen).': 'zeigen (to show): the person is dative.', 'helfen + Dativ.': 'helfen takes the dative.',
    'Akkusativobjekt (der Hunger → keinen).': 'It is the direct object, so accusative (kein → keinen).', 'antworten + Dativ.': 'antworten (to answer) takes the dative.',
    'warten auf + Akkusativ.': 'warten auf (wait for) takes the accusative.', 'sich interessieren für + Akkusativ.': 'sich interessieren für (be interested in) takes the accusative.',
    'sich freuen auf = Vorfreude (Zukunft).': 'sich freuen auf = looking forward to something.', 'sich freuen über = etwas, das schon passiert ist.': 'sich freuen über = being glad about something that happened.',
    'denken an + Akkusativ.': 'denken an (think of) takes the accusative.', 'Angst haben vor + Dativ.': 'Angst haben vor (be afraid of) takes the dative.',
    'weil = Nebensatz, Verb ans Ende.': "After 'weil' (because) the verb goes to the end.", 'deshalb steht auf Position 1, das Verb folgt sofort.': "'deshalb' (so) comes first and the verb follows at once.",

    /* A1 and A2 reading and listening explanations */
    '"Ich komme am Samstag nach Berlin."': '"I am coming to Berlin on Saturday."',
    'Der Zug kommt um 15 Uhr an, also um drei Uhr nachmittags.': 'The train arrives at 15:00, which is 3 pm.',
    'Sie bleibt drei Tage.': 'She stays three days.', '"Am Sonntag möchte ich gern ins Museum gehen."': '"On Sunday I would like to go to the museum."',
    'Am Montag muss sie wieder arbeiten.': 'She has to work again on Monday.', 'Nur Anzeige b bietet den Kurs am Wochenende an (samstags).': 'Only advert b offers the course at the weekend (Saturdays).',
    'Sie brauchen nur zwei Nächte. Anzeige b verlangt mindestens sechs Monate.': 'They need only two nights; advert b requires at least six months.',
    '"Sonntag geschlossen."': '"Closed on Sunday."', 'Samstags von 6:00 bis 12:00 Uhr.': 'Saturdays from 6:00 to 12:00.',
    '"Aufzug außer Betrieb" heißt: er funktioniert nicht.': '"Aufzug außer Betrieb" means the lift is out of order.',
    '"Die Milch ist alle. Bitte kauf welche!"': '"The milk is used up. Please buy some!"',
    '"im dritten Stock und hat leider keinen Aufzug". Der Balkon und das Licht sind Vorteile.': '"On the third floor and sadly no lift." The balcony and light are good points.',
    '"etwas teurer als meine alte Wohnung".': '"A bit more expensive than my old flat."', '"wir brauchen noch jemanden mit einem Auto".': '"We still need someone with a car."',
    '"Am Abend gibt es dann Pizza für alle Helfer."': '"In the evening there is pizza for all helpers."', 'Nachhilfe in Mathematik.': 'Maths tutoring.',
    'Gebrauchte Möbel günstig abzugeben.': 'Used furniture going cheap.', 'Fahrradwerkstatt, Reparaturen aller Art.': 'Bike workshop, all kinds of repairs.',
    'Hundebetreuung, auch am Wochenende.': 'Dog sitting, weekends too.', 'Sportverein sucht neue Mitglieder.': 'Sports club looking for new members.',
    'Nur von 8 bis 16 Uhr, nicht den ganzen Tag.': 'Only from 8:00 to 16:00, not all day.', '"Bitte füllen Sie vorher Wasser ab."': '"Please fill up with water beforehand."',
    'Der Grund ist, dass die Kursleiterin krank ist.': 'The reason is that the course teacher is ill.',
    'Der Kurs wird nachgeholt, "eine Rückzahlung ist nicht nötig".': 'The class will be made up, so no refund is needed.',
    '"Donnerstag um vierzehn Uhr" — 14 Uhr, nicht 10.': '"Thursday at fourteen hundred": 14:00, not 10:00.', '"die Ärztin ist krank".': '"The doctor is ill."',
    '"Der Regionalzug nach Hamburg".': '"The regional train to Hamburg."', 'Er hat etwa zehn Minuten Verspätung.': 'It is about ten minutes late.',
    'Achtung: die Durchsage kommt für Gleis drei, aber der Zug fährt heute von Gleis fünf.': 'Careful: platform three is mentioned, but today the train leaves from platform five.',
    '"eine Jacke für meinen Sohn".': '"A jacket for my son."', '"Blau, bitte."': '"Blue, please."', '"fünfundzwanzig Euro".': '"Twenty-five euros."',
    '"ich muss länger arbeiten".': '"I have to work late."', '"Der Film läuft auch am Freitag um acht."': '"The film is also on Friday at eight."',
    '"Kannst du bitte deinem Bruder sagen, dass ich sein Buch noch habe?"': '"Can you tell your brother I still have his book?"',
    '"bleibt heute wegen einer Renovierung geschlossen".': '"Closed today for renovation."', 'Das Café hat wie gewohnt bis 20 Uhr geöffnet.': 'The café is open until 20:00 as usual.',
    '"zum halben Preis" heißt 50 Prozent weniger.': '"Half price" means 50 percent off.',
    'Die Jacken sind in der zweiten Etage; im vierten Stock ist das Restaurant.': 'Jackets are on the second floor; the restaurant is on the fourth.',
    'Beide Gründe werden genannt: kaputtes Rad und Baustelle.': 'Both reasons are given: a broken bike and roadworks.',
    '"halb sieben" ist 6:30 Uhr — ein klassischer Stolperstein.': '"halb sieben" is 6:30, not 7:30: a classic trap.',
    '"ich habe eine Besprechung".': '"I have a meeting."'
  };

  /* The points of a criterion: "5 · erfüllt". */
  var STEPS = { 'ganz erfüllt': ['fully done', 'পুরোপুরি হয়েছে'], 'größtenteils': ['mostly', 'বেশির ভাগ'], 'nur teilweise': ['only in part', 'শুধু আংশিক'],
    'erfüllt': ['done', 'হয়েছে'], teilweise: ['in part', 'আংশিক'], 'nicht erfüllt': ['not done', 'হয়নি'] };
  var WORDS = { Nomen: 'noun', Verb: 'verb', Adjektiv: 'adjective', Adverb: 'adverb', 'Präposition': 'preposition',
    Konjunktion: 'connector', Pronomen: 'pronoun or small word', Zahl: 'number', Ausdruck: 'phrase' };
  var WORDS_BN = { Nomen: 'বিশেষ্য', Verb: 'ক্রিয়া', Adjektiv: 'বিশেষণ', Adverb: 'ক্রিয়াবিশেষণ', 'Präposition': 'অব্যয় (পদান্বয়ী)',
    Konjunktion: 'সংযোজক', Pronomen: 'সর্বনাম বা ছোট শব্দ', Zahl: 'সংখ্যা', Ausdruck: 'বাক্যাংশ' };

  /* Lines with a number or a word inside them: [German, English, Bangla]. */
  var PATTERNS = [
    [/^Level \w\d · (Nomen|Verb|Adjektiv|Adverb|Präposition|Konjunktion|Pronomen|Zahl|Ausdruck)$/, function (m) { return 'word type: ' + WORDS[m[1]]; }, function (m) { return 'শব্দের ধরন: ' + WORDS_BN[m[1]]; }],
    [/^Plural: die (.+)$/, function () { return 'more than one'; }, function () { return 'একের বেশি (বহুবচন)'; }],
    [/^(\d+) Karten wiederholt\.$/, function (m) { return m[1] + ' cards reviewed.'; }, function (m) { return m[1] + 'টি কার্ড আবার দেখা হয়েছে।'; }],
    [/^(\d+) Punkte · längste Serie (\d+)$/, function (m) { return m[1] + ' points · longest streak ' + m[2]; }, function (m) { return m[1] + ' পয়েন্ট · পরপর সবচেয়ে বেশি ঠিক ' + m[2]; }],
    [/^Bestwert: (\d+)$/, function () { return 'best score'; }, function () { return 'সেরা স্কোর'; }],
    [/^(\d+) Nomen im aktuellen Niveau$/, function (m) { return m[1] + ' nouns at this level'; }, function (m) { return 'এই লেভেলে ' + m[1] + 'টি বিশেষ্য'; }],
    [/^Deine Antwort: /, function () { return 'your answer'; }, function () { return 'আপনার উত্তর'; }],
    [/^Richtige Antwort: /, function () { return 'correct answer'; }, function () { return 'সঠিক উত্তর'; }],
    [/^-?\d+(?:,\d+)? · (ganz erfüllt|größtenteils|nur teilweise|erfüllt|teilweise|nicht erfüllt)$/, function (m) { return STEPS[m[1]][0]; }, function (m) { return STEPS[m[1]][1]; }],
    [/^Selbstbewertung: (Schreiben|Sprechen)$/, function (m) { return 'Rate yourself: ' + (m[1] === 'Sprechen' ? 'speaking' : 'writing'); }, function (m) { return 'নিজের মূল্যায়ন: ' + (m[1] === 'Sprechen' ? 'কথা বলা' : 'লেখা'); }],
    [/^Dein Text · (\d+) Wörter$/, function (m) { return 'your text · ' + m[1] + ' words'; }, function (m) { return 'আপনার লেখা · ' + m[1] + ' শব্দ'; }],
    [/^Lösung: /, function () { return 'solution'; }, function () { return 'সমাধান'; }],
    [/^0 Punkte: Das Wort .+ fehlt oder ist verändert\.$/, function () { return '0 points: the given word is missing or changed.'; }, function () { return '0 পয়েন্ট: দেওয়া শব্দটা নেই বা বদলে গেছে।'; }],
    [/^Hilfsverb: .+ · Partizip II: /, function () { return 'helper verb · past participle'; }, function () { return 'সহায়ক ক্রিয়া · Partizip II (অতীত রূপ)'; }],
    [/^Tipp: /, function () { return 'hint'; }, function () { return 'সংকেত'; }],
    [/^Frage (\d+) von (\d+)$/, function (m) { return 'Question ' + m[1] + ' of ' + m[2]; }, function (m) { return 'প্রশ্ন ' + m[1] + ', মোট ' + m[2] + 'টি'; }],
    [/^(\d+) von 2 Durchgängen$/, function (m) { return m[1] + ' of 2 plays'; }, function (m) { return '2 বারের মধ্যে ' + m[1] + ' বার'; }],
    [/^noch (\d+) von (\d+) Mal$/, function (m) { return m[1] + ' of ' + m[2] + ' plays left'; }, function (m) { return m[2] + ' বারের মধ্যে আর ' + m[1] + ' বার বাকি'; }],
    [/^(\d+) von (\d+) beantwortet$/, function (m) { return m[1] + ' of ' + m[2] + ' answered'; }, function (m) { return m[2] + 'টির মধ্যে ' + m[1] + 'টির উত্তর দেওয়া হয়েছে'; }],
    [/^≈ (\d+) Wörter$/, function (m) { return 'about ' + m[1] + ' words'; }, function (m) { return 'প্রায় ' + m[1] + ' শব্দ'; }],
    [/^(\d+) Wörter( \/ Ziel (\d+))?$/, function (m) { return m[1] + ' words' + (m[3] ? ', aim for ' + m[3] : ''); }, function (m) { return m[1] + ' শব্দ' + (m[3] ? ', লক্ষ্য ' + m[3] : ''); }],
    [/^(\d+) \/ (\d+) richtig$/, function (m) { return m[1] + ' of ' + m[2] + ' correct'; }, function (m) { return m[2] + 'টির মধ্যে ' + m[1] + 'টি ঠিক'; }],
    [/^Fehler wiederholen \((\d+)\)$/, function () { return 'Retry your mistakes'; }, function () { return 'ভুলগুলো আবার করুন'; }],
    [/^Restzeit für /, function () { return 'time left'; }, function () { return 'বাকি সময়'; }],
    [/^Gesamt: ([\d,]+) von (\d+) Punkten · (.+)$/, function (m) {
      return 'Total: ' + m[1].replace(',', '.') + ' of ' + m[2] + ' points · ' + (/^nicht/.test(m[3]) ? 'not passed'
        : 'passed' + (/^sehr gut/.test(m[3]) ? ', very good' : /^gut/.test(m[3]) ? ', good' : /^befriedigend/.test(m[3]) ? ', satisfactory' : ''));
    }, function (m) {
      return 'মোট: ' + m[2] + ' পয়েন্টের মধ্যে ' + m[1].replace(',', '.') + ' · ' + (/^nicht/.test(m[3]) ? 'পাস হয়নি'
        : 'পাস' + (/^sehr gut/.test(m[3]) ? ', খুব ভালো' : /^gut/.test(m[3]) ? ', ভালো' : /^befriedigend/.test(m[3]) ? ', সন্তোষজনক' : ''));
    }],
    [/^(Schriftliche Prüfung|Schriftlicher Teil|Mündliche Prüfung|Gesamt|Lesen|Hören|Schreiben|Sprechen): ([\d,]+) von (\d+) Punkten(.*)$/, function (m) {
      var name = { 'Schriftliche Prüfung': 'Written exam', 'Schriftlicher Teil': 'Written part', 'Mündliche Prüfung': 'Oral exam', Gesamt: 'Total', Lesen: 'Reading', 'Hören': 'Listening', Schreiben: 'Writing', Sprechen: 'Speaking' }[m[1]];
      var rest = m[4];
      return name + ': ' + m[2].replace(',', '.') + ' of ' + m[3] + ' points' + (/nicht bestanden \(Mindest/.test(rest) ? ' · not passed: one part is below its minimum'
        : /nicht bestanden/.test(rest) ? ' · not passed' : /bestanden ✓/.test(rest) ? ' · passed ✓'
        : /nicht mehr erreichbar/.test(rest) ? ' so far. The pass mark is out of reach now, even with full points in the open parts.'
        : /reicht schon/.test(rest) ? ' so far. That is enough to pass in total, but the parts below still need your rating' + (/Nötig/.test(rest) ? ' and their minimum points.' : '.')
        : ' so far. Rate the open parts below to see whether you pass.');
    }, function (m) {
      var name = { 'Schriftliche Prüfung': 'লিখিত পরীক্ষা', 'Schriftlicher Teil': 'লিখিত অংশ', 'Mündliche Prüfung': 'মৌখিক পরীক্ষা', Gesamt: 'মোট', Lesen: 'পড়া', 'Hören': 'শোনা', Schreiben: 'লেখা', Sprechen: 'কথা বলা' }[m[1]];
      var rest = m[4];
      return name + ': ' + m[3] + ' পয়েন্টের মধ্যে ' + m[2].replace(',', '.') + (/nicht bestanden \(Mindest/.test(rest) ? ' · পাস হয়নি: একটি অংশ ন্যূনতম নম্বরের নিচে'
        : /nicht bestanden/.test(rest) ? ' · পাস হয়নি' : /bestanden ✓/.test(rest) ? ' · পাস ✓'
        : /nicht mehr erreichbar/.test(rest) ? ' (এখন পর্যন্ত)। বাকি অংশে পুরো পয়েন্ট পেলেও আর পাস করা সম্ভব নয়।'
        : /reicht schon/.test(rest) ? ' (এখন পর্যন্ত)। মোটের হিসাবে পাসের জন্য যথেষ্ট, তবে নিচের অংশগুলোতে এখনো আপনার নম্বর দেওয়া বাকি' + (/Nötig/.test(rest) ? ' এবং সেখানে ন্যূনতম পয়েন্ট লাগবে।' : '।')
        : ' (এখন পর্যন্ত)। পাস করেছেন কি না দেখতে নিচের বাকি অংশগুলোতে নম্বর দিন।');
    }],
    [/^Textlänge: (\d+) W(?:ort|örter)(?:\. Unter (\d+) Wörtern gibt es 0 Punkte\.|, das kostet (\S+) Punkte?\.|, kein Abzug\.)$/, function (m) {
      return 'Length: ' + m[1] + ' words' + (m[2] ? '. Under ' + m[2] + ' words you get 0 points.' : m[3] ? ', which costs points: ' + m[3] : ', nothing taken off');
    }, function (m) {
      return 'দৈর্ঘ্য: ' + m[1] + ' শব্দ' + (m[2] ? '। ' + m[2] + ' শব্দের কম হলে 0 পয়েন্ট।' : m[3] ? ', এ জন্য কাটা পয়েন্ট: ' + m[3] : ', কোনো পয়েন্ট কাটা হয়নি');
    }],
    [/^0 Punkte bei (.+) heißt: insgesamt 0 Punkte\.$/, function () { return '0 points in one of these means 0 points altogether.'; }, function () { return 'এর যেকোনো একটিতে 0 পেলে মোট 0 পয়েন্ট।'; }],
    [/^Note: (.+)$/, function (m) {
      var g = { 'Sehr gut bestanden': 'passed, very good', 'Gut bestanden': 'passed, good', Befriedigend: 'passed, satisfactory', Ausreichend: 'passed', Bestanden: 'passed', 'Nicht bestanden': 'not passed' }[m[1]];
      return g ? 'Grade: ' + g : null;
    }, function (m) {
      var g = { 'Sehr gut bestanden': 'পাস, খুব ভালো', 'Gut bestanden': 'পাস, ভালো', Befriedigend: 'পাস, সন্তোষজনক', Ausreichend: 'পাস', Bestanden: 'পাস', 'Nicht bestanden': 'পাস হয়নি' }[m[1]];
      return g ? 'গ্রেড: ' + g : null;
    }],
    [/^(\d+) von (\d+) gewählt$/, function (m) { return m[1] + ' of ' + m[2] + ' chosen'; }, function (m) { return m[2] + 'টির মধ্যে ' + m[1] + 'টি বাছা হয়েছে'; }],
    [/^Lies zuerst die Aufgabe\. In der Prüfung hast du dafür (\d+) Sekunden\.$/, function (m) { return 'Read the task first. The exam gives you ' + m[1] + ' seconds for this.'; }, function (m) { return 'আগে কাজটি পড়ুন। পরীক্ষায় এর জন্য ' + m[1] + ' সেকেন্ড পাবেন।'; }]
  ];

  /* lang: 'en' (also when left out) or 'bn'. null: there is no help for this text. */
  function translate(text, lang) {
    var t = String(text).replace(/\s+/g, ' ').trim(), bn = lang === 'bn', lines = bn ? GG.help.bn.text : TEXT;
    if (!t) return null;
    if (Object.prototype.hasOwnProperty.call(lines, t)) return lines[t] === t ? null : lines[t];
    for (var i = 0; i < PATTERNS.length; i++) {
      var m = PATTERNS[i][0].exec(t);
      if (m) return PATTERNS[i][bn ? 2 : 1](m);
    }
    return null;
  }

  /* What each module asks, shown before it starts. */
  var MODULES = {
    hoeren: 'Listening. You hear short conversations, announcements and messages in German and tick the right answer. Read the question before you press play: some texts play only once.',
    lesen: 'Reading. You read short emails, notes, adverts and signs, then decide whether a statement is true or which option fits.',
    schreiben: 'Writing. First you fill in a form, then you write a short message that answers three points, with a greeting and a sign-off.',
    /* An exam without a form. */
    texts: 'Writing. You write short texts, such as a message and an email. Each one must answer every point of the task and have a greeting and a sign-off.',
    sprechen: 'Speaking. You introduce yourself and talk with a partner in short everyday situations.'
  };

  /* The last line of that explanation. */
  var START = {
    time: function (minutes) { return 'You have ' + minutes + ' minutes, and the clock keeps running if you leave.'; },
    free: 'There is no time limit.',
    mock: 'While the clock runs, everything is in German, as in the real exam.'
  };

  GG.help = { translate: translate, patterns: PATTERNS, en: { text: TEXT, modules: MODULES, start: START } };
})(window.GG);
