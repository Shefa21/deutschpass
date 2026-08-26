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

{l:"A1",teil:"Teil 2",typ:"Anzeigen",quelle:"Zwei Anzeigen",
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

{l:"B2",teil:"Teil 2",typ:"Multiple Choice",quelle:"Sachtext",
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
