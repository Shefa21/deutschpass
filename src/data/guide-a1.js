/* guide-a1.js - the A1 grammar and the useful phrases (Redemittel) in the drawer.
   Topics follow what A1 courses teach; every rule and example is written for this app.

   grammar: groups of topics  [title, rule, [[German, English], ...], table or nothing]
            table = rows of cells, the first row is the heading
   phrases: groups by situation; exam tasks point to them by id ("situations").   */
(function (GG) {
  'use strict';

  GG.guide.a1grammar = [
    { icon: '↔', title: 'Word order', topics: [
      ['Statements: verb second', 'The conjugated verb is always the second part of the sentence. The first part can be more than one word.',
        [['Meine Schwester wohnt in Linz.', 'My sister lives in Linz.'], ['Am Abend koche ich Suppe.', 'In the evening I make soup.']]],
      ['Something else first', 'You can start with the time or the place. The verb stays second, so the subject moves behind it.',
        [['Morgen besuche ich meinen Onkel.', 'Tomorrow I am visiting my uncle.'], ['In Bern regnet es heute.', 'It is raining in Bern today.']]],
      ['Questions with a question word', 'Question word first, verb second: wer (who), was (what), wo (where), woher (where from), wohin (where to), wann (when), wie (how), warum (why), wie viel (how much), wie lange (how long).',
        [['Wohin fährt dieser Bus?', 'Where does this bus go?'], ['Wie lange dauert der Film?', 'How long is the film?']]],
      ['Yes/no questions', 'The verb comes first. Answer a negative question with doch if the real answer is yes.',
        [['Hast du Geschwister?', 'Do you have brothers or sisters?'], ['Kommst du nicht mit? – Doch!', "Aren't you coming? – Yes, I am!"]]],
      ['Two verbs: the second goes to the end', 'With modal verbs, separable verbs and the Perfekt, one part is second and the other part is last. Everything else stands between them.',
        [['Ich muss heute lange arbeiten.', 'I have to work late today.'], ['Wir kaufen am Samstag ein.', 'We go shopping on Saturday.'], ['Er hat gestern Pizza gegessen.', 'He ate pizza yesterday.']]],
      ['Time before place', 'If a sentence has both, say when first and then where.',
        [['Ich bin um neun im Büro.', 'I am in the office at nine.'], ['Sie fliegt im Mai nach Spanien.', 'She is flying to Spain in May.']]],
      ['und, oder, aber, denn', 'These four join two sentences and change nothing: the verb is still second after them.',
        [['Ich lerne viel, denn die Prüfung ist bald.', 'I study a lot, because the exam is soon.'], ['Das Hotel ist schön, aber es ist teuer.', 'The hotel is nice, but it is expensive.']]]
    ] },

    { icon: '⚙', title: 'Verbs in the present', topics: [
      ['Regular endings', 'Take away -en and add the ending. Stems in -t or -d put in an extra e: du arbeitest, er findet.',
        [['Ich lerne, du lernst, wir lernen.', 'I learn, you learn, we learn.'], ['Mein Vater arbeitet in Zürich.', 'My father works in Zurich.']],
        [['', 'lernen', 'arbeiten'], ['ich', 'lerne', 'arbeite'], ['du', 'lernst', 'arbeitest'], ['er/sie/es', 'lernt', 'arbeitet'], ['wir', 'lernen', 'arbeiten'], ['ihr', 'lernt', 'arbeitet'], ['sie/Sie', 'lernen', 'arbeiten']]],
      ['sein and haben', 'The two most important verbs are irregular. Learn them by heart.',
        [['Seid ihr müde?', 'Are you (all) tired?'], ['Sie hat zwei Hunde.', 'She has two dogs.']],
        [['', 'sein', 'haben'], ['ich', 'bin', 'habe'], ['du', 'bist', 'hast'], ['er/sie/es', 'ist', 'hat'], ['wir', 'sind', 'haben'], ['ihr', 'seid', 'habt'], ['sie/Sie', 'sind', 'haben']]],
      ['Verbs that change their vowel', 'Some verbs change only for du and er/sie/es: e → i or ie, a → ä.',
        [['Isst du gern Fisch?', 'Do you like fish?'], ['Er schläft bis zehn Uhr.', 'He sleeps until ten.']],
        [['', 'ich', 'du', 'er/sie/es'], ['essen', 'esse', 'isst', 'isst'], ['nehmen', 'nehme', 'nimmst', 'nimmt'], ['lesen', 'lese', 'liest', 'liest'], ['fahren', 'fahre', 'fährst', 'fährt'], ['schlafen', 'schlafe', 'schläfst', 'schläft']]],
      ['Separable verbs', 'an-, auf-, aus-, ein-, mit-, vor-, zu- and similar parts split off and go to the end. In the infinitive they stay together.',
        [['Der Kurs fängt um acht an.', 'The course starts at eight.'], ['Rufst du mich später an?', 'Will you call me later?'], ['Ich möchte jetzt aufstehen.', 'I would like to get up now.']]],
      ['Commands and requests', 'Sie: verb + Sie. du: the stem without -st (nimm!, komm!). ihr: the normal ihr form. bitte makes it friendly.',
        [['Warten Sie bitte hier.', 'Please wait here.'], ['Mach bitte das Licht aus!', 'Please switch off the light!'], ['Kommt schnell!', 'Come quickly! (to several people)']]],
      ['man', 'man means people in general, or "you". It takes the er form.',
        [['Hier kann man gut essen.', 'You can eat well here.'], ['Wie schreibt man das?', 'How do you write that?']]],
      ['Signs and instructions', 'On signs and in recipes the verb is often a plain infinitive at the end.',
        [['Bitte leise sprechen!', 'Please speak quietly!'], ['Türen nicht öffnen.', 'Do not open the doors.']]]
    ] },

    { icon: '🔑', title: 'Modal verbs', topics: [
      ['How they work', 'The modal verb is second, the other verb goes to the end as an infinitive. ich and er/sie/es have the same form, without -t.',
        [['Kannst du gut schwimmen?', 'Can you swim well?'], ['Er will Arzt werden.', 'He wants to become a doctor.']],
        [['wir, sie/Sie', 'ich, er/sie/es', 'du', 'ihr'], ['können', 'kann', 'kannst', 'könnt'], ['müssen', 'muss', 'musst', 'müsst'], ['wollen', 'will', 'willst', 'wollt'], ['dürfen', 'darf', 'darfst', 'dürft'], ['sollen', 'soll', 'sollst', 'sollt'], ['möchten', 'möchte', 'möchtest', 'möchtet']]],
      ['What they mean', 'können: be able to. müssen: have to. wollen: want to. möchten: would like to (polite). dürfen: be allowed to. sollen: someone else says so.',
        [['Ich möchte bitte einen Tee.', 'I would like a tea, please.'], ['Der Arzt sagt, ich soll viel trinken.', 'The doctor says I should drink a lot.']]],
      ['nicht dürfen or nicht müssen', 'nicht dürfen means it is forbidden. nicht müssen only means it is not necessary.',
        [['Hier dürfen Sie nicht parken.', 'You must not park here.'], ['Du musst nicht kochen, wir bestellen etwas.', "You don't have to cook, we'll order something."]]]
    ] },

    { icon: '⏪', title: 'Talking about the past', topics: [
      ['war and hatte', 'For sein and haben, use the short past forms, also when speaking.',
        [['Gestern war ich krank.', 'I was ill yesterday.'], ['Wir hatten keine Zeit.', 'We had no time.']],
        [['', 'sein', 'haben'], ['ich', 'war', 'hatte'], ['du', 'warst', 'hattest'], ['er/sie/es', 'war', 'hatte'], ['wir', 'waren', 'hatten'], ['ihr', 'wart', 'hattet'], ['sie/Sie', 'waren', 'hatten']]],
      ['Perfekt with haben', 'Most verbs: a form of haben in second place, the participle at the end.',
        [['Ich habe das Fenster geöffnet.', 'I opened the window.'], ['Hast du den Schlüssel gefunden?', 'Did you find the key?']]],
      ['Perfekt with sein', 'Verbs of moving from one place to another (gehen, fahren, kommen, fliegen) and aufstehen, einschlafen, bleiben, passieren take sein.',
        [['Wir sind zu Fuß gegangen.', 'We went on foot.'], ['Sie ist zu Hause geblieben.', 'She stayed at home.']]],
      ['Building the participle', 'Regular: ge- + stem + -t. Irregular: ge- + stem + -en, often with a new vowel. Separable: ge goes in the middle. be-, ver-, er-, ent- and verbs in -ieren have no ge.',
        [['Ich habe meine Tante angerufen.', 'I called my aunt.'], ['Er hat das Auto repariert.', 'He repaired the car.']],
        [['Type', 'Infinitive', 'Participle'], ['regular', 'machen', 'gemacht'], ['irregular', 'trinken', 'getrunken'], ['separable', 'einkaufen', 'eingekauft'], ['no ge', 'bezahlen', 'bezahlt'], ['-ieren', 'telefonieren', 'telefoniert']]]
    ] },

    { icon: '🏷', title: 'Nouns and articles', topics: [
      ['der, die, das', 'Every noun has a gender and a capital letter. Learn the article together with the word.',
        [['der Löffel, die Gabel, das Messer', 'the spoon, the fork, the knife']]],
      ['ein or der', 'ein/eine for something new. der/die/das for something both people know. No article with jobs, most countries and amounts of food.',
        [['Da ist eine Bäckerei. Die Bäckerei ist neu.', 'There is a bakery. The bakery is new.'], ['Sie ist Lehrerin und trinkt gern Kaffee.', 'She is a teacher and likes coffee.']]],
      ['Plural', 'The article is always die. The ending varies: -e, -er, -n/-en, -s or none, sometimes with an umlaut. Learn it with the noun.',
        [['ein Apfel, zwei Äpfel', 'one apple, two apples'], ['eine Tasche, drei Taschen', 'one bag, three bags']]],
      ['Jobs: -in for women', 'Most job names add -in for a woman, plural -innen.',
        [['der Verkäufer, die Verkäuferin', 'the sales assistant (man, woman)'], ['Meine Kolleginnen sind nett.', 'My (female) colleagues are nice.']]],
      ['dieser and welcher', 'Both take the endings of der, die, das: welcher? dieser! welche? diese! welches? dieses!',
        [['Welche Jacke nimmst du? – Diese.', 'Which jacket are you taking? – This one.'], ['Dieses Hemd passt mir gut.', 'This shirt fits me well.']]],
      ['Names with -s', 'To say whose something is, add -s to the name, without an apostrophe.',
        [['Das ist Leas Fahrrad.', "That is Lea's bicycle."]]]
    ] },

    { icon: '🧩', title: 'Cases', topics: [
      ['Three cases', 'Nominative: who does it. Accusative: who or what gets it. Dative: to or for whom, and after certain verbs and prepositions.',
        [['Der Kellner bringt dem Gast den Salat.', 'The waiter brings the guest the salad.']],
        [['', 'der', 'die', 'das', 'plural'], ['Nominative', 'der · ein', 'die · eine', 'das · ein', 'die'], ['Accusative', 'den · einen', 'die · eine', 'das · ein', 'die'], ['Dative', 'dem · einem', 'der · einer', 'dem · einem', 'den (+n)']]],
      ['Accusative: only der changes', 'der → den, ein → einen, kein → keinen, mein → meinen. Feminine, neuter and plural stay the same. es gibt also takes the accusative.',
        [['Ich brauche einen Stift.', 'I need a pen.'], ['Hier gibt es einen Supermarkt.', 'There is a supermarket here.']]],
      ['Verbs with the dative', 'helfen, danken, gefallen, gehören, schmecken, passen and wehtun take the dative.',
        [['Die Schuhe gefallen mir sehr.', 'I like the shoes a lot.'], ['Kannst du deinem Bruder helfen?', 'Can you help your brother?']]]
    ] },

    { icon: '👥', title: 'Pronouns and possessives', topics: [
      ['du, ihr or Sie', 'du for one friend, relative or child, ihr for several. Sie, with a capital S, for adults you do not know well.',
        [['Wie heißt ihr?', 'What are your names? (children, friends)'], ['Sprechen Sie Englisch?', 'Do you speak English? (formal)']]],
      ['Personal pronouns', 'The form depends on the case. für and ohne need the accusative, mit and bei the dative.',
        [['Ich verstehe dich nicht.', "I don't understand you."], ['Kommst du mit uns?', 'Are you coming with us?']],
        [['Nominative', 'Accusative', 'Dative'], ['ich', 'mich', 'mir'], ['du', 'dich', 'dir'], ['er', 'ihn', 'ihm'], ['sie', 'sie', 'ihr'], ['es', 'es', 'ihm'], ['wir', 'uns', 'uns'], ['ihr', 'euch', 'euch'], ['sie/Sie', 'sie/Sie', 'ihnen/Ihnen']]],
      ['er, sie, es for things', 'Things take the pronoun of their article: der → er, die → sie, das → es.',
        [['Wo ist der Rucksack? – Er steht im Flur.', 'Where is the backpack? – It is in the hall.']]],
      ['mein, dein, sein, ihr …', 'They take the endings of ein. sein belongs to a man, ihr to a woman or several people, Ihr is formal.',
        [['Mein Sohn sucht seinen Ball.', 'My son is looking for his ball.'], ['Ich spreche mit meiner Chefin.', 'I am talking to my boss.']],
        [['Person', 'Possessive'], ['ich', 'mein'], ['du', 'dein'], ['er, es', 'sein'], ['sie (she)', 'ihr'], ['wir', 'unser'], ['ihr', 'euer (eure)'], ['sie (they), Sie', 'ihr, Ihr']]],
      ['wer, wen, wem', 'who: wer (nominative), wen (accusative), wem (dative).',
        [['Wen besuchst du am Sonntag?', 'Who are you visiting on Sunday?'], ['Wem gehört der Schirm?', 'Whose umbrella is this?']]],
      ['etwas, nichts, alles, noch etwas', 'They never change. noch etwas means something more.',
        [['Möchten Sie noch etwas trinken?', 'Would you like something else to drink?'], ['Danke, ich habe alles.', 'Thanks, I have everything.']]]
    ] },

    { icon: '📍', title: 'Prepositions', topics: [
      ['Time', 'um + clock time, am + day, date or part of the day, im + month or season, von … bis, ab (starting from), vor (before) and nach (after). At night is in der Nacht.',
        [['Der Laden ist von neun bis sechs offen.', 'The shop is open from nine to six.'], ['Im Juli habe ich Urlaub.', 'I am on holiday in July.']]],
      ['Always dative', 'aus, bei, mit, nach, seit, von, zu. Short forms: bei dem = beim, von dem = vom, zu dem = zum, zu der = zur.',
        [['Ich fahre mit der Straßenbahn zur Arbeit.', 'I take the tram to work.'], ['Seit einem Jahr lerne ich Deutsch.', 'I have been learning German for a year.']]],
      ['Always accusative', 'für, ohne, durch, gegen, um.',
        [['Das Geschenk ist für meinen Freund.', 'The present is for my friend.'], ['Er geht nie ohne sein Handy weg.', 'He never leaves without his phone.']]],
      ['wo? or wohin?', 'in, an, auf, unter, über, vor, hinter, neben, zwischen: dative for a place (wo?), accusative for a direction (wohin?). in dem = im, in das = ins, an dem = am.',
        [['Die Kinder sind im Garten.', 'The children are in the garden.'], ['Die Kinder gehen in den Garten.', 'The children are going into the garden.']]],
      ['stellen or stehen, legen or liegen', 'stellen, legen and hängen (put, hang something) go with wohin? and the accusative. stehen, liegen and hängen (be somewhere) go with wo? and the dative.',
        [['Ich lege die Zeitung auf den Tisch.', 'I put the newspaper on the table.'], ['Die Zeitung liegt auf dem Tisch.', 'The newspaper is on the table.']]],
      ['Going somewhere', 'nach + city or country without an article, nach Hause. in + country with an article or a building. zu + person, shop or event.',
        [['Wir fahren in die Türkei.', 'We are going to Turkey.'], ['Ich gehe zum Zahnarzt.', 'I am going to the dentist.'], ['Gehst du schon nach Hause?', 'Are you going home already?']]]
    ] },

    { icon: '🚫', title: 'Saying no', topics: [
      ['kein', 'kein replaces ein, or a noun without an article. It takes the endings of ein.',
        [['Wir haben keine Milch mehr.', 'We have no milk left.'], ['Das ist kein Problem.', 'That is no problem.']]],
      ['nicht', 'nicht negates everything else. It stands before the part it negates, or at the end if it negates the whole sentence.',
        [['Das Wasser ist nicht kalt.', 'The water is not cold.'], ['Ich kenne die Frau nicht.', "I don't know the woman."]]],
      ['nicht …, sondern …', 'Corrects something: not this, but that.',
        [['Der Termin ist nicht heute, sondern morgen.', 'The appointment is not today but tomorrow.']]],
      ['noch nicht, nicht mehr, nie', 'noch nicht: not yet. nicht mehr: no longer. nie: never.',
        [['Das Essen ist noch nicht fertig.', 'The food is not ready yet.'], ['Er raucht nicht mehr.', 'He no longer smokes.']]]
    ] },

    { icon: '⚖', title: 'Describing and comparing', topics: [
      ['Adjectives after the noun', 'After sein, an adjective has no ending.',
        [['Die Zimmer sind hell und ruhig.', 'The rooms are bright and quiet.']]],
      ['sehr, zu, nicht so', 'sehr makes it stronger. zu means too much and is usually a problem.',
        [['Der Mantel ist sehr schön, aber zu teuer.', 'The coat is very nice, but too expensive.']]],
      ['gern, lieber, am liebsten', 'verb + gern: like doing. lieber: prefer. am liebsten: like most of all. The other irregular pair is viel, mehr.',
        [['Ich trinke lieber Tee als Kaffee.', 'I prefer tea to coffee.'], ['Am liebsten koche ich für Freunde.', 'What I like most is cooking for friends.']]],
      ['als and so … wie', 'Different: -er + als. The same: so + adjective + wie.',
        [['Der Zug ist schneller als der Bus.', 'The train is faster than the bus.'], ['Mein Zimmer ist so groß wie dein Zimmer.', 'My room is as big as yours.']]],
      ['How often', 'immer (always), meistens (mostly), oft (often), manchmal (sometimes), selten (rarely), nie (never). Also: einmal pro Woche, jeden Tag, jedes Jahr.',
        [['Ich mache dreimal pro Woche Sport.', 'I do sport three times a week.'], ['Jeden Morgen liest sie die Zeitung.', 'She reads the paper every morning.']]],
      ['First, then, last', 'zuerst, dann, danach, zuletzt put things in order. The verb follows directly.',
        [['Zuerst duschen wir, dann frühstücken wir.', 'First we shower, then we have breakfast.']]]
    ] },

    { icon: '🕒', title: 'Numbers, time and dates', topics: [
      ['Numbers', 'From 21 to 99 the ones come first: einundzwanzig, siebenundvierzig. Write numbers as one word.',
        [['Das kostet achtunddreißig Euro.', 'That costs 38 euros.']]],
      ['Clock time', 'Official: hours, Uhr, minutes, on a 24-hour clock. In conversation: nach, vor, Viertel, halb. halb looks ahead to the next hour.',
        [['Es ist halb sieben.', 'It is 6:30.'], ['Der Zug fährt um siebzehn Uhr zwölf.', 'The train leaves at 17:12.']],
        [['Clock', 'Official', 'In conversation'], ['8:15', 'acht Uhr fünfzehn', 'Viertel nach acht'], ['8:30', 'acht Uhr dreißig', 'halb neun'], ['8:45', 'acht Uhr fünfundvierzig', 'Viertel vor neun'], ['8:55', 'acht Uhr fünfundfünfzig', 'fünf vor neun']]],
      ['Dates', 'Up to 19 add -te, from 20 -ste: der zweite, der zwanzigste. Irregular: erste, dritte, siebte, achte. After am the ending is -n.',
        [['Heute ist der dritte Juni.', 'Today is the third of June.'], ['Ich bin am elften Mai 1998 geboren.', 'I was born on 11 May 1998.']]]
    ] }
  ];

  /* skills: the exam modules a group helps with most. */
  GG.guide.phrases = [
    { id: 'greet', icon: '👋', title: 'Greeting and introducing', de: 'Begrüßen und vorstellen', skills: ['sprechen'], lines: [
      ['Guten Morgen! / Guten Tag! / Guten Abend!', 'Good morning! / Hello! / Good evening!'],
      ['Grüß Gott! / Servus! / Grüezi!', 'Hello! (Austria and Bavaria / informal / Switzerland)'],
      ['Mein Name ist … / Ich heiße …', 'My name is …'],
      ['Ich komme aus … und wohne in …', 'I come from … and live in …'],
      ['Ich bin … Jahre alt.', 'I am … years old.'],
      ['Ich spreche … und ein bisschen Deutsch.', 'I speak … and a little German.'],
      ['Darf ich vorstellen? Das ist …', 'May I introduce …?'],
      ['Freut mich! / Sehr erfreut.', 'Pleased to meet you.'],
      ['Wie geht es Ihnen? – Danke, gut. Und Ihnen?', 'How are you? – Fine, thank you. And you? (formal)'],
      ['Bis bald! / Bis morgen! / Auf Wiedersehen!', 'See you soon! / See you tomorrow! / Goodbye!']
    ] },
    { id: 'clear', icon: '❓', title: 'When you do not understand', de: 'Nachfragen', skills: ['sprechen'], lines: [
      ['Entschuldigung, das habe ich nicht verstanden.', "Sorry, I didn't understand that."],
      ['Können Sie das bitte wiederholen?', 'Could you repeat that, please?'],
      ['Bitte sprechen Sie ein bisschen langsamer.', 'Please speak a little more slowly.'],
      ['Was bedeutet das Wort …?', 'What does the word … mean?'],
      ['Wie sagt man … auf Deutsch?', 'How do you say … in German?'],
      ['Können Sie das bitte buchstabieren?', 'Could you spell that, please?'],
      ['Meinen Sie …?', 'Do you mean …?'],
      ['Einen Moment, bitte. Ich überlege kurz.', 'One moment, please. Let me think.']
    ] },
    { id: 'time', icon: '📅', title: 'Time and appointments', de: 'Uhrzeit und Termine', skills: ['sprechen', 'schreiben'], lines: [
      ['Wie spät ist es, bitte?', 'What time is it, please?'],
      ['Ich hätte gern einen Termin.', 'I would like an appointment.'],
      ['Haben Sie am Dienstag etwas frei?', 'Do you have anything free on Tuesday?'],
      ['Passt es Ihnen um halb drei?', 'Does 2:30 suit you?'],
      ['Ja, das passt mir gut.', 'Yes, that suits me.'],
      ['Da kann ich leider nicht. Geht es auch später?', "I'm afraid I can't then. Is later possible?"],
      ['Ich muss den Termin leider absagen.', 'I am afraid I have to cancel the appointment.'],
      ['Können wir den Termin auf Freitag verschieben?', 'Can we move the appointment to Friday?'],
      ['Von wann bis wann haben Sie geöffnet?', 'What are your opening hours?']
    ] },
    { id: 'shop', icon: '🛒', title: 'Shopping', de: 'Einkaufen', skills: ['sprechen'], lines: [
      ['Ich suche … / Ich brauche …', 'I am looking for … / I need …'],
      ['Wo finde ich die Milchprodukte?', 'Where do I find the dairy products?'],
      ['Haben Sie das auch in Schwarz?', 'Do you have this in black too?'],
      ['Kann ich die Hose anprobieren?', 'Can I try on the trousers?'],
      ['Das ist mir zu groß / zu klein / zu teuer.', 'That is too big / too small / too expensive for me.'],
      ['Ich hätte gern ein Kilo … und 200 Gramm …', "I'd like a kilo of … and 200 grams of …"],
      ['Was kostet das zusammen?', 'How much is that altogether?'],
      ['Gut, das nehme ich.', "OK, I'll take it."],
      ['Kann ich mit Karte zahlen?', 'Can I pay by card?'],
      ['Ich möchte das bitte umtauschen. Es ist kaputt.', 'I would like to exchange this, please. It is broken.']
    ] },
    { id: 'order', icon: '🍽', title: 'Ordering food and drinks', de: 'Bestellen und bezahlen', skills: ['sprechen'], lines: [
      ['Ist dieser Tisch noch frei?', 'Is this table free?'],
      ['Können wir bitte die Speisekarte haben?', 'Could we have the menu, please?'],
      ['Ich nehme den Fisch mit Reis.', "I'll have the fish with rice."],
      ['Und zum Trinken bitte ein Mineralwasser.', 'And a mineral water to drink, please.'],
      ['Ich esse kein Fleisch. Was empfehlen Sie?', "I don't eat meat. What do you recommend?"],
      ['Guten Appetit! – Danke, gleichfalls.', 'Enjoy your meal! – Thanks, you too.'],
      ['Es schmeckt sehr gut.', 'It tastes very good.'],
      ['Wir möchten gern zahlen. Getrennt, bitte.', 'We would like to pay. Separately, please.'],
      ['Stimmt so.', 'Keep the change.']
    ] },
    { id: 'way', icon: '🧭', title: 'Directions and travel', de: 'Nach dem Weg fragen, reisen', skills: ['sprechen'], lines: [
      ['Entschuldigung, wo ist hier eine Apotheke?', 'Excuse me, where is there a pharmacy here?'],
      ['Wie komme ich am besten zum Rathaus?', 'What is the best way to the town hall?'],
      ['Gehen Sie geradeaus und dann links.', 'Go straight on and then left.'],
      ['Nehmen Sie die zweite Straße rechts.', 'Take the second street on the right.'],
      ['Ist es weit? – Nein, nur ein paar Minuten zu Fuß.', 'Is it far? – No, just a few minutes on foot.'],
      ['Tut mir leid, ich bin auch nicht von hier.', "Sorry, I'm not from here either."],
      ['Eine Fahrkarte nach Graz, bitte. Hin und zurück.', 'A return ticket to Graz, please.'],
      ['Von welchem Gleis fährt der Zug?', 'Which platform does the train leave from?'],
      ['Muss ich umsteigen?', 'Do I have to change?'],
      ['Die Stadt liegt im Norden / Süden / Osten / Westen.', 'The city is in the north / south / east / west.']
    ] },
    { id: 'plan', icon: '🎉', title: 'Making plans and inviting', de: 'Sich verabreden, einladen', skills: ['sprechen', 'schreiben'], lines: [
      ['Hast du am Samstag schon etwas vor?', 'Do you have plans for Saturday yet?'],
      ['Wollen wir zusammen ins Kino gehen?', 'Shall we go to the cinema together?'],
      ['Hast du Lust auf ein Picknick?', 'Do you feel like a picnic?'],
      ['Ich möchte dich zu meiner Feier einladen.', 'I would like to invite you to my party.'],
      ['Ja, gern! Das ist eine tolle Idee.', "Yes, I'd love to! That's a great idea."],
      ['Schade, da habe ich leider keine Zeit.', "What a pity, I'm afraid I don't have time then."],
      ['Vielleicht ein anderes Mal?', 'Maybe another time?'],
      ['Wann und wo treffen wir uns?', 'When and where shall we meet?'],
      ['Soll ich etwas mitbringen?', 'Shall I bring something?'],
      ['Gut, dann bis Samstag!', 'Good, see you on Saturday then!']
    ] },
    { id: 'home', icon: '🏠', title: 'Describing your home', de: 'Wohnung beschreiben', skills: ['sprechen', 'schreiben'], lines: [
      ['Ich wohne in einem Haus / in einer Wohnung.', 'I live in a house / in a flat.'],
      ['Die Wohnung hat drei Zimmer, Küche und Bad.', 'The flat has three rooms, a kitchen and a bathroom.'],
      ['Sie liegt im zweiten Stock, mitten in der Stadt.', 'It is on the second floor, in the middle of the city.'],
      ['Mein Lieblingszimmer ist …', 'My favourite room is …'],
      ['Neben dem Fenster steht ein Schreibtisch.', 'There is a desk next to the window.'],
      ['Es ist hell und gemütlich, aber etwas klein.', 'It is bright and cosy, but a bit small.'],
      ['Die Miete kostet … Euro im Monat.', 'The rent is … euros a month.'],
      ['Der Balkon gefällt mir besonders gut.', 'I especially like the balcony.']
    ] },
    { id: 'work', icon: '💼', title: 'Work and everyday life', de: 'Arbeit und Alltag', skills: ['sprechen'], lines: [
      ['Was machen Sie beruflich?', 'What do you do for a living?'],
      ['Ich bin … und arbeite bei …', 'I am a … and work at …'],
      ['Ich arbeite Vollzeit / Teilzeit / von zu Hause.', 'I work full time / part time / from home.'],
      ['Im Moment suche ich eine Stelle.', 'I am looking for a job at the moment.'],
      ['Mein Arbeitstag beginnt um … und endet um …', 'My working day starts at … and ends at …'],
      ['Ich stehe jeden Tag um sechs auf.', 'I get up at six every day.'],
      ['Nach der Arbeit gehe ich meistens …', 'After work I usually go …'],
      ['In meiner Freizeit … ich gern.', 'In my free time I like …']
    ] },
    { id: 'health', icon: '🩺', title: 'Health and the doctor', de: 'Gesundheit', skills: ['sprechen', 'schreiben'], lines: [
      ['Mir geht es nicht gut.', "I don't feel well."],
      ['Mein Rücken tut weh. / Ich habe Halsschmerzen.', 'My back hurts. / I have a sore throat.'],
      ['Seit wann haben Sie die Schmerzen?', 'How long have you had the pain?'],
      ['Seit zwei Tagen habe ich auch Fieber.', 'I have also had a fever for two days.'],
      ['Haben Sie etwas gegen Husten?', 'Do you have something for a cough?'],
      ['Nehmen Sie die Tabletten zweimal am Tag.', 'Take the tablets twice a day.'],
      ['Ich bin krank und kann heute nicht kommen.', 'I am ill and cannot come today.'],
      ['Bleib im Bett und trink viel Tee!', 'Stay in bed and drink lots of tea!'],
      ['Gute Besserung!', 'Get well soon!']
    ] },
    { id: 'sorry', icon: '🙏', title: 'Apologising and reacting', de: 'Sich entschuldigen, reagieren', skills: ['sprechen', 'schreiben'], lines: [
      ['Es tut mir sehr leid.', 'I am very sorry.'],
      ['Entschuldigung, ich komme zehn Minuten später.', "Sorry, I'll be ten minutes late."],
      ['Der Bus hatte Verspätung.', 'The bus was late.'],
      ['Kein Problem! / Macht nichts!', "No problem! / It doesn't matter!"],
      ['Wirklich? Das ist ja toll!', "Really? That's great!"],
      ['Oh, das ist aber schade.', "Oh, that's a pity."],
      ['Herzlichen Glückwunsch zum Geburtstag!', 'Happy birthday!'],
      ['Viel Glück! / Viel Spaß! / Gute Reise!', 'Good luck! / Have fun! / Have a good trip!'],
      ['Vielen Dank für deine Hilfe! – Gern geschehen.', "Thanks a lot for your help! – You're welcome."]
    ] },
    { id: 'ask', icon: '🤝', title: 'Asking for and offering help', de: 'Bitten und helfen', skills: ['sprechen', 'schreiben'], lines: [
      ['Können Sie mir bitte helfen?', 'Can you help me, please?'],
      ['Kannst du bitte die Tür zumachen?', 'Can you close the door, please?'],
      ['Darf ich hier sitzen?', 'May I sit here?'],
      ['Haben Sie vielleicht einen Stift für mich?', 'Would you have a pen for me?'],
      ['Ja, natürlich. Hier, bitte.', 'Yes, of course. Here you are.'],
      ['Tut mir leid, das geht gerade nicht.', "Sorry, that isn't possible right now."],
      ['Kann ich Ihnen helfen?', 'Can I help you?'],
      ['Danke, das ist sehr nett von Ihnen.', 'Thank you, that is very kind of you.']
    ] },
    { id: 'like', icon: '💛', title: 'Likes and compliments', de: 'Gefallen und bewerten', skills: ['sprechen'], lines: [
      ['Wie findest du …?', 'What do you think of …?'],
      ['Das gefällt mir sehr gut / nicht so gut.', "I like that a lot / not so much."],
      ['Ich finde das interessant / langweilig / praktisch.', 'I find that interesting / boring / practical.'],
      ['Am liebsten esse ich …', 'What I like eating most is …'],
      ['Ich mag … nicht so gern.', "I don't like … that much."],
      ['Der Pullover steht dir gut!', 'The jumper suits you!'],
      ['Hoffentlich klappt es!', 'I hope it works out!']
    ] },
    { id: 'picture', icon: '🖼', title: 'Describing a picture', de: 'Ein Bild beschreiben', skills: ['sprechen'], lines: [
      ['Auf dem Bild sehe ich …', 'In the picture I see …'],
      ['Es gibt drei Personen: …', 'There are three people: …'],
      ['Links ist … und rechts steht …', 'On the left is … and on the right stands …'],
      ['In der Mitte / Hinten / Vorne ist …', 'In the middle / At the back / At the front is …'],
      ['Die Leute sind in einem Park.', 'The people are in a park.'],
      ['Der Mann trägt eine blaue Jacke.', 'The man is wearing a blue jacket.'],
      ['Sie kaufen ein / essen / warten.', 'They are shopping / eating / waiting.'],
      ['Ich glaube, sie sind Freunde.', 'I think they are friends.']
    ] },
    { id: 'mail', icon: '✉', title: 'Emails and messages', de: 'E-Mails und Nachrichten', skills: ['schreiben'], lines: [
      ['Liebe Anna, / Lieber Ben, / Hallo Ben,', 'Dear Anna, / Dear Ben, / Hi Ben, (friends)'],
      ['Sehr geehrte Damen und Herren,', 'Dear Sir or Madam,'],
      ['Sehr geehrte Frau … / Sehr geehrter Herr …,', 'Dear Ms … / Dear Mr …,'],
      ['danke für deine Nachricht.', 'thank you for your message.'],
      ['ich schreibe Ihnen, denn ich habe eine Frage.', 'I am writing to you because I have a question.'],
      ['Ich interessiere mich für den Kurs.', 'I am interested in the course.'],
      ['Können Sie mir bitte Informationen schicken?', 'Could you send me information, please?'],
      ['Schreib mir bald!', 'Write back soon!'],
      ['Ich freue mich auf Ihre Antwort.', 'I look forward to your reply. (formal)'],
      ['Liebe Grüße / Viele Grüße', 'Love / Best wishes (friends)'],
      ['Mit freundlichen Grüßen', 'Kind regards (formal)']
    ] }
  ];
})(window.GG);
