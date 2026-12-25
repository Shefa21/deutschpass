/* guide-a2b2.js - the A2, B1 and B2 grammar in the drawer, in the same form as the
   A1 grammar in guide-a1.js. Every rule and example is written for this app.
   Groups of topics [title, rule, [[German, English], ...], table or nothing]. */
(function (GG) {
  'use strict';

  var A2 = [
    { icon: '🔗', title: 'Joining sentences', topics: [
      ['weil: giving a reason', 'weil (because) sends the conjugated verb to the very end of its part. A comma always stands before it.',
        [['Ich komme später, weil der Zug Verspätung hat.', 'I am coming later because the train is delayed.'], ['Sie bleibt zu Hause, weil sie lernen muss.', 'She is staying at home because she has to study.']]],
      ['dass: after saying, thinking, hoping', 'Use dass (that) after verbs like sagen, glauben, finden, hoffen, wissen and after "Es ist schön / wichtig …". The verb goes to the end.',
        [['Ich glaube, dass die Wohnung zu klein ist.', 'I think that the flat is too small.'], ['Es ist schön, dass ihr mitkommt.', "It is nice that you are coming along."]]],
      ['wenn: if and whenever', 'wenn means "if" and also "when" for things that happen again and again. The verb goes to the end.',
        [['Wenn du Zeit hast, können wir schwimmen gehen.', 'If you have time, we can go swimming.'], ['Ich höre immer Musik, wenn ich koche.', 'I always listen to music when I cook.']]],
      ['The small sentence first', 'If the part with weil, dass or wenn comes first, the main part starts with its verb: verb, comma, verb.',
        [['Wenn es regnet, nehme ich den Bus.', 'When it rains, I take the bus.'], ['Weil das Hotel voll war, haben wir bei Freunden geschlafen.', 'Because the hotel was full, we slept at friends’.']]],
      ['Indirect questions', 'Put a question inside another sentence to be polite. Use the question word, or ob (whether) for a yes/no question. The verb goes to the end.',
        [['Können Sie mir sagen, wo die Kasse ist?', 'Can you tell me where the till is?'], ['Weißt du, ob der Kurs heute stattfindet?', 'Do you know whether the course is on today?']],
        [['Direct question', 'Indirect question'], ['Wann beginnt der Film?', 'Weißt du, wann der Film beginnt?'], ['Ist noch ein Platz frei?', 'Ich möchte wissen, ob noch ein Platz frei ist.']]],
      ['deshalb and trotzdem', 'deshalb means "that is why", trotzdem means "still, in spite of that". They count as the first part, so the verb comes directly after them.',
        [['Mein Fahrrad ist kaputt, deshalb gehe ich zu Fuß.', 'My bike is broken, that is why I am walking.'], ['Das Wasser ist kalt, trotzdem gehen wir baden.', 'The water is cold, but we are going swimming anyway.']]]
    ] },

    { icon: '⏪', title: 'Talking about the past', topics: [
      ['Perfekt: haben or sein?', 'sein goes with movement from A to B and with a change (aufwachen, einschlafen, werden, passieren), and with bleiben. Everything else takes haben, also every verb with sich.',
        [['Der Bus ist schon abgefahren.', 'The bus has already left.'], ['Wir haben uns im Café getroffen.', 'We met in the café.'], ['Was ist denn passiert?', 'What happened?']]],
      ['Participles to know', 'Regular verbs end in -t, irregular ones in -en. A few mix both: a new vowel and -t. Learn the participle together with haben or sein.',
        [['Ich habe den ganzen Abend an dich gedacht.', 'I thought about you all evening.'], ['Hast du den Brief schon weggebracht?', 'Have you already taken the letter away?']],
        [['Infinitive', 'Participle', 'Type'], ['aufräumen', 'aufgeräumt', 'regular, separable'], ['vergessen', 'vergessen', 'irregular, no ge'], ['umziehen', 'umgezogen', 'irregular, with sein'], ['bringen', 'gebracht', 'mixed'], ['kennen', 'gekannt', 'mixed'], ['studieren', 'studiert', '-ieren, no ge']]],
      ['Modal verbs in the past', 'For modal verbs, use the simple past, also when speaking. The umlaut disappears and a -t- comes in.',
        [['Als Kind konnte ich nicht schwimmen.', 'As a child I could not swim.'], ['Wir wollten anrufen, aber der Akku war leer.', 'We wanted to call, but the battery was empty.']],
        [['', 'können', 'müssen', 'wollen', 'dürfen'], ['ich, er/sie/es', 'konnte', 'musste', 'wollte', 'durfte'], ['du', 'konntest', 'musstest', 'wolltest', 'durftest'], ['wir, sie/Sie', 'konnten', 'mussten', 'wollten', 'durften'], ['ihr', 'konntet', 'musstet', 'wolltet', 'durftet']]],
      ['seit: it is still going on', 'With seit German uses the present, not the past, because the action has not ended.',
        [['Ich wohne seit zwei Jahren in Graz.', 'I have lived in Graz for two years.'], ['Seit wann lernst du Deutsch?', 'How long have you been learning German?']]],
      ['Time words that order a story', 'früher (in the past), damals (back then), zuerst, danach, später, zum Schluss. They often come first, and the verb follows.',
        [['Früher haben wir auf dem Land gelebt.', 'We used to live in the country.'], ['Zuerst haben wir gegessen, danach sind wir spazieren gegangen.', 'First we ate, then we went for a walk.']]]
    ] },

    { icon: '📍', title: 'Prepositions and cases', topics: [
      ['Always dative', 'aus, bei, mit, nach, seit, von, zu. Short forms: beim, vom, zum, zur.',
        [['Ich fahre mit meiner Kollegin zur Arbeit.', 'I go to work with my colleague.'], ['Nach dem Essen trinken wir einen Kaffee.', 'After the meal we have a coffee.']],
        [['', 'der', 'das', 'die', 'plural'], ['definite', 'dem', 'dem', 'der', 'den + -n'], ['indefinite', 'einem', 'einem', 'einer', '–'], ['possessive', 'meinem', 'meinem', 'meiner', 'meinen + -n']]],
      ['Always accusative', 'für, ohne, gegen, um, durch. Only masculine words change: den, einen, meinen.',
        [['Ich brauche ein Geschenk für meinen Bruder.', 'I need a present for my brother.'], ['Wir sind durch den Park gelaufen.', 'We walked through the park.']]],
      ['Two-way prepositions', 'in, an, auf, über, unter, vor, hinter, neben, zwischen: accusative for a direction (wohin?), dative for a place (wo?).',
        [['Häng das Bild bitte an die Wand!', 'Please hang the picture on the wall!'], ['Das Bild hängt an der Wand.', 'The picture is hanging on the wall.']],
        [['wohin? (accusative)', 'wo? (dative)'], ['Ich gehe in den Garten.', 'Ich bin im Garten.'], ['Er legt das Buch auf den Tisch.', 'Das Buch liegt auf dem Tisch.'], ['Sie setzt sich neben mich.', 'Sie sitzt neben mir.']]],
      ['gegenüber: opposite', 'It always takes the dative. It can stand before or after a noun: gegenüber dem Rathaus or dem Rathaus gegenüber. A pronoun always comes first: mir gegenüber. When speaking, gegenüber von is common too.',
        [['Die Apotheke ist gegenüber der Post.', 'The pharmacy is opposite the post office.'], ['Im Kurs sitzt mir Paula gegenüber.', 'In class Paula sits opposite me.']]],
      ['Time with prepositions', 'vor (ago), nach, seit and ab take the dative; um, bis and für take the accusative. in + dative means "from now": in zwei Wochen.',
        [['Vor einem Jahr habe ich hier angefangen.', 'I started here a year ago.'], ['Ab nächster Woche habe ich Urlaub.', 'I am on holiday from next week.']]],
      ['Verbs with two objects', 'geben, schenken, zeigen, schicken, erklären: the person is in the dative, the thing in the accusative. The person usually comes first.',
        [['Ich schenke meiner Oma einen Kalender.', 'I am giving my grandma a calendar.'], ['Kannst du mir das Formular erklären?', 'Can you explain the form to me?']]],
      ['Two pronouns', 'If both objects are pronouns, the order turns round: accusative first, then dative.',
        [['Zeigst du mir das Foto? – Ja, ich zeige es dir.', 'Will you show me the photo? – Yes, I will show it to you.']]]
    ] },

    { icon: '⚖', title: 'Adjectives', topics: [
      ['After der, die, das', 'Only two endings: -e or -en. It is -e in the nominative singular and wherever the accusative looks the same; everything else is -en.',
        [['Der neue Lehrer ist sehr nett.', 'The new teacher is very nice.'], ['Ich nehme den blauen Mantel.', 'I will take the blue coat.']],
        [['', 'der', 'das', 'die', 'plural'], ['nominative', 'der alte Tisch', 'das alte Haus', 'die alte Lampe', 'die alten Bücher'], ['accusative', 'den alten Tisch', 'das alte Haus', 'die alte Lampe', 'die alten Bücher'], ['dative', 'dem alten Tisch', 'dem alten Haus', 'der alten Lampe', 'den alten Büchern']]],
      ['After ein, kein, mein', 'ein does not show the gender, so the adjective does: -er for der words, -es for das words.',
        [['Das ist ein guter Vorschlag.', 'That is a good suggestion.'], ['Wir suchen ein ruhiges Zimmer.', 'We are looking for a quiet room.'], ['Sie hat keine warmen Schuhe.', 'She has no warm shoes.']],
        [['', 'der', 'das', 'die', 'plural (keine)'], ['nominative', 'ein alter Tisch', 'ein altes Haus', 'eine alte Lampe', 'keine alten Bücher'], ['accusative', 'einen alten Tisch', 'ein altes Haus', 'eine alte Lampe', 'keine alten Bücher'], ['dative', 'einem alten Tisch', 'einem alten Haus', 'einer alten Lampe', 'keinen alten Büchern']]],
      ['Comparing: -er als', 'Add -er and use als (than). Short words often take an umlaut. For "the same", use so … wie.',
        [['Die Miete ist hier höher als auf dem Land.', 'The rent is higher here than in the country.'], ['Mein Bruder ist so groß wie ich.', 'My brother is as tall as I am.']],
        [['', '-er', 'am -sten'], ['billig', 'billiger', 'am billigsten'], ['warm', 'wärmer', 'am wärmsten'], ['gut', 'besser', 'am besten'], ['viel', 'mehr', 'am meisten'], ['gern', 'lieber', 'am liebsten'], ['hoch', 'höher', 'am höchsten'], ['nah', 'näher', 'am nächsten']]],
      ['The best one', 'Before a noun use der/die/das + -ste, with the normal adjective ending. Alone or with a verb, use am … -sten.',
        [['Das ist das schönste Museum in der Stadt.', 'That is the most beautiful museum in the city.'], ['Mit dem Zug geht es am schnellsten.', 'It is quickest by train.']]]
    ] },

    { icon: '🔁', title: 'Reflexive verbs', topics: [
      ['sich', 'Some verbs need sich, although English has no word there: sich freuen, sich treffen, sich beeilen, sich fühlen, sich anmelden. It changes with the person.',
        [['Beeil dich, wir sind spät dran!', 'Hurry up, we are late!'], ['Ich möchte mich für den Kurs anmelden.', 'I would like to register for the course.']],
        [['', 'accusative', 'dative'], ['ich', 'mich', 'mir'], ['du', 'dich', 'dir'], ['er/sie/es', 'sich', 'sich'], ['wir', 'uns', 'uns'], ['ihr', 'euch', 'euch'], ['sie/Sie', 'sich', 'sich']]],
      ['Where sich stands', 'Directly after the conjugated verb. In a question it stands after the subject pronoun.',
        [['Wir haben uns lange nicht gesehen.', 'We have not seen each other for a long time.'], ['Fühlst du dich heute besser?', 'Do you feel better today?']]],
      ['With a second object: mir, dir', 'If there is another object, usually part of the body or clothes, the person is in the dative.',
        [['Ich wasche mir die Hände.', 'I am washing my hands.'], ['Zieh dir eine Jacke an!', 'Put a jacket on!']]]
    ] },

    { icon: '⚙', title: 'Useful verbs', topics: [
      ['Polite with könnte, würde, hätte', 'These forms make a request friendly. The second verb goes to the end.',
        [['Könnten Sie das bitte wiederholen?', 'Could you repeat that, please?'], ['Ich hätte gern ein Kilo Äpfel.', 'I would like a kilo of apples.'], ['Würdest du mir kurz helfen?', 'Would you help me for a moment?']]],
      ['Advice with sollte', 'du solltest / Sie sollten = you should. Good for tips and advice in the speaking and writing tasks.',
        [['Du solltest mehr schlafen.', 'You should sleep more.'], ['Sie sollten zum Arzt gehen.', 'You should see a doctor.']]],
      ['werden', 'werden alone means "become, get". The participle is geworden, with sein.',
        [['Es wird langsam dunkel.', 'It is slowly getting dark.'], ['Meine Tochter ist gestern sechs geworden.', 'My daughter turned six yesterday.']],
        [['', 'present', 'past'], ['ich', 'werde', 'wurde'], ['du', 'wirst', 'wurdest'], ['er/sie/es', 'wird', 'wurde'], ['wir', 'werden', 'wurden'], ['ihr', 'werdet', 'wurdet'], ['sie/Sie', 'werden', 'wurden']]],
      ['lassen', 'lassen + infinitive: someone else does it for you. Alone it can mean "leave".',
        [['Ich lasse mein Auto reparieren.', 'I am having my car repaired.'], ['Lass den Schirm hier!', 'Leave the umbrella here!']]],
      ['Verbs with a fixed preposition', 'Learn the verb, the preposition and the case as one piece.',
        [['Ich warte auf den Bus.', 'I am waiting for the bus.'], ['Sie interessiert sich für Kunst.', 'She is interested in art.'], ['Wir freuen uns auf das Wochenende.', 'We are looking forward to the weekend.']],
        [['Verb', 'Preposition + case', 'Meaning'], ['warten', 'auf + Akk.', 'wait for'], ['sich freuen', 'auf + Akk.', 'look forward to'], ['sich interessieren', 'für + Akk.', 'be interested in'], ['denken', 'an + Akk.', 'think of'], ['sprechen', 'mit + Dat.', 'talk to'], ['Angst haben', 'vor + Dat.', 'be afraid of']]]
    ] },

    { icon: '👥', title: 'Pronouns and small words', topics: [
      ['welcher and dieser', 'Both take the endings of der, die, das. welcher asks "which one", dieser means "this one".',
        [['Welchen Zug nehmen wir? – Diesen hier.', 'Which train are we taking? – This one.'], ['In welcher Straße wohnst du?', 'In which street do you live?']]],
      ['einer, keiner, meiner', 'Without the noun, ein-, kein- and mein- take the full endings: einer, eins, eine.',
        [['Hast du einen Stift? – Ja, hier ist einer.', 'Have you got a pen? – Yes, here is one.'], ['Ist das dein Rucksack? – Nein, meiner ist grün.', 'Is that your rucksack? – No, mine is green.']]],
      ['jemand, niemand, man', 'jemand = someone, niemand = no one, man = people in general. All three take the er form.',
        [['Ist da jemand?', 'Is anyone there?'], ['Niemand hat mir Bescheid gesagt.', 'No one let me know.']]],
      ['doch, mal, denn, ja', 'Small words that make spoken German friendly. mal softens a request, denn makes a question interested, doch encourages.',
        [['Komm doch mit!', 'Do come along!'], ['Kannst du mal schauen?', 'Can you have a quick look?'], ['Wie heißt du denn?', "So what's your name?"]]]
    ] }
  ];

  var B1 = [
    { icon: '🔗', title: 'Connectors', topics: [
      ['als or wenn', 'als for one time in the past. wenn for the present, the future and for repeated times in the past. The verb goes to the end after both.',
        [['Als ich zwölf war, sind wir nach Köln gezogen.', 'When I was twelve, we moved to Cologne.'], ['Immer wenn meine Tante kam, gab es Kuchen.', 'Whenever my aunt came, there was cake.']]],
      ['Time: bevor, nachdem, während, bis, seit', 'All of them send the verb to the end. With nachdem the first action is one tense further back.',
        [['Ruf mich an, bevor du losfährst.', 'Call me before you set off.'], ['Nachdem wir gegessen hatten, machten wir einen Spaziergang.', 'After we had eaten, we went for a walk.'], ['Während ich arbeite, höre ich keine Musik.', 'While I am working, I do not listen to music.']],
        [['Connector', 'Meaning'], ['bevor', 'before'], ['nachdem', 'after'], ['während', 'while'], ['bis', 'until'], ['seit / seitdem', 'since'], ['sobald', 'as soon as']]],
      ['Contrast: obwohl, trotzdem, trotz', 'Three ways to say the same thing. obwohl sends the verb to the end, trotzdem takes the first position, trotz stands before a noun in the genitive.',
        [['Obwohl das Essen teuer war, sind wir geblieben.', 'Although the food was expensive, we stayed.'], ['Trotz des Regens war der Markt voll.', 'In spite of the rain, the market was full.']],
        [['Type', 'Example'], ['obwohl + clause', 'Obwohl er krank ist, arbeitet er.'], ['trotzdem + verb', 'Er ist krank. Trotzdem arbeitet er.'], ['trotz + noun', 'Trotz seiner Krankheit arbeitet er.']]],
      ['Reason: weil, denn, deshalb, wegen', 'weil: verb at the end. denn: normal order. deshalb: names the result, verb second. wegen: before a noun in the genitive.',
        [['Wegen des Streiks fahren heute keine Busse.', 'Because of the strike there are no buses today.'], ['Ich hatte keine Zeit, denn ich musste arbeiten.', 'I had no time, because I had to work.']]],
      ['Purpose: um … zu and damit', 'um … zu if the same person acts in both parts. damit if there are two different people or things.',
        [['Ich spare, um mir ein Rad zu kaufen.', 'I am saving in order to buy a bike.'], ['Ich schreibe es auf, damit du es nicht vergisst.', 'I am writing it down so that you do not forget it.']]],
      ['Result: sodass and so … dass', 'Both introduce a consequence. The verb goes to the end.',
        [['Es war so laut, dass ich nicht schlafen konnte.', 'It was so loud that I could not sleep.'], ['Der Kurs ist voll, sodass wir warten müssen.', 'The course is full, so we have to wait.']]],
      ['Pairs', 'Two-part connectors make a text sound organised. Practise two or three of them until they come easily.',
        [['Ich esse weder Fleisch noch Fisch.', 'I eat neither meat nor fish.'], ['Das Zimmer ist nicht nur hell, sondern auch günstig.', 'The room is not only bright but also cheap.']],
        [['Pair', 'Meaning'], ['sowohl … als auch', 'both … and'], ['nicht nur … sondern auch', 'not only … but also'], ['entweder … oder', 'either … or'], ['weder … noch', 'neither … nor'], ['zwar … aber', 'it is true that … but']]]
    ] },

    { icon: '🪝', title: 'Relative clauses', topics: [
      ['How they work', 'A relative clause describes a noun. The pronoun takes its gender and number from that noun and its case from its job in the clause. The verb goes to the end, with commas around the clause.',
        [['Das ist der Nachbar, der immer so laut singt.', 'That is the neighbour who always sings so loudly.'], ['Wo ist die Tasche, die ich gestern gekauft habe?', 'Where is the bag that I bought yesterday?']],
        [['', 'der', 'das', 'die', 'plural'], ['nominative', 'der', 'das', 'die', 'die'], ['accusative', 'den', 'das', 'die', 'die'], ['dative', 'dem', 'dem', 'der', 'denen']]],
      ['Dative', 'Use the dative if the verb in the clause needs it: helfen, gehören, danken, gefallen, geben.',
        [['Der Mann, dem ich geholfen habe, hat sich bedankt.', 'The man I helped said thank you.'], ['Die Leute, denen das Haus gehört, wohnen in Bonn.', 'The people who own the house live in Bonn.']]],
      ['With a preposition', 'The preposition stands before the pronoun and decides the case. It never goes to the end as in English.',
        [['Die Freundin, mit der ich reise, spricht Spanisch.', 'The friend I am travelling with speaks Spanish.'], ['Das ist das Thema, über das wir gesprochen haben.', 'That is the topic we talked about.']]],
      ['wo and was', 'wo after places. was after alles, etwas, nichts, das, or after a whole sentence.',
        [['Das Dorf, wo ich aufgewachsen bin, ist sehr klein.', 'The village where I grew up is very small.'], ['Das ist alles, was ich weiß.', 'That is all I know.']]]
    ] },

    { icon: '💭', title: 'Konjunktiv II', topics: [
      ['The forms', 'Most verbs: würde + infinitive. sein, haben, werden and the modal verbs have their own forms.',
        [['An deiner Stelle würde ich nachfragen.', 'If I were you, I would ask.'], ['Das wäre eine gute Idee.', 'That would be a good idea.']],
        [['', 'sein', 'haben', 'können', 'other verbs'], ['ich', 'wäre', 'hätte', 'könnte', 'würde … machen'], ['du', 'wärst', 'hättest', 'könntest', 'würdest … machen'], ['er/sie/es', 'wäre', 'hätte', 'könnte', 'würde … machen'], ['wir', 'wären', 'hätten', 'könnten', 'würden … machen'], ['ihr', 'wärt', 'hättet', 'könntet', 'würdet … machen'], ['sie/Sie', 'wären', 'hätten', 'könnten', 'würden … machen']]],
      ['Suggestions', 'For planning together in the speaking exam: wir könnten, wir sollten, wie wäre es mit …?',
        [['Wir könnten zuerst einen Raum suchen.', 'We could look for a room first.'], ['Wie wäre es mit Samstagabend?', 'How about Saturday evening?']]],
      ['What if: wenn', 'For something that is not real or not likely. Use Konjunktiv II in both parts.',
        [['Wenn ich mehr Zeit hätte, würde ich ein Instrument lernen.', 'If I had more time, I would learn an instrument.'], ['Wenn das Wetter besser wäre, könnten wir draußen essen.', 'If the weather were better, we could eat outside.']]],
      ['Wishes', 'With gern, or as a sentence with wenn … doch / nur.',
        [['Ich wäre jetzt gern am Meer.', 'I would like to be at the seaside now.'], ['Wenn ich doch nur besser tanzen könnte!', 'If only I could dance better!']]]
    ] },

    { icon: '⏪', title: 'Past tenses', topics: [
      ['Which one?', 'Speaking and personal emails: Perfekt, but war, hatte and the modals in the Präteritum. Reports, stories and news: Präteritum.',
        [['Gestern bin ich ins Kino gegangen.', 'I went to the cinema yesterday. (telling a friend)'], ['Am Montag eröffnete die Stadt ein neues Schwimmbad.', 'On Monday the city opened a new swimming pool. (newspaper)']]],
      ['Präteritum: forms', 'Regular: stem + -te. Irregular: a new vowel and no ending for ich and er/sie/es. Mixed: a new vowel and -te.',
        [['Sie öffnete die Tür und sah niemanden.', 'She opened the door and saw no one.'], ['Er wusste die Antwort nicht.', 'He did not know the answer.']],
        [['', 'sagen', 'gehen', 'denken'], ['ich', 'sagte', 'ging', 'dachte'], ['du', 'sagtest', 'gingst', 'dachtest'], ['er/sie/es', 'sagte', 'ging', 'dachte'], ['wir', 'sagten', 'gingen', 'dachten'], ['ihr', 'sagtet', 'gingt', 'dachtet'], ['sie/Sie', 'sagten', 'gingen', 'dachten']]],
      ['Irregular verbs you will read', 'You meet these forms in reading texts. Recognising them is enough at first.',
        [['Der Unfall geschah am frühen Morgen.', 'The accident happened early in the morning.'], ['Viele Gäste blieben bis Mitternacht.', 'Many guests stayed until midnight.']],
        [['Infinitive', 'er/sie/es', 'Meaning'], ['kommen', 'kam', 'come'], ['finden', 'fand', 'find'], ['geben', 'gab', 'give'], ['nehmen', 'nahm', 'take'], ['bleiben', 'blieb', 'stay'], ['beginnen', 'begann', 'begin'], ['sprechen', 'sprach', 'speak'], ['verlieren', 'verlor', 'lose']]],
      ['Plusquamperfekt', 'hatte or war + participle: what happened before something else in the past.',
        [['Als wir ankamen, hatte der Film schon begonnen.', 'When we arrived, the film had already begun.'], ['Sie war noch nie geflogen.', 'She had never flown before.']]]
    ] },

    { icon: '🔧', title: 'Passive', topics: [
      ['Present and past', 'werden + participle at the end. The passive looks at what is done, not at who does it. Past: wurde + participle.',
        [['Hier wird ein neuer Spielplatz gebaut.', 'A new playground is being built here.'], ['Das Fenster wurde gestern repariert.', 'The window was repaired yesterday.']],
        [['Tense', 'Example'], ['present', 'Der Müll wird abgeholt.'], ['Präteritum', 'Der Müll wurde abgeholt.'], ['with a modal verb', 'Der Müll muss abgeholt werden.']]],
      ['Who did it: von', 'If it matters who does it, add von + dative. Often it is simply left out.',
        [['Das Fest wird von der Schule organisiert.', 'The party is organised by the school.']]],
      ['With modal verbs', 'Modal verb second, participle + werden at the end. Common in rules and instructions.',
        [['Das Formular muss heute abgegeben werden.', 'The form has to be handed in today.'], ['Hunde dürfen nicht mitgebracht werden.', 'Dogs may not be brought along.']]]
    ] },

    { icon: '➕', title: 'Infinitive with zu', topics: [
      ['When you need zu', 'After verbs like versuchen, vergessen, anfangen, hoffen, vorhaben and after "Es ist …" + adjective or "Ich habe Lust / Zeit". With separable verbs zu goes in the middle.',
        [['Ich habe vergessen, dich anzurufen.', 'I forgot to call you.'], ['Hast du Lust, mit uns zu kochen?', 'Would you like to cook with us?'], ['Es ist nicht leicht, eine Wohnung zu finden.', 'It is not easy to find a flat.']]],
      ['When you do not', 'No zu after modal verbs, lassen, gehen, sehen, hören and würde.',
        [['Wir gehen am Sonntag schwimmen.', 'We are going swimming on Sunday.'], ['Ich höre ihn singen.', 'I can hear him singing.']]],
      ['ohne … zu, statt … zu', 'ohne … zu = without doing, statt … zu = instead of doing. The subject is the same in both parts.',
        [['Er ging, ohne sich zu verabschieden.', 'He left without saying goodbye.'], ['Statt zu lernen, hat sie ferngesehen.', 'Instead of studying, she watched TV.']]],
      ['nicht brauchen … zu', 'nicht brauchen … zu means the same as nicht müssen: it is not necessary.',
        [['Du brauchst nicht zu warten.', 'You do not need to wait.']]]
    ] },

    { icon: '🏷', title: 'Nouns and adjectives', topics: [
      ['Genitive', 'It shows who or what something belongs to: des (+ -s or -es) for der and das words, der for die words and the plural. When speaking, von + dative is common.',
        [['Die Öffnungszeiten des Museums haben sich geändert.', 'The opening hours of the museum have changed.'], ['Am Ende der Woche bin ich müde.', 'At the end of the week I am tired.']],
        [['', 'der', 'das', 'die', 'plural'], ['genitive', 'des Vaters', 'des Kindes', 'der Stadt', 'der Eltern'], ['with ein / mein', 'eines Freundes', 'eines Hauses', 'einer Frau', 'meiner Freunde']]],
      ['n-declension', 'Some masculine nouns, mostly people and animals, add -n or -en in every form except the nominative singular: der Kollege, der Kunde, der Student, der Nachbar, der Herr.',
        [['Ich habe mit dem Kunden gesprochen.', 'I have spoken to the customer.'], ['Kennst du meinen Nachbarn?', 'Do you know my neighbour?']]],
      ['Adjectives without an article', 'The adjective takes the ending of the missing article: der → -er, das → -es, dem → -em.',
        [['Frisches Brot schmeckt am besten.', 'Fresh bread tastes best.'], ['Bei schlechtem Wetter bleiben wir zu Hause.', 'In bad weather we stay at home.']],
        [['', 'der', 'das', 'die', 'plural'], ['nominative', 'heißer Tee', 'kaltes Wasser', 'frische Milch', 'neue Schuhe'], ['accusative', 'heißen Tee', 'kaltes Wasser', 'frische Milch', 'neue Schuhe'], ['dative', 'heißem Tee', 'kaltem Wasser', 'frischer Milch', 'neuen Schuhen']]],
      ['Comparing before a noun', 'The comparative and the superlative take the normal adjective endings as well.',
        [['Wir suchen eine größere Wohnung.', 'We are looking for a bigger flat.'], ['Das war der längste Tag meines Lebens.', 'That was the longest day of my life.']]],
      ['Adjectives as nouns', 'der Bekannte, die Deutsche, etwas Neues, nichts Besonderes: a capital letter, but still adjective endings.',
        [['Gibt es etwas Neues?', 'Is there any news?'], ['Ein Bekannter hat mir davon erzählt.', 'An acquaintance told me about it.']]]
    ] },

    { icon: '🧲', title: 'Verbs with prepositions', topics: [
      ['Common ones', 'The preposition is fixed and often different from English. Learn them with a short sentence.',
        [['Ich habe mich über das Geschenk gefreut.', 'I was pleased with the present.'], ['Es kommt auf das Wetter an.', 'It depends on the weather.']],
        [['Verb', 'Preposition + case', 'Meaning'], ['sich freuen', 'über + Akk.', 'be pleased about'], ['sich kümmern', 'um + Akk.', 'look after'], ['sich erinnern', 'an + Akk.', 'remember'], ['teilnehmen', 'an + Dat.', 'take part in'], ['sich beschweren', 'über + Akk.', 'complain about'], ['ankommen', 'auf + Akk.', 'depend on'], ['träumen', 'von + Dat.', 'dream of'], ['sich bewerben', 'um + Akk.', 'apply for']]],
      ['worüber, darüber', 'For things, ask with wo(r)- and answer with da(r)-. For people, keep the preposition and the pronoun.',
        [['Worauf wartest du? – Auf die Post.', 'What are you waiting for? – For the post.'], ['Ich habe nicht daran gedacht.', 'I did not think of it.'], ['Auf wen wartest du? – Auf Lena.', 'Who are you waiting for? – For Lena.']]],
      ['darauf, dass …', 'If a whole clause follows instead of a noun, da(r)- points ahead to it.',
        [['Ich freue mich darauf, dich zu sehen.', 'I am looking forward to seeing you.'], ['Achten Sie darauf, dass alle Fenster zu sind.', 'Make sure that all the windows are shut.']]]
    ] }
  ];

  var B2 = [
    { icon: '🔧', title: 'Passive and its alternatives', topics: [
      ['All tenses', 'werden + participle. In the Perfekt and Plusquamperfekt the participle of werden is worden, not geworden.',
        [['Die Stelle ist inzwischen besetzt worden.', 'The position has been filled in the meantime.'], ['Das Gebäude wurde 1920 errichtet.', 'The building was erected in 1920.']],
        [['Tense', 'Example'], ['present', 'Der Antrag wird geprüft.'], ['Präteritum', 'Der Antrag wurde geprüft.'], ['Perfekt', 'Der Antrag ist geprüft worden.'], ['Plusquamperfekt', 'Der Antrag war geprüft worden.'], ['future', 'Der Antrag wird geprüft werden.']]],
      ['Action or result', 'werden describes the action, sein + participle the state after it.',
        [['Der Laden wird um acht geschlossen.', 'The shop is closed (someone closes it) at eight.'], ['Der Laden ist sonntags geschlossen.', 'The shop is closed on Sundays.']]],
      ['Four ways round the passive', 'All of them say what can or must be done. They make a formal text less heavy.',
        [['Das Problem lässt sich schnell lösen.', 'The problem can be solved quickly.'], ['Die Anweisungen sind genau zu befolgen.', 'The instructions must be followed exactly.']],
        [['Alternative', 'Example', 'Passive'], ['man', 'Man kann das ändern.', 'Das kann geändert werden.'], ['sich lassen', 'Das lässt sich ändern.', 'Das kann geändert werden.'], ['sein + zu', 'Das ist zu ändern.', 'Das muss / kann geändert werden.'], ['-bar / -lich', 'Das ist änderbar.', 'Das kann geändert werden.']]],
      ['Without a subject', 'The passive also works with verbs that have no accusative object. es fills the first position and disappears if something else stands there.',
        [['Es wurde viel gelacht.', 'There was a lot of laughter.'], ['Den Betroffenen wurde schnell geholfen.', 'Those affected were helped quickly.']]]
    ] },

    { icon: '💭', title: 'Konjunktiv', topics: [
      ['Konjunktiv II in the past', 'hätte or wäre + participle: something that did not happen.',
        [['Ich hätte dich gern früher informiert.', 'I would have liked to inform you earlier.'], ['Ohne Stau wären wir pünktlich gewesen.', 'Without the traffic jam we would have been on time.']]],
      ['What if, in the past', 'Both parts take hätte or wäre + participle. You can also drop wenn and start with the verb.',
        [['Wenn ich das gewusst hätte, wäre ich zu Hause geblieben.', 'If I had known that, I would have stayed at home.'], ['Hätte er gefragt, hätten wir ihm geholfen.', 'Had he asked, we would have helped him.']]],
      ['Regret and criticism: hätte … sollen', 'hätte + infinitive + modal verb. Two infinitives stand at the end.',
        [['Du hättest vorher anrufen sollen.', 'You should have called first.'], ['Das hätte man besser planen können.', 'That could have been planned better.']]],
      ['als ob', 'Compares with something unreal. The verb goes to the end, usually in Konjunktiv II.',
        [['Er tut so, als ob er nichts wüsste.', 'He acts as if he knew nothing.'], ['Es sieht so aus, als ob es gleich regnen würde.', 'It looks as if it is about to rain.']]],
      ['Reported speech: Konjunktiv I', 'News texts use it to show that someone else said so. Common are er sei, er habe, er könne, er werde. If the form looks like the normal present, use Konjunktiv II.',
        [['Die Ministerin sagte, die Lage sei ernst.', 'The minister said the situation was serious.'], ['Der Verein teilte mit, er habe genug Geld gesammelt.', 'The club announced that it had raised enough money.']],
        [['', 'sein', 'haben', 'werden', 'können'], ['er/sie/es', 'sei', 'habe', 'werde', 'könne'], ['sie (plural)', 'seien', 'hätten', 'würden', 'könnten']]]
    ] },

    { icon: '🔗', title: 'Structuring an argument', topics: [
      ['Two-part connectors', 'They show the reader where an argument is going. Watch the verb: after einerseits and andererseits it comes directly.',
        [['Einerseits spart man Zeit, andererseits verliert man den persönlichen Kontakt.', 'On the one hand you save time, on the other hand you lose personal contact.'], ['Zwar ist das Angebot günstig, aber der Service ist schlecht.', 'It is true that the offer is cheap, but the service is poor.']]],
      ['je … desto', 'je + comparative, verb at the end; desto (or umso) + comparative, then the verb.',
        [['Je länger ich darüber nachdenke, desto besser gefällt mir der Plan.', 'The longer I think about it, the more I like the plan.']]],
      ['How: indem and dadurch, dass', 'Both explain by what means something happens. indem needs the same subject in both parts.',
        [['Man kann Energie sparen, indem man kürzer duscht.', 'You can save energy by taking shorter showers.'], ['Dadurch, dass viele zu Hause arbeiten, sind die Züge leerer.', 'Because many people work from home, the trains are emptier.']]],
      ['Contrast: während, wohingegen, dagegen', 'während can also mean "whereas". dagegen and hingegen stand in the main clause.',
        [['Während die einen das Projekt loben, lehnen es die anderen ab.', 'Whereas some praise the project, others reject it.'], ['Früher schrieb man Briefe, heute dagegen Nachrichten.', 'People used to write letters; today, by contrast, they write messages.']]],
      ['Condition: falls, sofern, es sei denn', 'falls and sofern (if, provided that) send the verb to the end. es sei denn (unless) is followed by normal order.',
        [['Falls Sie Fragen haben, melden Sie sich gern.', 'If you have any questions, please get in touch.'], ['Wir treffen uns draußen, es sei denn, es regnet.', 'We will meet outside unless it rains.']]],
      ['Useful links for the essay', 'Vary them, and do not start every sentence the same way.',
        [['Darüber hinaus sollte man die Kosten bedenken.', 'In addition, one should consider the costs.'], ['Dennoch halte ich den Vorschlag für sinnvoll.', 'Nevertheless, I think the suggestion makes sense.']],
        [['Aim', 'Words'], ['add a point', 'außerdem, darüber hinaus, zudem'], ['give a result', 'folglich, somit, daher'], ['disagree', 'dennoch, allerdings, jedoch'], ['give an example', 'beispielsweise, so zum Beispiel'], ['conclude', 'insgesamt, abschließend, alles in allem']]]
    ] },

    { icon: '🏛', title: 'Nominal style', topics: [
      ['From verb to noun', 'Formal texts put the action into a noun. The object of the verb becomes a genitive.',
        [['Nach der Renovierung des Hauses stieg die Miete.', 'After the renovation of the house the rent went up.'], ['Die Teilnahme am Kurs ist kostenlos.', 'Taking part in the course is free.']],
        [['Verbal', 'Nominal'], ['die Preise steigen', 'der Anstieg der Preise'], ['man entwickelt neue Ideen', 'die Entwicklung neuer Ideen'], ['jemand nimmt teil', 'die Teilnahme'], ['etwas verbessert sich', 'die Verbesserung']]],
      ['Clause or preposition', 'Every connector has a preposition that means the same and stands before a noun. The exam likes to test the change.',
        [['Aufgrund der hohen Nachfrage wurde ein zweiter Termin angeboten.', 'Because of the high demand a second date was offered.'], ['Beim Lesen mache ich mir Notizen.', 'While reading I take notes.']],
        [['Connector', 'Preposition', 'Meaning'], ['weil', 'wegen, aufgrund + Gen.', 'because (of)'], ['obwohl', 'trotz + Gen.', 'although, in spite of'], ['während', 'während + Gen., bei + Dat.', 'while, during'], ['nachdem', 'nach + Dat.', 'after'], ['bevor', 'vor + Dat.', 'before'], ['um … zu', 'zu + Dat., für + Akk.', 'in order to, for'], ['wenn (condition)', 'bei + Dat.', 'if, in case of']]],
      ['Prepositions with the genitive', 'Mostly in written German: aufgrund, infolge, innerhalb, außerhalb, anstatt, mithilfe, hinsichtlich.',
        [['Innerhalb eines Monats erhalten Sie eine Antwort.', 'You will receive an answer within a month.'], ['Mithilfe einer App findet man freie Parkplätze.', 'With the help of an app you can find free parking spaces.']]]
    ] },

    { icon: '🤝', title: 'Noun + verb phrases', topics: [
      ['What they are', 'A noun carries the meaning and the verb is almost empty. You cannot swap the verb: eine Entscheidung treffen, not machen.',
        [['Wir müssen bald eine Entscheidung treffen.', 'We have to make a decision soon.'], ['Das Thema kam gestern zur Sprache.', 'The topic came up yesterday.']],
        [['Phrase', 'Simple verb', 'Meaning'], ['eine Entscheidung treffen', 'entscheiden', 'decide'], ['Kritik üben an + Dat.', 'kritisieren', 'criticise'], ['in Frage stellen', 'bezweifeln', 'question'], ['zur Verfügung stehen', '–', 'be available'], ['Rücksicht nehmen auf + Akk.', '–', 'show consideration for'], ['Einfluss haben auf + Akk.', 'beeinflussen', 'influence'], ['einen Beitrag leisten zu + Dat.', 'beitragen', 'contribute']]],
      ['stellen or stehen', 'Many phrases come in pairs: one for the action, one for the state.',
        [['Die Stadt stellt den Raum zur Verfügung.', 'The city makes the room available.'], ['Der Raum steht ab Mai zur Verfügung.', 'The room is available from May.']]]
    ] },

    { icon: '📎', title: 'Participles as adjectives', topics: [
      ['Participle I: -end', 'Infinitive + d + adjective ending: something is happening at the same time.',
        [['Die steigenden Preise machen vielen Sorgen.', 'The rising prices worry many people.'], ['Bitte wecken Sie das schlafende Kind nicht.', 'Please do not wake the sleeping child.']]],
      ['Participle II', 'The past participle + adjective ending: something is finished or has been done.',
        [['Die bestellten Bücher sind angekommen.', 'The books ordered have arrived.'], ['Ein gut vorbereitetes Gespräch dauert kürzer.', 'A well-prepared conversation takes less time.']]],
      ['Long phrases before a noun', 'In formal texts, more words can stand between the article and the noun. Read the article and the noun first, then the middle. It means the same as a relative clause.',
        [['Die von der Stadt geplante Brücke wird teurer.', 'The bridge planned by the city is becoming more expensive.']],
        [['Participle', 'Relative clause'], ['die von der Stadt geplante Brücke', 'die Brücke, die von der Stadt geplant wird'], ['die in Berlin lebenden Künstler', 'die Künstler, die in Berlin leben']]]
    ] },

    { icon: '🔑', title: 'Modal verbs: how sure?', topics: [
      ['Degrees of certainty', 'Modal verbs also say how sure you are. The surer the speaker, the stronger the verb.',
        [['Das dürfte kein Problem sein.', 'That should not be a problem.'], ['Er muss den Termin vergessen haben.', 'He must have forgotten the appointment.']],
        [['Modal verb', 'How sure', 'In other words'], ['muss', 'almost certain', 'sicher, bestimmt'], ['müsste', 'very likely', 'höchstwahrscheinlich'], ['dürfte', 'likely', 'wahrscheinlich'], ['könnte, kann', 'possible', 'vielleicht, möglicherweise'], ['kann nicht', 'impossible', 'sicher nicht']]],
      ['sollen and wollen: what people say', 'sollen: other people say so. wollen: people say it about themselves, and you are not convinced.',
        [['Das neue Restaurant soll sehr gut sein.', 'The new restaurant is said to be very good.'], ['Er will davon nichts gewusst haben.', 'He claims not to have known anything about it.']]],
      ['Guessing with werden', 'werden + infinitive, often with wohl, is a guess about the present.',
        [['Sie wird wohl noch im Büro sein.', 'She is probably still at the office.']]]
    ] },

    { icon: '↔', title: 'Word order and details', topics: [
      ['The middle of the sentence', 'A good default: time, reason, manner, place. Known information comes early, new information late.',
        [['Sie ist heute wegen des Wetters mit dem Bus ins Büro gefahren.', 'Because of the weather she went to the office by bus today.']],
        [['wann?', 'warum?', 'wie?', 'wo(hin)?'], ['heute', 'wegen des Wetters', 'mit dem Bus', 'ins Büro']]],
      ['dessen and deren', 'The genitive of the relative pronoun: whose. The noun after it has no article.',
        [['Die Autorin, deren Roman gerade verfilmt wird, lebt in Wien.', 'The author whose novel is being made into a film lives in Vienna.'], ['Ein Kollege, dessen Tochter Medizin studiert, hat mir geholfen.', 'A colleague whose daughter is studying medicine helped me.']]],
      ['Adjectives with a preposition', 'As with verbs, the preposition is fixed.',
        [['Viele Menschen sind von ihrem Auto abhängig.', 'Many people are dependent on their car.'], ['Ich bin mit dem Ergebnis zufrieden.', 'I am satisfied with the result.']],
        [['Adjective', 'Preposition + case', 'Meaning'], ['abhängig', 'von + Dat.', 'dependent on'], ['zufrieden', 'mit + Dat.', 'satisfied with'], ['verantwortlich', 'für + Akk.', 'responsible for'], ['stolz', 'auf + Akk.', 'proud of'], ['überzeugt', 'von + Dat.', 'convinced of'], ['typisch', 'für + Akk.', 'typical of']]],
      ['es as a placeholder', 'es can hold a place for a clause that follows. If the clause comes first, es disappears.',
        [['Es ist wichtig, dass alle mitmachen.', 'It is important that everyone joins in.'], ['Dass alle mitmachen, ist wichtig.', 'That everyone joins in is important.']]]
    ] }
  ];

  GG.guide.grammar = { A1: GG.guide.a1grammar, A2: A2, B1: B1, B2: B2 };
})(window.GG);
