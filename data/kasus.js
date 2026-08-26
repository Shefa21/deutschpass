/* Kasus & Präpositionen. Each item: sentence with ___, four options, the answer,
   and the one rule that decides it. This is the single biggest source of lost
   points in the Goethe Lesen/Schreiben parts, so it gets its own drill.        */
window.GG = window.GG || {}; GG.data = GG.data || {};
GG.data.kasus = [

/* --- Wechselpräpositionen: Wohin? (Akkusativ) vs. Wo? (Dativ) ------------ */
{l:"A2",q:"Ich hänge das Bild an ___ Wand.",opts:["die","der","den","dem"],a:"die",why:"Wohin? Bewegung → Akkusativ (die Wand)."},
{l:"A2",q:"Das Bild hängt an ___ Wand.",opts:["die","der","den","dem"],a:"der",why:"Wo? Position → Dativ (die Wand → der)."},
{l:"A1",q:"Wir gehen in ___ Kino.",opts:["das","dem","der","den"],a:"das",why:"Wohin? → Akkusativ. Meist zu 'ins' verkürzt."},
{l:"A1",q:"Wir sind in ___ Kino.",opts:["das","dem","der","den"],a:"dem",why:"Wo? → Dativ. Meist zu 'im' verkürzt."},
{l:"A2",q:"Stell die Flasche bitte auf ___ Tisch.",opts:["den","dem","der","das"],a:"den",why:"stellen = Bewegung → Akkusativ (der Tisch → den)."},
{l:"A2",q:"Die Flasche steht auf ___ Tisch.",opts:["den","dem","der","das"],a:"dem",why:"stehen = Position → Dativ (der Tisch → dem)."},
{l:"A2",q:"Das Auto parkt vor ___ Haus.",opts:["dem","das","der","den"],a:"dem",why:"Wo? → Dativ (das Haus → dem)."},
{l:"A2",q:"Die Katze liegt unter ___ Tisch.",opts:["dem","den","der","das"],a:"dem",why:"Wo? → Dativ."},
{l:"A2",q:"Ich stelle den Stuhl neben ___ Bett.",opts:["das","dem","den","der"],a:"das",why:"Wohin? → Akkusativ (das Bett bleibt 'das')."},
{l:"B1",q:"Zwischen ___ Häusern liegt ein kleiner Park.",opts:["den","die","der","dem"],a:"den",why:"Wo? → Dativ Plural, immer '-n' am Nomen."},
{l:"A2",q:"Wir fahren ___ Schwimmbad.",opts:["ins","im","zur","in der"],a:"ins",why:"Wohin? in + das = ins."},
{l:"A2",q:"Sie geht ___ Apotheke.",opts:["zur","zum","in dem","bei der"],a:"zur",why:"zu + der = zur (die Apotheke)."},
{l:"A1",q:"Er geht ___ Arzt.",opts:["zum","zur","ins","beim"],a:"zum",why:"zu + dem = zum (der Arzt)."},

/* --- Präpositionen mit festem Kasus ------------------------------------- */
{l:"A1",q:"Ich fahre mit ___ Bus zur Arbeit.",opts:["dem","den","der","das"],a:"dem",why:"mit + Dativ, immer."},
{l:"A1",q:"Nach ___ Arbeit gehe ich schwimmen.",opts:["der","die","dem","den"],a:"der",why:"nach + Dativ (die Arbeit → der)."},
{l:"A2",q:"Seit ___ Jahr wohne ich in Berlin.",opts:["einem","ein","einen","einer"],a:"einem",why:"seit + Dativ (das Jahr → einem)."},
{l:"A2",q:"Ich komme aus ___ Türkei.",opts:["der","die","dem","den"],a:"der",why:"aus + Dativ; Länder mit Artikel behalten ihn."},
{l:"A2",q:"Wir treffen uns bei ___ Freund.",opts:["einem","einen","ein","einer"],a:"einem",why:"bei + Dativ."},
{l:"A1",q:"Das Geschenk ist für ___ Bruder.",opts:["meinen","meinem","mein","meines"],a:"meinen",why:"für + Akkusativ (der Bruder → meinen)."},
{l:"A1",q:"Ich gehe heute ohne ___ Jacke aus dem Haus.",opts:["meine","meiner","meinem","meinen"],a:"meine",why:"ohne + Akkusativ (die Jacke → meine)."},
{l:"A2",q:"Der Bus fährt durch ___ Stadt.",opts:["die","der","dem","den"],a:"die",why:"durch + Akkusativ."},
{l:"A2",q:"Wir sitzen um ___ Tisch herum.",opts:["den","dem","der","das"],a:"den",why:"um + Akkusativ."},
{l:"B1",q:"Er wohnt gegenüber ___ Bahnhof.",opts:["dem","den","der","des"],a:"dem",why:"gegenüber + Dativ."},
{l:"B1",q:"Wegen ___ schlechten Wetters bleiben wir zu Hause.",opts:["des","dem","der","das"],a:"des",why:"wegen + Genitiv (das Wetter → des ...s)."},
{l:"B1",q:"Während ___ Woche arbeite ich sehr viel.",opts:["der","die","dem","des"],a:"der",why:"während + Genitiv (die Woche → der)."},
{l:"B1",q:"Trotz ___ Regens sind wir spazieren gegangen.",opts:["des","dem","der","den"],a:"des",why:"trotz + Genitiv (der Regen → des Regens)."},

/* --- Dativ- und Akkusativobjekte ---------------------------------------- */
{l:"A1",q:"Er hilft ___ Nachbarin beim Einkaufen.",opts:["der","die","den","dem"],a:"der",why:"helfen + Dativ (die Nachbarin → der)."},
{l:"A1",q:"Ich danke ___ für deine Hilfe.",opts:["dir","dich","dein","du"],a:"dir",why:"danken + Dativ."},
{l:"A2",q:"Das Buch gehört ___ Lehrer.",opts:["dem","den","der","des"],a:"dem",why:"gehören + Dativ."},
{l:"A1",q:"Wie geht es ___?",opts:["dir","dich","du","deiner"],a:"dir",why:"Es geht + Dativ. Feste Wendung."},
{l:"A2",q:"Ich gratuliere ___ zum Geburtstag!",opts:["dir","dich","du","deinem"],a:"dir",why:"gratulieren + Dativ."},
{l:"A1",q:"Ich gebe ___ Kind einen Apfel.",opts:["dem","das","den","der"],a:"dem",why:"geben: Person im Dativ, Sache im Akkusativ."},
{l:"A2",q:"Sie zeigt ___ Touristen den Weg.",opts:["dem","den","der","des"],a:"dem",why:"zeigen: Person im Dativ (der Tourist → dem Touristen)."},
{l:"A1",q:"Kannst du ___ bitte helfen?",opts:["mir","mich","meiner","ich"],a:"mir",why:"helfen + Dativ."},
{l:"A1",q:"Ich habe heute ___ Hunger.",opts:["keinen","kein","keine","keinem"],a:"keinen",why:"Akkusativobjekt (der Hunger → keinen)."},
{l:"B1",q:"Er bittet ___ Chef um einen freien Tag.",opts:["den","dem","der","des"],a:"den",why:"jemanden bitten um etwas: Person im Akkusativ."},
{l:"A2",q:"Bitte antworte ___ schnell auf meine Frage.",opts:["mir","mich","meiner","ich"],a:"mir",why:"antworten + Dativ."},

/* --- Verben mit fester Präposition (Präposition raten) ------------------ */
{l:"A2",q:"Ich warte schon zehn Minuten ___ den Bus.",opts:["auf","für","an","über"],a:"auf",why:"warten auf + Akkusativ."},
{l:"A2",q:"Sie interessiert sich ___ Musik.",opts:["für","an","auf","über"],a:"für",why:"sich interessieren für + Akkusativ."},
{l:"A2",q:"Ich freue mich schon ___ das Wochenende.",opts:["auf","über","für","an"],a:"auf",why:"sich freuen auf = Vorfreude (Zukunft)."},
{l:"A2",q:"Er hat sich sehr ___ das Geschenk gefreut.",opts:["über","auf","für","an"],a:"über",why:"sich freuen über = etwas, das schon passiert ist."},
{l:"A2",q:"Ich denke oft ___ meine Familie.",opts:["an","über","auf","für"],a:"an",why:"denken an + Akkusativ."},
{l:"B1",q:"Wir sprechen morgen ___ die Prüfung.",opts:["über","von","auf","an"],a:"über",why:"sprechen über + Akkusativ."},
{l:"A2",q:"Meine Schwester hat Angst ___ Hunden.",opts:["vor","über","auf","für"],a:"vor",why:"Angst haben vor + Dativ."},
{l:"B1",q:"Ich bin ___ meinem neuen Job sehr zufrieden.",opts:["mit","über","von","auf"],a:"mit",why:"zufrieden sein mit + Dativ."},
{l:"B1",q:"Sie kümmert sich ___ die Kinder.",opts:["um","für","auf","über"],a:"um",why:"sich kümmern um + Akkusativ."},
{l:"B1",q:"Ich bedanke mich ___ Ihre schnelle Antwort.",opts:["für","über","um","auf"],a:"für",why:"sich bedanken für + Akkusativ."},
{l:"B1",q:"Das hängt ___ dem Wetter ab.",opts:["von","auf","an","über"],a:"von",why:"abhängen von + Dativ."},
{l:"B1",q:"Ich bewerbe mich ___ die freie Stelle.",opts:["um","für","auf","an"],a:"um",why:"sich bewerben um + Akkusativ."},
{l:"B1",q:"Er beschwert sich ___ den Lärm im Haus.",opts:["über","von","auf","für"],a:"über",why:"sich beschweren über + Akkusativ."},
{l:"B1",q:"Sie träumt ___ einer langen Reise.",opts:["von","über","auf","an"],a:"von",why:"träumen von + Dativ."},
{l:"B1",q:"Wir haben uns schnell ___ das Klima gewöhnt.",opts:["an","auf","über","für"],a:"an",why:"sich gewöhnen an + Akkusativ."},
{l:"B1",q:"Vielen Dank ___ die Einladung!",opts:["für","über","um","auf"],a:"für",why:"Dank für + Akkusativ."},

/* --- Konnektoren & Wortstellung ----------------------------------------- */
{l:"A2",q:"Ich bleibe zu Hause, ___ ich krank bin.",opts:["weil","denn","deshalb","trotzdem"],a:"weil",why:"weil = Nebensatz, Verb ans Ende."},
{l:"A2",q:"Ich war krank, ___ bin ich zu Hause geblieben.",opts:["deshalb","weil","obwohl","dass"],a:"deshalb",why:"deshalb steht auf Position 1, das Verb folgt sofort."},
{l:"B1",q:"___ es geregnet hat, sind wir spazieren gegangen.",opts:["Obwohl","Weil","Damit","Wenn"],a:"Obwohl",why:"Obwohl = Gegensatz, Verb ans Ende."},
{l:"B1",q:"Ich lerne jeden Tag, ___ ich die Prüfung bestehe.",opts:["damit","weil","obwohl","trotzdem"],a:"damit",why:"damit = Ziel/Absicht, Verb ans Ende."},
{l:"B1",q:"Ruf mich an, ___ du angekommen bist.",opts:["wenn","als","damit","dass"],a:"wenn",why:"wenn = wiederholt oder in der Zukunft; als nur einmal in der Vergangenheit."},
{l:"B1",q:"___ ich ein Kind war, wohnten wir auf dem Land.",opts:["Als","Wenn","Wann","Ob"],a:"Als",why:"als = einmalige Situation in der Vergangenheit."},

/* --- B2: Passiv, Konjunktiv, Nominalstil, feste Wendungen --------------- */
{l:"B2",q:"Der Antrag ___ bis Freitag bearbeitet.",opts:["wird","werdet","worden","wurde sein"],a:"wird",why:"Passiv Präsens: werden + Partizip II."},
{l:"B2",q:"Die Ergebnisse sind gestern veröffentlicht ___.",opts:["worden","geworden","werden","wurden"],a:"worden",why:"Passiv Perfekt endet auf 'worden', nie auf 'geworden'."},
{l:"B2",q:"Das Problem muss sofort gelöst ___.",opts:["werden","worden","wird","sein"],a:"werden",why:"Modalverb + Passiv: Infinitiv 'werden' am Satzende."},
{l:"B2",q:"Wenn ich mehr Zeit hätte, ___ ich den Kurs machen.",opts:["würde","werde","wurde","hätte"],a:"würde",why:"Konjunktiv II irreal: hätte ... würde + Infinitiv."},
{l:"B2",q:"An deiner Stelle ___ ich das Angebot annehmen.",opts:["würde","werde","wäre","hätte"],a:"würde",why:"Ratschlag im Konjunktiv II."},
{l:"B2",q:"Er tut so, ___ er alles wüsste.",opts:["als ob","als wenn nicht","wie wenn dass","damit"],a:"als ob",why:"als ob + Konjunktiv II für einen irrealen Vergleich."},
{l:"B2",q:"___ des schlechten Wetters wurde das Spiel abgesagt.",opts:["Aufgrund","Wegen dem","Trotz des","Dank dem"],a:"Aufgrund",why:"aufgrund + Genitiv, typischer Nominalstil in Sachtexten."},
{l:"B2",q:"Die Firma hat den Vertrag gekündigt, ___ die Preise gestiegen waren.",opts:["nachdem","seitdem nicht","bevor dass","damit"],a:"nachdem",why:"nachdem = vorzeitig; Plusquamperfekt im Nebensatz."},
{l:"B2",q:"___ er sich sehr angestrengt hat, hat er die Prüfung nicht bestanden.",opts:["Obwohl","Weil","Indem","Sodass"],a:"Obwohl",why:"Obwohl leitet den Gegensatz ein."},
{l:"B2",q:"Man verbessert sein Deutsch, ___ man täglich liest.",opts:["indem","damit","obwohl","sodass"],a:"indem",why:"indem nennt die Methode: Wodurch? Auf welche Weise?"},
{l:"B2",q:"Es besteht kein Zweifel ___ seiner Qualifikation.",opts:["an","über","von","für"],a:"an",why:"Zweifel an + Dativ."},
{l:"B2",q:"Die Kosten belaufen sich ___ etwa 3000 Euro.",opts:["auf","in","zu","bei"],a:"auf",why:"sich belaufen auf + Akkusativ."},
{l:"B2",q:"Der Erfolg ist ___ seinen Einsatz zurückzuführen.",opts:["auf","an","für","über"],a:"auf",why:"zurückführen auf + Akkusativ."},
{l:"B2",q:"Ich gehe davon aus, ___ die Lieferung morgen kommt.",opts:["dass","ob","damit","als"],a:"dass",why:"davon ausgehen, dass ... — feste Wendung mit Präpositionaladverb."},
{l:"B2",q:"Sie legt großen Wert ___ Pünktlichkeit.",opts:["auf","an","über","für"],a:"auf",why:"Wert legen auf + Akkusativ."}
];
