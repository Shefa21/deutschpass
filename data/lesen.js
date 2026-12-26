/* LESEN - original practice texts written in the shape of each Goethe exam part.
   These are not reprints of past papers (those are the Goethe-Institut's
   copyright); they follow the same formats so the drill transfers.
   Schema: l level | teil part | typ label | quelle text type | text | fragen[] */
window.GG = window.GG || {}; GG.data = GG.data || {};
GG.data.lesen = [

/* ========================= A1 ========================================== */
{l:"A1",teil:"Teil 1",typ:"Richtig / Falsch",quelle:"E-Mail",
 text:"Hallo Tom,\n\nwie geht es dir? Ich komme am Samstag nach Berlin. Mein Zug kommt um 15 Uhr am Hauptbahnhof an. Kannst du mich abholen?\n\nIch bleibe drei Tage. Am Sonntag möchte ich gern ins Museum gehen. Hast du Zeit? Am Montag muss ich leider wieder arbeiten.\n\nViele Grüße\nAnna",
 fragen:[
  {q:"Anna kommt am Samstag nach Berlin.",opts:["Richtig","Falsch"],a:"Richtig",why:"\"Ich komme am Samstag nach Berlin.\""},
  {q:"Der Zug kommt um fünf Uhr an.",opts:["Richtig","Falsch"],a:"Falsch",why:"Der Zug kommt um 15 Uhr an, also um drei Uhr nachmittags."},
  {q:"Anna bleibt eine Woche.",opts:["Richtig","Falsch"],a:"Falsch",why:"Sie bleibt drei Tage."},
  {q:"Anna möchte ins Museum gehen.",opts:["Richtig","Falsch"],a:"Richtig",why:"\"Am Sonntag möchte ich gern ins Museum gehen.\""},
  {q:"Am Montag hat Anna frei.",opts:["Richtig","Falsch"],a:"Falsch",why:"Am Montag muss sie wieder arbeiten."}
 ]},

{l:"A1",teil:"Teil 2",typ:"Anzeigen",quelle:"Zwei Anzeigen",
 text:"Sie möchten am Wochenende Deutsch lernen.\n\n— a —\nSPRACHSCHULE AKTIV\nDeutschkurse für Anfänger\nMontag bis Freitag, 18:00 - 20:00 Uhr\n80 Euro pro Monat\n\n— b —\nDEUTSCH AM SAMSTAG\nIntensivkurs A1\njeden Samstag, 10:00 - 16:00 Uhr\n95 Euro pro Monat",
 fragen:[
  {q:"Welche Anzeige passt?",opts:["Anzeige a","Anzeige b"],a:"Anzeige b",why:"Nur Anzeige b bietet den Kurs am Wochenende an (samstags)."}
 ]},

{l:"A1",id:"a1-zimmer",teil:"Teil 2",typ:"Anzeigen",quelle:"Zwei Anzeigen",
 text:"Sie suchen ein Zimmer für zwei Nächte in der Stadt.\n\n— a —\nHOTEL SONNE\nZimmer ab 45 Euro pro Nacht\ndirekt am Bahnhof\nauch für eine Nacht\n\n— b —\nWG-ZIMMER\n350 Euro pro Monat\nMindestmietzeit: 6 Monate\nruhige Lage",
 fragen:[
  {q:"Welche Anzeige passt?",opts:["Anzeige a","Anzeige b"],a:"Anzeige a",why:"Sie brauchen nur zwei Nächte. Anzeige b verlangt mindestens sechs Monate."}
 ]},

{l:"A1",teil:"Teil 3",typ:"Richtig / Falsch",quelle:"Schilder und Notizen",
 text:"— An der Bäckerei —\nÖffnungszeiten:\nMo - Fr  6:00 - 18:00\nSa       6:00 - 12:00\nSonntag geschlossen\n\n— Am Aufzug —\nAufzug außer Betrieb.\nBitte benutzen Sie die Treppe.\n\n— Notiz in der Küche —\nDie Milch ist alle.\nBitte kauf welche!  Papa",
 fragen:[
  {q:"Am Sonntag kann man Brot kaufen.",opts:["Richtig","Falsch"],a:"Falsch",why:"\"Sonntag geschlossen.\""},
  {q:"Am Samstag ist die Bäckerei nur vormittags offen.",opts:["Richtig","Falsch"],a:"Richtig",why:"Samstags von 6:00 bis 12:00 Uhr."},
  {q:"Man kann den Aufzug benutzen.",opts:["Richtig","Falsch"],a:"Falsch",why:"\"Aufzug außer Betrieb\" heißt: er funktioniert nicht."},
  {q:"Jemand soll Milch kaufen.",opts:["Richtig","Falsch"],a:"Richtig",why:"\"Die Milch ist alle. Bitte kauf welche!\""}
 ]},

/* ========================= A2 ========================================== */
{l:"A2",teil:"Teil 1",typ:"Multiple Choice",quelle:"E-Mail",
 text:"Liebe Sonja,\n\nendlich habe ich eine neue Wohnung gefunden! Sie liegt im dritten Stock und hat leider keinen Aufzug, aber dafür einen großen Balkon. Die Miete ist mit 620 Euro etwas teurer als meine alte Wohnung, dafür ist sie viel heller.\n\nDer Umzug ist am 15. April. Ein paar Freunde helfen mir schon, aber wir brauchen noch jemanden mit einem Auto. Kennst du vielleicht jemanden?\n\nAm Abend gibt es dann Pizza für alle Helfer.\n\nLiebe Grüße\nMarkus",
 fragen:[
  {q:"Was ist ein Nachteil der neuen Wohnung?",opts:["Es gibt keinen Aufzug.","Sie ist sehr dunkel.","Sie hat keinen Balkon."],a:"Es gibt keinen Aufzug.",why:"\"im dritten Stock und hat leider keinen Aufzug\". Der Balkon und das Licht sind Vorteile."},
  {q:"Was sagt Markus über die Miete?",opts:["Sie ist billiger als vorher.","Sie ist etwas höher als vorher.","Sie ist genauso hoch wie vorher."],a:"Sie ist etwas höher als vorher.",why:"\"etwas teurer als meine alte Wohnung\"."},
  {q:"Was braucht Markus noch?",opts:["Geld für die Miete","eine Person mit Auto","Möbel für den Balkon"],a:"eine Person mit Auto",why:"\"wir brauchen noch jemanden mit einem Auto\"."},
  {q:"Was bekommen die Helfer?",opts:["Geld","Pizza","nichts"],a:"Pizza",why:"\"Am Abend gibt es dann Pizza für alle Helfer.\""}
 ]},

{l:"A2",teil:"Teil 2",typ:"Zuordnung",quelle:"Kleinanzeigen",
 text:"— A —\nFAHRRADWERKSTATT LENK\nReparaturen aller Art\nMo - Fr 9 - 18 Uhr\n\n— B —\nSPORTVEREIN BLAU-WEISS\nNeue Mitglieder willkommen!\nFußball, Schwimmen, Volleyball\n\n— C —\nNACHHILFE MATHEMATIK\nStudentin, 15 Euro pro Stunde\nauch online möglich\n\n— D —\nGEBRAUCHTE MÖBEL\nTisch, Stühle, Schrank\ngünstig abzugeben\n\n— E —\nHUNDEBETREUUNG\nIch gehe mit Ihrem Hund spazieren\nauch am Wochenende",
 fragen:[
  {q:"Ihr Sohn hat schlechte Noten in Mathe.",opts:["A","B","C","D","E"],a:"C",why:"Nachhilfe in Mathematik."},
  {q:"Sie ziehen um und Ihre Wohnung ist noch leer.",opts:["A","B","C","D","E"],a:"D",why:"Gebrauchte Möbel günstig abzugeben."},
  {q:"Ihr Fahrrad hat einen platten Reifen.",opts:["A","B","C","D","E"],a:"A",why:"Fahrradwerkstatt, Reparaturen aller Art."},
  {q:"Sie fahren in den Urlaub, aber Ihr Hund bleibt zu Hause.",opts:["A","B","C","D","E"],a:"E",why:"Hundebetreuung, auch am Wochenende."},
  {q:"Sie möchten in Ihrer Freizeit Sport machen und Leute kennenlernen.",opts:["A","B","C","D","E"],a:"B",why:"Sportverein sucht neue Mitglieder."}
 ]},

{l:"A2",teil:"Teil 3",typ:"Richtig / Falsch",quelle:"Kurze Mitteilungen",
 text:"— Aushang im Treppenhaus —\nLiebe Nachbarn,\nam Dienstag, den 8. Mai, wird von 8 bis 16 Uhr das Wasser abgestellt.\nGrund: Reparatur der Leitungen.\nBitte füllen Sie vorher Wasser ab.\nIhre Hausverwaltung\n\n— E-Mail von der Volkshochschule —\nSehr geehrte Frau Kaya,\nleider müssen wir Ihren Kochkurs am Donnerstag absagen, da die Kursleiterin krank ist. Der Kurs wird nächste Woche nachgeholt. Eine Rückzahlung ist nicht nötig.",
 fragen:[
  {q:"Am Dienstag gibt es den ganzen Tag kein Wasser.",opts:["Richtig","Falsch"],a:"Falsch",why:"Nur von 8 bis 16 Uhr, nicht den ganzen Tag."},
  {q:"Die Nachbarn sollen vorher Wasser abfüllen.",opts:["Richtig","Falsch"],a:"Richtig",why:"\"Bitte füllen Sie vorher Wasser ab.\""},
  {q:"Der Kochkurs fällt aus, weil zu wenige Personen angemeldet sind.",opts:["Richtig","Falsch"],a:"Falsch",why:"Der Grund ist, dass die Kursleiterin krank ist."},
  {q:"Frau Kaya bekommt ihr Geld zurück.",opts:["Richtig","Falsch"],a:"Falsch",why:"Der Kurs wird nachgeholt, \"eine Rückzahlung ist nicht nötig\"."}
 ]},

{l:"A2",id:"a2-eismann",teil:"Teil 1",typ:"Multiple Choice",quelle:"Zeitungstext",
 text:"Der Eismann mit dem Fahrrad\n\nPaolo Ricci ist 29 und kommt aus Bologna. Vor vier Jahren ist er nach Bremen gezogen, weil seine Freundin dort studiert. Zuerst hat er in einem Hotel gearbeitet. \"Die Arbeit war in Ordnung, aber ich war immer drinnen\", sagt er.\n\nDann hatte er eine Idee: Er hat ein altes Lastenrad gekauft und selbst umgebaut. Jetzt fährt er damit von April bis Oktober durch die Parks und verkauft Eis. Das Eis macht er jeden Morgen selbst, nach einem Rezept von seinem Großvater. Es gibt immer nur vier Sorten, aber jeden Tag andere.\n\nBei Regen bleibt Paolo zu Hause. Und im Winter? \"Da verkaufe ich nichts\", lacht er. \"Da arbeite ich in einer Skischule in Österreich.\"",
 fragen:[
  {q:"Warum ist Paolo nach Bremen gekommen?",opts:["Er wollte dort studieren.", "Seine Freundin lebt dort.", "Er hat dort eine Stelle in einem Hotel gesucht."],a:"Seine Freundin lebt dort.",why:"\"weil seine Freundin dort studiert\". Er selbst studiert nicht."},
  {q:"Was hat ihm an der Arbeit im Hotel nicht gefallen?",opts:["Er war nie draußen.", "Er hat zu wenig verdient.", "Die Kollegen waren unfreundlich."],a:"Er war nie draußen.",why:"\"ich war immer drinnen\", also nie draußen."},
  {q:"Was ist an Paolos Eis besonders?",opts:["Es gibt sehr viele Sorten.", "Es kommt aus Italien.", "Die Sorten sind jeden Tag anders."],a:"Die Sorten sind jeden Tag anders.",why:"\"immer nur vier Sorten, aber jeden Tag andere\"."},
  {q:"Wann verkauft Paolo kein Eis?",opts:["am Wochenende", "wenn es regnet", "am Vormittag"],a:"wenn es regnet",why:"\"Bei Regen bleibt Paolo zu Hause.\""},
  {q:"Was macht Paolo im Winter?",opts:["Er arbeitet an einem anderen Ort.", "Er macht Urlaub.", "Er baut Fahrräder."],a:"Er arbeitet an einem anderen Ort.",why:"Er arbeitet in einer Skischule in Österreich."}
 ]},

{l:"A2",id:"a2-kaufhaus",teil:"Teil 2",typ:"Multiple Choice",quelle:"Informationstafel",
 text:"KAUFHAUS LINDEN: Wo finden Sie was?\n\n4. Stock: Restaurant mit Dachterrasse, Kundentoiletten, Friseur\n3. Stock: Möbel, Lampen, Teppiche, Bettwäsche\n2. Stock: Herrenkleidung, Sportkleidung, Schuhe, Koffer und Taschen\n1. Stock: Damenkleidung, Kinderkleidung, Spielzeug\nErdgeschoss: Uhren und Schmuck, Parfüm, Zeitungen, Schreibwaren, Information\nUntergeschoss: Lebensmittel, Geschirr und Töpfe, Schlüsseldienst",
 fragen:[
  {q:"Sie brauchen eine neue Pfanne. Wohin gehen Sie?",opts:["3. Stock", "Untergeschoss", "anderer Stock"],a:"Untergeschoss",why:"Eine Pfanne gehört zu \"Geschirr und Töpfe\"."},
  {q:"Ihre Nichte wird fünf. Sie möchten ihr eine Puppe kaufen.",opts:["1. Stock", "Erdgeschoss", "anderer Stock"],a:"1. Stock",why:"Eine Puppe ist ein Spielzeug."},
  {q:"Sie fahren in Urlaub, und Ihr Koffer ist kaputt.",opts:["1. Stock", "3. Stock", "anderer Stock"],a:"anderer Stock",why:"Koffer gibt es im 2. Stock."},
  {q:"Sie möchten sich die Haare schneiden lassen.",opts:["4. Stock", "Untergeschoss", "anderer Stock"],a:"4. Stock",why:"Der Friseur ist im 4. Stock."},
  {q:"Sie suchen eine Glückwunschkarte und einen Stift.",opts:["1. Stock", "Erdgeschoss", "anderer Stock"],a:"Erdgeschoss",why:"Karten und Stifte sind \"Schreibwaren\"."}
 ]},

{l:"A2",id:"a2-ausbildung",teil:"Teil 3",typ:"Multiple Choice",quelle:"E-Mail",
 text:"Liebe Irina,\n\nentschuldige, dass ich so lange nicht geschrieben habe! Vor drei Wochen habe ich meine Ausbildung zur Krankenpflegerin angefangen, und ich bin jeden Abend furchtbar müde. Aber ich bin auch glücklich, denn genau das wollte ich machen.\n\nAm Montag und Dienstag habe ich Unterricht in der Schule. An den anderen Tagen arbeite ich im Krankenhaus. Die Kolleginnen helfen mir viel. Nur das frühe Aufstehen ist schlimm: Um sechs Uhr muss ich schon da sein!\n\nIn deiner Mail hast du gefragt, ob ich zu deiner Hochzeit komme. Natürlich! Ich habe mir den Freitag schon freigenommen und fahre mit dem Zug. Kannst du mir ein günstiges Hotel empfehlen? Dein Sofa ist sicher schon voll mit Verwandten.\n\nIch freue mich sehr!\nDeine Olga",
 fragen:[
  {q:"Warum hat Olga lange nicht geschrieben?",opts:["Sie war krank.", "Sie hat eine Ausbildung begonnen.", "Sie war im Urlaub."],a:"Sie hat eine Ausbildung begonnen.",why:"\"Vor drei Wochen habe ich meine Ausbildung ... angefangen, und ich bin jeden Abend furchtbar müde.\""},
  {q:"Wie oft ist Olga in der Schule?",opts:["jeden Vormittag", "an zwei Tagen pro Woche", "an drei Tagen pro Woche"],a:"an zwei Tagen pro Woche",why:"Montag und Dienstag, das sind zwei Tage."},
  {q:"Was findet Olga schwierig?",opts:["Die Arbeit beginnt sehr früh.", "Die Kolleginnen sind nicht nett.", "Der Unterricht ist langweilig."],a:"Die Arbeit beginnt sehr früh.",why:"\"Nur das frühe Aufstehen ist schlimm\"."},
  {q:"Olga fährt zu Irina, weil Irina …",opts:["Geburtstag hat.", "umzieht.", "heiratet."],a:"heiratet.",why:"\"ob ich zu deiner Hochzeit komme\". Bei einer Hochzeit heiratet jemand."},
  {q:"Olga bittet Irina um …",opts:["einen Tipp für ein Hotel.", "einen Platz auf dem Sofa.", "Hilfe bei der Fahrkarte."],a:"einen Tipp für ein Hotel.",why:"\"Kannst du mir ein günstiges Hotel empfehlen?\""}
 ]},

{l:"A2",id:"a2-anzeigen",teil:"Teil 4",typ:"Zuordnung",quelle:"Anzeigen im Internet",
 text:"— A —\nwww.rad-und-see.example\nFahrräder für Groß und Klein ausleihen, 12 Euro pro Tag. Auch Kindersitze.\n\n— B —\nwww.kochen-mit-ida.example\nItalienisch kochen an einem Abend. Kurse immer freitags, 18 bis 22 Uhr.\n\n— C —\nwww.umzug-billig.example\nTransporter mieten: ab 29 Euro am Tag. Sie fahren selbst!\n\n— D —\nwww.tierfreunde-nord.example\nKatzen und Hunde suchen ein Zuhause. Besuch nach Anmeldung.\n\n— E —\nwww.sprachtandem.example\nDu sprichst Spanisch und lernst Deutsch? Finde kostenlos einen Partner!",
 fragen:[
  {q:"Mario möchte mit Deutschen sprechen, hat aber kein Geld für einen Kurs.",opts:["A", "B", "C", "D", "E", "keine"],a:"E",why:"\"Finde kostenlos einen Partner!\""},
  {q:"Familie Schulz braucht für den Ausflug am Sonntag vier Fahrräder.",opts:["A", "B", "C", "D", "E", "keine"],a:"A",why:"Fahrräder \"für Groß und Klein\" zum Ausleihen."},
  {q:"Tanja zieht um. Sie hat keinen Führerschein und sucht eine Firma, die alles macht.",opts:["A", "B", "C", "D", "E", "keine"],a:"keine",why:"Anzeige C passt nicht: Dort muss man selbst fahren."},
  {q:"Ben möchte eine Katze haben.",opts:["A", "B", "C", "D", "E", "keine"],a:"D",why:"Katzen und Hunde \"suchen ein Zuhause\"."},
  {q:"Frau Yildiz arbeitet bis 17 Uhr und möchte neue Rezepte lernen.",opts:["A", "B", "C", "D", "E", "keine"],a:"B",why:"Der Kochkurs beginnt um 18 Uhr."}
 ]},

/* ========================= B1 ========================================== */
{l:"B1",teil:"Teil 1",typ:"Richtig / Falsch",quelle:"Blogeintrag",
 text:"Seit einem Jahr lebe ich ohne Auto — und ehrlich gesagt vermisse ich es kaum.\n\nAngefangen hat alles mit einer Reparatur, die teurer gewesen wäre als der Wert des Wagens. Ich habe ihn also verkauft und mir gesagt: Ich probiere drei Monate lang das Fahrrad aus. Aus den drei Monaten ist inzwischen ein Jahr geworden.\n\nNatürlich gibt es Tage, an denen ich im Regen stehe und schlecht gelaunt bin. Der größte Vorteil war für mich aber nicht das gesparte Geld, sondern die Zeit: Ich bewege mich täglich eine Stunde, ohne extra ins Fitnessstudio zu gehen.\n\nWas ich niemandem empfehlen würde: den Umstieg mitten im Winter zu starten. Fangt im Frühling an, dann gewöhnt ihr euch leichter daran.",
 fragen:[
  {q:"Der Autor hat sein Auto verkauft, weil eine Reparatur zu teuer war.",opts:["Richtig","Falsch"],a:"Richtig",why:"\"eine Reparatur, die teurer gewesen wäre als der Wert des Wagens\"."},
  {q:"Er wollte von Anfang an dauerhaft ohne Auto leben.",opts:["Richtig","Falsch"],a:"Falsch",why:"Er wollte es zuerst nur drei Monate ausprobieren."},
  {q:"Er ärgert sich nie über das Fahrradfahren.",opts:["Richtig","Falsch"],a:"Falsch",why:"\"es gibt Tage, an denen ich im Regen stehe und schlecht gelaunt bin\"."},
  {q:"Für ihn war das gesparte Geld der wichtigste Vorteil.",opts:["Richtig","Falsch"],a:"Falsch",why:"Der größte Vorteil war die Zeit bzw. die Bewegung, \"nicht das gesparte Geld\"."},
  {q:"Er rät dazu, im Frühling mit dem Umstieg zu beginnen.",opts:["Richtig","Falsch"],a:"Richtig",why:"\"Fangt im Frühling an, dann gewöhnt ihr euch leichter daran.\""}
 ]},

{l:"B1",teil:"Teil 2",typ:"Multiple Choice",quelle:"Zeitungstext",
 text:"HAUSAUFGABEN AUF DEM PRÜFSTAND\n\nAn einer Gesamtschule in Bremen wurde zwei Jahre lang ein ungewöhnliches Modell getestet: Statt klassischer Hausaufgaben bekamen die Schülerinnen und Schüler am Ende jedes Schultages eine feste Lernstunde, die in der Schule stattfand und von Lehrkräften begleitet wurde.\n\nDie Ergebnisse überraschten selbst die Schulleitung. Die Noten verbesserten sich zwar nur leicht, doch der Unterschied zwischen starken und schwachen Schülern wurde deutlich kleiner. \"Kinder, deren Eltern zu Hause nicht helfen können, waren vorher klar im Nachteil\", erklärt Schulleiterin Petra Ohlsen. \"Diesen Nachteil haben wir fast vollständig ausgeglichen.\"\n\nKritik kam von einigen Eltern, die befürchteten, ihre Kinder würden zu Hause das selbstständige Arbeiten verlernen. Die Schule reagierte darauf mit einem Kompromiss: Ab der neunten Klasse gibt es wieder Aufgaben für zu Hause, allerdings deutlich weniger als früher.",
 fragen:[
  {q:"Was war das Besondere an dem Modell?",opts:["Die Schüler bekamen gar keine Aufgaben mehr.","Die Aufgaben wurden in der Schule mit Begleitung erledigt.","Die Eltern mussten die Aufgaben kontrollieren."],a:"Die Aufgaben wurden in der Schule mit Begleitung erledigt.",why:"\"eine feste Lernstunde, die in der Schule stattfand und von Lehrkräften begleitet wurde\"."},
  {q:"Welches Ergebnis war am deutlichsten?",opts:["Die Noten wurden insgesamt sehr viel besser.","Der Abstand zwischen starken und schwachen Schülern sank.","Die Schüler brauchten weniger Zeit zum Lernen."],a:"Der Abstand zwischen starken und schwachen Schülern sank.",why:"Die Noten verbesserten sich \"nur leicht\", der Unterschied wurde \"deutlich kleiner\"."},
  {q:"Was befürchteten einige Eltern?",opts:["dass ihre Kinder zu wenig Freizeit haben","dass ihre Kinder nicht mehr selbstständig arbeiten lernen","dass die Lehrer überfordert sind"],a:"dass ihre Kinder nicht mehr selbstständig arbeiten lernen",why:"\"ihre Kinder würden zu Hause das selbstständige Arbeiten verlernen\"."},
  {q:"Wie reagierte die Schule auf die Kritik?",opts:["Sie beendete das Modell komplett.","Sie führte ab Klasse neun wieder weniger Hausaufgaben ein.","Sie änderte nichts."],a:"Sie führte ab Klasse neun wieder weniger Hausaufgaben ein.",why:"\"Ab der neunten Klasse gibt es wieder Aufgaben für zu Hause, allerdings deutlich weniger\"."}
 ]},

{l:"B1",teil:"Teil 3",typ:"Zuordnung",quelle:"Anzeigen",
 text:"— A —\nSTADTBIBLIOTHEK\nLesekreis für Erwachsene\njeden zweiten Mittwoch, 19 Uhr\nkostenlos, ohne Anmeldung\n\n— B —\nREPAIR-CAFÉ\nWir reparieren mit Ihnen gemeinsam\nElektrogeräte, Kleidung, Fahrräder\nsamstags 14 - 18 Uhr\n\n— C —\nSPRACHTANDEM GESUCHT\nIch spreche Spanisch, lerne Deutsch\nTreffen im Café, 1x pro Woche\n\n— D —\nUMZUGSHILFE\nZwei starke Studenten\n15 Euro/Stunde, auch kurzfristig\n\n— E —\nKINDERBETREUUNG AM NACHMITTAG\nErfahrene Erzieherin\nMo - Do ab 14 Uhr\n\n— F —\nVOLKSHOCHSCHULE\nExcel für Anfänger\n6 Abende, 90 Euro\nAnmeldung erforderlich",
 fragen:[
  {q:"Ihre Kaffeemaschine ist kaputt und Sie wollen sie nicht wegwerfen.",opts:["A","B","C","D","E","F"],a:"B",why:"Repair-Café repariert Elektrogeräte gemeinsam mit Ihnen."},
  {q:"Sie brauchen für Ihren Job bessere Computerkenntnisse.",opts:["A","B","C","D","E","F"],a:"F",why:"Volkshochschule: Excel für Anfänger."},
  {q:"Sie möchten Ihr Deutsch im Gespräch verbessern und dafür Ihre Muttersprache anbieten.",opts:["A","B","C","D","E","F"],a:"C",why:"Ein Sprachtandem ist genau dieser Tausch."},
  {q:"Sie lesen gern und möchten sich mit anderen über Bücher unterhalten.",opts:["A","B","C","D","E","F"],a:"A",why:"Lesekreis für Erwachsene in der Stadtbibliothek."},
  {q:"Sie arbeiten bis 17 Uhr, Ihr Kind hat aber um 13 Uhr Schulschluss.",opts:["A","B","C","D","E","F"],a:"E",why:"Kinderbetreuung am Nachmittag ab 14 Uhr."}
 ]},

{l:"B1",teil:"Teil 4",typ:"Dafür / Dagegen",quelle:"Leserbriefe",
 text:"Thema der Woche: Soll das Handy in der Schule verboten werden?\n\nLENA, 34: \"Ich unterrichte seit zehn Jahren. Seit wir die Geräte einsammeln, reden die Kinder in der Pause wieder miteinander. Das ist kein Zufall.\"\n\nDAVID, 19: \"Ein Verbot löst gar nichts. Wir müssen lernen, mit dem Gerät umzugehen — und das lernt man nicht, wenn man es einfach wegnimmt.\"\n\nMARIA, 52: \"Meine Tochter ist chronisch krank. Ich muss sie im Notfall erreichen können. Ein komplettes Verbot kommt für mich nicht infrage.\"\n\nJONAS, 28: \"In meiner Schulzeit gab es noch keine Smartphones, und wir haben trotzdem gelernt. Die Geräte gehören schlicht nicht in den Unterricht.\"\n\nSAHRA, 41: \"Warum immer nur verbieten? An der Schule meines Sohnes werden Handys im Unterricht gezielt eingesetzt, etwa zum Recherchieren. Das funktioniert gut.\"",
 fragen:[
  {q:"Lena ist ...",opts:["dafür","dagegen"],a:"dafür",why:"Sie beschreibt das Einsammeln als klaren Gewinn für das Miteinander."},
  {q:"David ist ...",opts:["dafür","dagegen"],a:"dagegen",why:"\"Ein Verbot löst gar nichts.\" Er will Umgang lernen statt wegnehmen."},
  {q:"Maria ist ...",opts:["dafür","dagegen"],a:"dagegen",why:"Sie muss ihre kranke Tochter erreichen können: \"Ein komplettes Verbot kommt für mich nicht infrage.\""},
  {q:"Jonas ist ...",opts:["dafür","dagegen"],a:"dafür",why:"\"Die Geräte gehören schlicht nicht in den Unterricht.\""},
  {q:"Sahra ist ...",opts:["dafür","dagegen"],a:"dagegen",why:"Sie nennt den gezielten Einsatz im Unterricht als funktionierende Alternative zum Verbot."}
 ]},

{l:"B1",teil:"Teil 5",typ:"Multiple Choice",quelle:"Hausordnung",
 text:"HAUSORDNUNG — AUSZUG\n\n§3 Ruhezeiten\nVon 22:00 bis 7:00 Uhr sowie sonntags ganztägig ist die Zimmerlautstärke einzuhalten. Feiern sind der Hausverwaltung spätestens drei Tage vorher anzuzeigen.\n\n§4 Waschküche\nDie Waschküche steht werktags von 7:00 bis 21:00 Uhr zur Verfügung. Jede Partei trägt sich in den ausliegenden Plan ein. Die Maschinen sind nach Gebrauch zu reinigen.\n\n§5 Fahrräder\nFahrräder sind ausschließlich im Fahrradkeller abzustellen. Im Treppenhaus abgestellte Räder werden nach schriftlicher Ankündigung kostenpflichtig entfernt.",
 fragen:[
  {q:"Wann muss man eine Feier ankündigen?",opts:["am selben Tag","spätestens drei Tage vorher","eine Woche vorher"],a:"spätestens drei Tage vorher",why:"\"spätestens drei Tage vorher anzuzeigen\"."},
  {q:"Was gilt für die Waschküche?",opts:["Sie ist auch sonntags nutzbar.","Man muss sich in einen Plan eintragen.","Die Reinigung übernimmt die Hausverwaltung."],a:"Man muss sich in einen Plan eintragen.",why:"\"Jede Partei trägt sich in den ausliegenden Plan ein.\" Werktags heißt: nicht sonntags."},
  {q:"Was passiert mit Fahrrädern im Treppenhaus?",opts:["Sie werden sofort entfernt.","Sie werden nach Ankündigung kostenpflichtig entfernt.","Sie dürfen dort eine Woche stehen."],a:"Sie werden nach Ankündigung kostenpflichtig entfernt.",why:"\"nach schriftlicher Ankündigung kostenpflichtig entfernt\"."}
 ]},

{l:"B1",id:"b1-ohne-auto",teil:"Teil 1",typ:"Richtig / Falsch",quelle:"Forumsbeitrag",
 text:"Hallo zusammen,\n\nvor einem Jahr habe ich hier gefragt, ob jemand Erfahrungen mit einem Leben ohne Auto hat. Heute kann ich selbst berichten.\n\nVerkauft habe ich mein Auto nicht wegen der Umwelt, das gebe ich offen zu. Es war einfach ständig in der Werkstatt, und die letzte Rechnung war höher als der Wert des Autos. Meine Kollegen meinten, dass ich spätestens im Winter ein neues kaufen würde. Das Gegenteil ist passiert: Gerade bei Schnee bin ich froh, dass ich morgens keine Scheiben mehr freikratzen muss.\n\nIch fahre jetzt meistens mit der Straßenbahn zur Arbeit. Das dauert zwar zehn Minuten länger, dafür habe ich in einem Jahr mehr Bücher gelesen als in den fünf Jahren davor. Für große Einkäufe leihe ich mir ein- oder zweimal im Monat ein Auto.\n\nEines vermisse ich allerdings: Früher bin ich sonntags oft spontan zu meinen Eltern aufs Land gefahren. Dort fährt am Wochenende kein Bus. Jetzt holt mich mein Vater am Bahnhof ab, und wir müssen das vorher genau planen.\n\nWürde ich es wieder tun? Ja, sofort. Aber ich verstehe jeden, der auf dem Land wohnt und das anders sieht.\n\nViele Grüße\nHenning",
 fragen:[
  {q:"Henning hat sein Auto verkauft, um die Umwelt zu schützen.",opts:["Richtig", "Falsch"],a:"Falsch",why:"\"nicht wegen der Umwelt\": Die Reparaturen waren zu teuer."},
  {q:"Hennings Kollegen haben geglaubt, dass er bald wieder ein Auto kauft.",opts:["Richtig", "Falsch"],a:"Richtig",why:"Sie meinten, \"dass ich spätestens im Winter ein neues kaufen würde\"."},
  {q:"Mit der Straßenbahn ist Henning schneller im Büro.",opts:["Richtig", "Falsch"],a:"Falsch",why:"\"Das dauert zwar zehn Minuten länger\"."},
  {q:"Henning liest heute mehr als früher.",opts:["Richtig", "Falsch"],a:"Richtig",why:"\"in einem Jahr mehr Bücher gelesen als in den fünf Jahren davor\"."},
  {q:"Henning fährt nie mehr mit dem Auto.",opts:["Richtig", "Falsch"],a:"Falsch",why:"Für große Einkäufe leiht er sich eines."},
  {q:"Die Besuche bei den Eltern sind komplizierter geworden.",opts:["Richtig", "Falsch"],a:"Richtig",why:"\"wir müssen das vorher genau planen\"."}
 ]},

{l:"B1",id:"b1-licht",teil:"Teil 2",typ:"Multiple Choice",quelle:"Zeitungstext",
 text:"Ein Dorf dreht das Licht ab\n\nWer nachts durch Fuldatal-Neudorf geht, braucht eine Taschenlampe. Seit einem Jahr schaltet die Gemeinde zwischen Mitternacht und fünf Uhr alle Straßenlampen aus. Bürgermeisterin Heike Sander wollte damit eigentlich nur Strom sparen. Rund 9000 Euro hat das Dorf im ersten Jahr weniger ausgegeben.\n\nDoch dann passierte etwas, womit niemand gerechnet hatte. Der Lehrer Jan Petersen, der sich in seiner Freizeit mit Sternen beschäftigt, stellte im Sommer sein Fernrohr auf den Sportplatz und lud die Nachbarn ein. Zwanzig Leute kamen. Beim nächsten Mal waren es schon hundert, darunter viele aus der Stadt. Inzwischen gibt es jeden Monat eine \"Nacht der Sterne\", und das Gasthaus hat an diesen Abenden länger geöffnet.\n\nEinige Bewohner hatten am Anfang Angst, dass es mehr Einbrüche geben könnte. Die Polizei hat das geprüft: Die Zahl ist gleich geblieben. Beschwerden gibt es trotzdem noch, vor allem von Leuten, die sehr früh zur Arbeit müssen. Für sie sucht die Gemeinde nun eine Lösung: Ab Herbst sollen die Lampen schon um halb fünf wieder angehen.",
 fragen:[
  {q:"In diesem Text geht es darum, …",opts:["wie man im Haushalt Strom spart.", "welche Folgen eine Maßnahme für ein Dorf hatte.", "warum immer mehr Menschen aufs Land ziehen."],a:"welche Folgen eine Maßnahme für ein Dorf hatte.",why:"Der ganze Text erzählt, was passiert ist, seit nachts die Lampen aus sind."},
  {q:"Die Gemeinde schaltet die Lampen aus, weil …",opts:["man die Sterne besser sehen soll.", "die Bewohner es sich gewünscht haben.", "sie Geld sparen wollte."],a:"sie Geld sparen wollte.",why:"\"wollte damit eigentlich nur Strom sparen\". Die Sterne kamen erst später dazu."},
  {q:"Die Nächte auf dem Sportplatz …",opts:["ziehen auch Gäste von außerhalb an.", "finden nur im Sommer statt.", "werden vom Gasthaus organisiert."],a:"ziehen auch Gäste von außerhalb an.",why:"\"darunter viele aus der Stadt\". Es gibt sie jeden Monat."},
  {q:"Seit die Lampen ausgehen, …",opts:["gibt es mehr Einbrüche.", "hat sich bei den Einbrüchen nichts geändert.", "ist die Polizei öfter im Dorf."],a:"hat sich bei den Einbrüchen nichts geändert.",why:"\"Die Zahl ist gleich geblieben.\""},
  {q:"Ab Herbst …",opts:["bleibt das Licht die ganze Nacht an.", "geht das Licht später aus.", "geht das Licht morgens früher an."],a:"geht das Licht morgens früher an.",why:"Schon um halb fünf statt um fünf Uhr, wegen der Leute, die früh arbeiten."}
 ]},

{l:"B1",id:"b1-reisen",teil:"Teil 3",typ:"Zuordnung",quelle:"Anzeigen",
 text:"Einige Bekannte suchen eine passende Reise.\n\n— A —\nWANDERN MIT ESEL: Drei Tage durch die Eifel, der Esel trägt das Gepäck. Für Familien mit Kindern ab 6 Jahren.\n\n— B —\nSPRACHREISE MALTA: Zwei Wochen Englisch am Meer, vormittags Unterricht. Unterkunft bei Gastfamilien. Ab 18 Jahren.\n\n— C —\nRUHE IM KLOSTER: Eine Woche ohne Telefon und Internet. Einzelzimmer, einfache Küche, auf Wunsch Gespräche.\n\n— D —\nSTÄDTEREISEN 60 PLUS: Mit dem Bus nach Prag, Krakau und Budapest. Reiseleitung und Arzt immer dabei.\n\n— E —\nHELFEN IM NATIONALPARK: Eine Woche Bäume pflanzen. Übernachtung und Essen gratis, Anreise zahlen Sie selbst.",
 fragen:[
  {q:"Dariusz hat zurzeit viel Stress und möchte ein paar Tage nicht erreichbar sein.",opts:["A", "B", "C", "D", "E", "keine"],a:"C",why:"\"ohne Telefon und Internet\": Er ist nicht erreichbar."},
  {q:"Frau Lorenz, 71, reist gern, macht sich aber Sorgen um ihre Gesundheit.",opts:["A", "B", "C", "D", "E", "keine"],a:"D",why:"Es ist immer ein Arzt dabei, und die Reise ist für Menschen über 60."},
  {q:"Nele, 16, will in den Ferien ihr Englisch verbessern.",opts:["A", "B", "C", "D", "E", "keine"],a:"keine",why:"Anzeige B passt nicht: Man muss mindestens 18 sein."},
  {q:"Tom ist Student. Er hat wenig Geld und arbeitet gern in der Natur.",opts:["A", "B", "C", "D", "E", "keine"],a:"E",why:"Übernachtung und Essen sind gratis, gearbeitet wird im Nationalpark."},
  {q:"Die Brauns wollen mit ihren Kindern (7 und 9) zu Fuß unterwegs sein, aber nichts Schweres tragen.",opts:["A", "B", "C", "D", "E", "keine"],a:"A",why:"\"der Esel trägt das Gepäck\", ab 6 Jahren."}
 ]},

{l:"B1",id:"b1-sonntag",teil:"Teil 4",typ:"Dafür / Dagegen",quelle:"Leserkommentare",
 text:"Thema: Sollen Geschäfte auch am Sonntag öffnen?\n\nKATRIN, 38: \"Ich bin Verkäuferin. Der Sonntag ist der einzige Tag, an dem wir alle zusammen frühstücken. Den lasse ich mir nicht nehmen.\"\n\nPHILIPP, 26: \"Bei meinen Freunden in Polen und Spanien geht das doch auch. Wer nicht einkaufen will, kann ja zu Hause bleiben.\"\n\nGÜLAY, 45: \"Zuerst dachte ich: praktisch! Aber dann habe ich mich gefragt, wer dafür arbeiten muss. Nein, sechs Tage reichen wirklich.\"\n\nBERND, 61: \"Mein kleiner Buchladen kämpft gegen das Internet, das immer offen hat. Ein paar Stunden am Sonntag würden mir sehr helfen.\"\n\nLISA, 31: \"Natürlich braucht das Personal freie Tage. Die kann man aber auch unter der Woche geben. Ich arbeite im Krankenhaus, bei uns klappt das seit Jahren.\"",
 fragen:[
  {q:"Katrin ist …",opts:["dafür", "dagegen"],a:"dagegen",why:"Sie will den Sonntag mit der Familie behalten: \"Den lasse ich mir nicht nehmen.\""},
  {q:"Philipp ist …",opts:["dafür", "dagegen"],a:"dafür",why:"In anderen Ländern funktioniert es, und niemand muss einkaufen."},
  {q:"Gülay ist …",opts:["dafür", "dagegen"],a:"dagegen",why:"Sie hat ihre Meinung geändert: \"Nein, sechs Tage reichen wirklich.\""},
  {q:"Bernd ist …",opts:["dafür", "dagegen"],a:"dafür",why:"Es würde seinem Buchladen helfen."},
  {q:"Lisa ist …",opts:["dafür", "dagegen"],a:"dafür",why:"Freie Tage kann man auch unter der Woche geben. Das \"Natürlich\" am Anfang ist nur ein Zugeständnis."}
 ]},

/* ========================= B2 ========================================== */
{l:"B2",teil:"Teil 1",typ:"Zuordnung",quelle:"Vier Kurztexte",
 text:"— A —  THOMAS, Landwirt\nWir haben vor drei Jahren auf digitale Technik umgestellt. Sensoren melden, wo der Boden trocken ist. Klingt nach Spielerei, hat aber unseren Wasserverbrauch um ein Viertel gesenkt. Die Anschaffung war teuer, das gebe ich zu — nach fünf Jahren rechnet sich das trotzdem.\n\n— B —  ELIF, Ärztin\nIn der Klinik wird inzwischen fast alles digital dokumentiert. Ich verbringe dadurch aber nicht weniger Zeit am Schreibtisch, sondern mehr. Die Systeme sind schlecht miteinander verbunden, und was mir wirklich fehlen würde, wenn es weg wäre, ist ehrlich gesagt wenig.\n\n— C —  RUBEN, Musiker\nMeine Einnahmen aus Streaming sind lächerlich gering, davon könnte niemand leben. Trotzdem würde ich nicht zurückwollen: Ohne die Plattformen hätte mich außerhalb meiner Stadt kein Mensch gehört. Die Konzerte, die daraus entstehen, ernähren mich.\n\n— D —  HANNA, Lehrerin\nMan hat uns Tablets in die Klassenzimmer gestellt und geglaubt, damit sei die Sache erledigt. Ohne Fortbildung passiert aber nichts. Bei mir hat es zwei Jahre gedauert, bis der Unterricht wirklich besser wurde — und zwar erst, als ich aufgehört habe, das Gerät für alles zu benutzen.",
 fragen:[
  {q:"Wer nennt eine hohe Anfangsinvestition, die sich langfristig lohnt?",opts:["A","B","C","D"],a:"A",why:"Thomas: \"Die Anschaffung war teuer ... nach fünf Jahren rechnet sich das trotzdem.\""},
  {q:"Wer sagt, dass die Digitalisierung im eigenen Beruf mehr Arbeit gebracht hat?",opts:["A","B","C","D"],a:"B",why:"Elif: \"Ich verbringe dadurch aber nicht weniger Zeit am Schreibtisch, sondern mehr.\""},
  {q:"Wer profitiert vor allem indirekt, nämlich über die Reichweite?",opts:["A","B","C","D"],a:"C",why:"Ruben verdient kaum am Streaming selbst, aber es bringt ihm Publikum und damit Konzerte."},
  {q:"Wer betont, dass Technik allein ohne Qualifizierung wirkungslos bleibt?",opts:["A","B","C","D"],a:"D",why:"Hanna: \"Ohne Fortbildung passiert aber nichts.\""},
  {q:"Wer hat den Nutzen erst erlebt, als der Einsatz eingeschränkt wurde?",opts:["A","B","C","D"],a:"D",why:"Hanna: besser wurde es \"erst, als ich aufgehört habe, das Gerät für alles zu benutzen\"."},
  {q:"Wer würde die Entwicklung am ehesten rückgängig machen wollen?",opts:["A","B","C","D"],a:"B",why:"Elif: \"was mir wirklich fehlen würde, wenn es weg wäre, ist ehrlich gesagt wenig\"."}
 ]},

{l:"B2",id:"Teil 2:B2:5",teil:"Teil 3",typ:"Multiple Choice",quelle:"Sachtext",
 text:"DIE VIER-TAGE-WOCHE — MEHR ALS EIN TREND?\n\nAls ein britischer Forschungsverbund 2022 rund sechzig Unternehmen dazu brachte, ein halbes Jahr lang bei vollem Lohn einen Tag weniger zu arbeiten, rechneten viele Beobachter mit einem Einbruch der Produktivität. Eingetreten ist er nicht. Der überwiegende Teil der teilnehmenden Betriebe entschied sich danach, das Modell beizubehalten.\n\nWer daraus jedoch schließt, die verkürzte Woche funktioniere überall, verkennt die Voraussetzungen. Die beteiligten Firmen stammten überwiegend aus Branchen, in denen sich Arbeitsabläufe verdichten lassen: Beratung, Marketing, Software. Wo die Arbeitszeit unmittelbar an eine Person gebunden ist — in der Pflege, im Nahverkehr, im Einzelhandel — lässt sich ein wegfallender Tag nicht durch kürzere Besprechungen auffangen. Dort bedeutet weniger Arbeitszeit schlicht: mehr Personal, das vielerorts nicht zu finden ist.\n\nBemerkenswert ist ein Nebenbefund. Nicht die Freizeit an sich wurde am häufigsten als Gewinn genannt, sondern die Planbarkeit. Beschäftigte berichteten, Arzttermine, Behördengänge und Familienaufgaben ließen sich erstmals ohne schlechtes Gewissen unterbringen. Kritiker halten dagegen, dass sich in mehreren Betrieben die Arbeit lediglich auf vier Tage verdichtet habe und der Druck damit gestiegen sei — ein Effekt, den die Studien bislang kaum erfassen.",
 fragen:[
  {q:"Womit hatten viele Beobachter vor dem Versuch gerechnet?",opts:["mit deutlich sinkender Produktivität","mit steigenden Lohnkosten","mit dem Widerstand der Beschäftigten"],a:"mit deutlich sinkender Produktivität",why:"\"rechneten viele Beobachter mit einem Einbruch der Produktivität. Eingetreten ist er nicht.\""},
  {q:"Warum ist das Modell laut Text nicht überall übertragbar?",opts:["weil die Löhne sonst sinken müssten","weil sich in manchen Branchen Arbeit nicht verdichten lässt","weil die Beschäftigten dort kein Interesse haben"],a:"weil sich in manchen Branchen Arbeit nicht verdichten lässt",why:"In Pflege, Nahverkehr und Handel ist die Arbeitszeit an eine Person gebunden."},
  {q:"Was nennt der Text als das am häufigsten genannte Plus?",opts:["mehr Freizeit","bessere Planbarkeit des Alltags","ein höheres Gehalt"],a:"bessere Planbarkeit des Alltags",why:"\"Nicht die Freizeit an sich ... sondern die Planbarkeit.\""},
  {q:"Was werfen Kritiker dem Modell vor?",opts:["Die Arbeit werde nur verdichtet und der Druck steige.","Die Unternehmen verdienten weniger.","Die Beschäftigten arbeiteten heimlich am freien Tag."],a:"Die Arbeit werde nur verdichtet und der Druck steige.",why:"\"die Arbeit lediglich auf vier Tage verdichtet ... der Druck damit gestiegen sei\"."},
  {q:"Wie bewertet der Text die Aussagekraft der bisherigen Studien?",opts:["Sie erfassen den Druckzuwachs bisher kaum.","Sie sind vollständig und eindeutig.","Sie wurden von den Unternehmen manipuliert."],a:"Sie erfassen den Druckzuwachs bisher kaum.",why:"\"ein Effekt, den die Studien bislang kaum erfassen\"."}
 ]},

{l:"B2",teil:"Teil 5",typ:"Multiple Choice",quelle:"Teilnahmebedingungen",
 text:"TEILNAHMEBEDINGUNGEN — STIPENDIENPROGRAMM\n\n§2 Bewerbungsberechtigung\nAntragsberechtigt sind Studierende, die zum Zeitpunkt der Bewerbung mindestens zwei Fachsemester absolviert haben. Ein Auslandsaufenthalt wird nicht angerechnet. Bewerbungen von Studierenden im letzten Semester sind ausgeschlossen.\n\n§3 Unterlagen\nDem Antrag sind ein Motivationsschreiben (max. zwei Seiten), eine aktuelle Notenübersicht sowie ein Gutachten einer Lehrperson beizufügen. Das Gutachten ist von der Lehrperson unmittelbar an die Geschäftsstelle zu senden; Anträge mit selbst eingereichten Gutachten werden nicht bearbeitet.\n\n§4 Fristen\nMaßgeblich ist der Eingang bei der Geschäftsstelle, nicht das Datum des Poststempels. Verspätet eingegangene Unterlagen können auch dann nicht berücksichtigt werden, wenn die Verzögerung nicht von der antragstellenden Person zu vertreten ist.",
 fragen:[
  {q:"Wer darf sich nicht bewerben?",opts:["wer im letzten Semester studiert","wer im Ausland war","wer vier Semester studiert hat"],a:"wer im letzten Semester studiert",why:"\"Bewerbungen von Studierenden im letzten Semester sind ausgeschlossen.\""},
  {q:"Wie muss das Gutachten eingereicht werden?",opts:["zusammen mit dem eigenen Antrag","direkt von der Lehrperson an die Geschäftsstelle","per E-Mail als Kopie"],a:"direkt von der Lehrperson an die Geschäftsstelle",why:"Selbst eingereichte Gutachten führen dazu, dass der Antrag nicht bearbeitet wird."},
  {q:"Was zählt für die Einhaltung der Frist?",opts:["das Datum des Poststempels","der Eingang bei der Geschäftsstelle","das Datum der Unterschrift"],a:"der Eingang bei der Geschäftsstelle",why:"\"Maßgeblich ist der Eingang ..., nicht das Datum des Poststempels.\""},
  {q:"Was gilt bei einer unverschuldeten Verspätung?",opts:["Sie wird entschuldigt.","Die Unterlagen werden trotzdem nicht berücksichtigt.","Die Frist wird um eine Woche verlängert."],a:"Die Unterlagen werden trotzdem nicht berücksichtigt.",why:"\"auch dann nicht ..., wenn die Verzögerung nicht von der antragstellenden Person zu vertreten ist\"."}
 ]}
];
