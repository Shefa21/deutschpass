/* HÖREN - original listening texts in the shape of each Goethe exam part.
   There are no audio files: the browser speaks `text` aloud, you may replay it
   twice like in the real exam, and the transcript unlocks only afterwards.
   `sprecher` is shown before you listen, as the exam's short intro does.      */
window.GG = window.GG || {}; GG.data = GG.data || {};
GG.data.hoeren = [

/* ========================= A1 ========================================== */
{l:"A1",teil:"Teil 1",typ:"Multiple Choice",sprecher:"Ansage am Telefon",
 text:"Guten Tag, hier ist die Praxis Doktor Weber. Ihr Termin am Dienstag um zehn Uhr ist leider nicht möglich, die Ärztin ist krank. Wir haben einen neuen Termin für Sie: Donnerstag um vierzehn Uhr. Bitte rufen Sie uns zurück unter null zwei eins, drei drei drei drei.",
 fragen:[
  {q:"Wann ist der neue Termin?",opts:["Dienstag um 10 Uhr","Donnerstag um 14 Uhr","Donnerstag um 10 Uhr"],a:"Donnerstag um 14 Uhr",why:"\"Donnerstag um vierzehn Uhr\" — 14 Uhr, nicht 10."},
  {q:"Warum wird der Termin verschoben?",opts:["Die Ärztin ist krank.","Die Praxis ist geschlossen.","Der Patient hat abgesagt."],a:"Die Ärztin ist krank.",why:"\"die Ärztin ist krank\"."}
 ]},

{l:"A1",teil:"Teil 2",typ:"Richtig / Falsch",sprecher:"Durchsage am Bahnhof",
 text:"Achtung auf Gleis drei. Der Regionalzug nach Hamburg, Abfahrt zwölf Uhr zwanzig, hat heute etwa zehn Minuten Verspätung. Der Zug fährt heute von Gleis fünf ab. Wir bitten um Ihr Verständnis.",
 fragen:[
  {q:"Der Zug fährt nach Hamburg.",opts:["Richtig","Falsch"],a:"Richtig",why:"\"Der Regionalzug nach Hamburg\"."},
  {q:"Der Zug ist pünktlich.",opts:["Richtig","Falsch"],a:"Falsch",why:"Er hat etwa zehn Minuten Verspätung."},
  {q:"Der Zug fährt von Gleis drei ab.",opts:["Richtig","Falsch"],a:"Falsch",why:"Achtung: die Durchsage kommt für Gleis drei, aber der Zug fährt heute von Gleis fünf."}
 ]},

{l:"A1",teil:"Teil 3",typ:"Multiple Choice",sprecher:"Gespräch im Geschäft",
 text:"Guten Tag, ich suche eine Jacke für meinen Sohn. Er ist acht Jahre alt. — Gern, welche Farbe soll es sein? — Blau, bitte. Aber nicht zu teuer. — Diese hier kostet fünfundzwanzig Euro. — Das ist gut. Die nehme ich.",
 fragen:[
  {q:"Für wen ist die Jacke?",opts:["für den Sohn","für die Tochter","für den Mann"],a:"für den Sohn",why:"\"eine Jacke für meinen Sohn\"."},
  {q:"Welche Farbe möchte die Kundin?",opts:["rot","blau","schwarz"],a:"blau",why:"\"Blau, bitte.\""},
  {q:"Was kostet die Jacke?",opts:["15 Euro","25 Euro","35 Euro"],a:"25 Euro",why:"\"fünfundzwanzig Euro\"."}
 ]},

/* ========================= A2 ========================================== */
{l:"A2",teil:"Teil 1",typ:"Multiple Choice",sprecher:"Nachricht auf der Mailbox",
 text:"Hi Julia, ich bin's, Nico. Du, das mit dem Kino heute Abend wird nichts, ich muss länger arbeiten. Aber wie sieht es morgen aus? Der Film läuft auch am Freitag um acht. Und noch was: Kannst du bitte deinem Bruder sagen, dass ich sein Buch noch habe? Ich bringe es am Wochenende vorbei. Bis dann!",
 fragen:[
  {q:"Warum kann Nico heute nicht ins Kino?",opts:["Er ist krank.","Er muss länger arbeiten.","Er hat kein Geld."],a:"Er muss länger arbeiten.",why:"\"ich muss länger arbeiten\"."},
  {q:"Was schlägt Nico vor?",opts:["ins Kino am Freitag zu gehen","einen anderen Film","zu Hause zu bleiben"],a:"ins Kino am Freitag zu gehen",why:"\"Der Film läuft auch am Freitag um acht.\""},
  {q:"Was soll Julia tun?",opts:["das Buch zurückbringen","ihrem Bruder etwas ausrichten","Karten kaufen"],a:"ihrem Bruder etwas ausrichten",why:"\"Kannst du bitte deinem Bruder sagen, dass ich sein Buch noch habe?\""}
 ]},

{l:"A2",teil:"Teil 2",typ:"Richtig / Falsch",sprecher:"Durchsage im Kaufhaus",
 text:"Liebe Kundinnen und Kunden, wir möchten Sie darauf hinweisen, dass unser Restaurant im vierten Stock heute wegen einer Renovierung geschlossen bleibt. Das Café im Erdgeschoss hat wie gewohnt bis zwanzig Uhr geöffnet. Außerdem finden Sie diese Woche alle Winterjacken zum halben Preis in der zweiten Etage. Wir wünschen Ihnen einen angenehmen Einkauf.",
 fragen:[
  {q:"Das Restaurant ist heute geschlossen.",opts:["Richtig","Falsch"],a:"Richtig",why:"\"bleibt heute wegen einer Renovierung geschlossen\"."},
  {q:"Das Café ist auch geschlossen.",opts:["Richtig","Falsch"],a:"Falsch",why:"Das Café hat wie gewohnt bis 20 Uhr geöffnet."},
  {q:"Die Winterjacken kosten diese Woche 50 Prozent weniger.",opts:["Richtig","Falsch"],a:"Richtig",why:"\"zum halben Preis\" heißt 50 Prozent weniger."},
  {q:"Die Jacken gibt es im vierten Stock.",opts:["Richtig","Falsch"],a:"Falsch",why:"Die Jacken sind in der zweiten Etage; im vierten Stock ist das Restaurant."}
 ]},

{l:"A2",teil:"Teil 3",typ:"Multiple Choice",sprecher:"Gespräch unter Kollegen",
 text:"Sag mal, fährst du morgen mit dem Auto zur Arbeit? — Eigentlich schon, warum? — Mein Fahrrad ist kaputt und der Bus fährt wegen der Baustelle nicht. — Kein Problem, ich hole dich ab. Aber ich fahre schon um halb sieben los, ich habe eine Besprechung. — Oh, so früh. Na gut, das schaffe ich. — Gut, dann stehe ich um halb sieben vor deiner Tür.",
 fragen:[
  {q:"Warum braucht der Kollege eine Mitfahrgelegenheit?",opts:["Sein Auto ist in der Werkstatt.","Sein Fahrrad ist kaputt und der Bus fährt nicht.","Er hat den Führerschein verloren."],a:"Sein Fahrrad ist kaputt und der Bus fährt nicht.",why:"Beide Gründe werden genannt: kaputtes Rad und Baustelle."},
  {q:"Wann fahren die beiden los?",opts:["um 6:30 Uhr","um 7:00 Uhr","um 7:30 Uhr"],a:"um 6:30 Uhr",why:"\"halb sieben\" ist 6:30 Uhr — ein klassischer Stolperstein."},
  {q:"Warum fährt der Fahrer so früh?",opts:["wegen des Verkehrs","wegen einer Besprechung","weil er es so gewohnt ist"],a:"wegen einer Besprechung",why:"\"ich habe eine Besprechung\"."}
 ]},

{l:"A2",id:"a2-durchsagen",teil:"Teil 1",typ:"Multiple Choice",sprecher:"Durchsagen und Nachrichten",
 text:"Erste Durchsage: Liebe Fahrgäste, die Linie 7 fährt heute nur bis zum Rathaus. Möchten Sie weiter zum Zoo? Dann steigen Sie bitte am Rathaus in den Bus um. — Zweite Nachricht: Hallo Mama, ich bin es, Felix. Ich komme heute später, wir haben noch Training. Du musst mich nicht abholen, der Vater von Jan bringt mich nach Hause. — Dritte Nachricht: Guten Tag, Herr Costa, hier ist die Buchhandlung am Dom. Ihr Kochbuch ist da. Wir haben heute bis 19 Uhr offen, morgen, am Samstag, nur bis 14 Uhr.",
 fragen:[
  {q:"Wie kommt man heute zum Zoo?",opts:["mit der Linie 7", "mit dem Bus ab Rathaus", "zu Fuß ab Rathaus"],a:"mit dem Bus ab Rathaus",why:"\"steigen Sie bitte am Rathaus in den Bus um\"."},
  {q:"Wie kommt Felix nach Hause?",opts:["Seine Mutter holt ihn ab.", "Er fährt mit dem Bus.", "Der Vater von einem Freund fährt ihn."],a:"Der Vater von einem Freund fährt ihn.",why:"\"der Vater von Jan bringt mich nach Hause\"."},
  {q:"Bis wann ist die Buchhandlung am Samstag geöffnet?",opts:["bis 14 Uhr", "bis 18 Uhr", "bis 19 Uhr"],a:"bis 14 Uhr",why:"Bis 19 Uhr gilt nur für heute, morgen ist Samstag."}
 ]},

{l:"A2",id:"a2-ferienwoche",teil:"Teil 2",typ:"Zuordnung",sprecher:"Gespräch: Was macht Lina in der Ferienwoche?",
 text:"Lina, was machst du denn in deiner Ferienwoche? — Ganz viel! Am Montag gehe ich mit meiner Schwester schwimmen. — Bei dem Wetter? — Im Hallenbad natürlich. Und am Dienstag wollte ich eigentlich ins Museum, aber da ist es geschlossen. Also räume ich endlich meinen Keller auf. — Oh je. Und am Mittwoch? — Da kommt meine Oma, und wir backen zusammen Brot. — Schön! Gehen wir am Donnerstag ins Kino? — Donnerstag geht nicht, da bin ich den ganzen Tag im Garten von meinen Eltern und helfe. Aber am Freitag habe ich Zeit fürs Kino! — Super, dann am Freitag um acht.",
 fragen:[
  {q:"Was macht Lina am Montag?",opts:["schwimmen", "ins Museum gehen", "im Garten arbeiten", "backen"],a:"schwimmen",why:"\"mit meiner Schwester schwimmen\", im Hallenbad."},
  {q:"Was macht Lina am Dienstag?",opts:["ins Museum gehen", "aufräumen", "ins Kino gehen", "schwimmen"],a:"aufräumen",why:"Das Museum ist geschlossen: \"Also räume ich endlich meinen Keller auf.\""},
  {q:"Was macht Lina am Mittwoch?",opts:["im Garten arbeiten", "aufräumen", "backen", "einkaufen"],a:"backen",why:"\"wir backen zusammen Brot\"."},
  {q:"Was macht Lina am Donnerstag?",opts:["ins Kino gehen", "im Garten arbeiten", "backen", "ins Museum gehen"],a:"im Garten arbeiten",why:"Kino ist nur der Vorschlag. Am Donnerstag hilft sie im Garten."},
  {q:"Was macht Lina am Freitag?",opts:["ins Kino gehen", "schwimmen", "aufräumen", "Oma besuchen"],a:"ins Kino gehen",why:"\"am Freitag habe ich Zeit fürs Kino\"."}
 ]},

{l:"A2",id:"a2-kurze-gespraeche",teil:"Teil 3",typ:"Multiple Choice",sprecher:"Drei kurze Gespräche",
 text:"Erstes Gespräch: Entschuldigung, haben Sie diese Bluse auch in Blau? — In Blau leider nicht mehr, nur noch in Grün und Weiß. — Hm, weiße habe ich schon so viele. Dann nehme ich die grüne. — Zweites Gespräch: Was möchten Sie trinken? — Ich nehme einen Tee, bitte. — Tut mir leid, die Maschine für heißes Wasser ist kaputt. Kaffee geht aber. — Nein, danke, dann lieber einen Apfelsaft. — Drittes Gespräch: Wann beginnt denn der Film? — Um Viertel vor neun. — Und wann treffen wir uns? — Eine halbe Stunde vorher vor dem Kino. — Also um Viertel nach acht. Gut!",
 fragen:[
  {q:"Welche Bluse kauft die Frau?",opts:["die blaue", "die grüne", "die weiße"],a:"die grüne",why:"Blau gibt es nicht mehr, weiße hat sie schon: \"Dann nehme ich die grüne.\""},
  {q:"Was trinkt der Gast?",opts:["Tee", "Kaffee", "Apfelsaft"],a:"Apfelsaft",why:"Tee gibt es nicht, Kaffee möchte er nicht."},
  {q:"Wann treffen sich die zwei?",opts:["um 20:15 Uhr", "um 20:45 Uhr", "um 21:15 Uhr"],a:"um 20:15 Uhr",why:"Der Film beginnt um 20:45 Uhr, sie treffen sich eine halbe Stunde vorher."}
 ]},

{l:"A2",id:"a2-busfahrerin",teil:"Teil 4",typ:"Richtig / Falsch",sprecher:"Radiointerview mit einer Busfahrerin",
 text:"Moderator: Heute spreche ich mit Svenja Brandt. Sie fährt einen Linienbus in Rostock. Frau Brandt, wollten Sie das schon als Kind werden? — Svenja Brandt: Nein, gar nicht. Ich habe zuerst als Friseurin gearbeitet. Aber ich hatte Probleme mit dem Rücken vom vielen Stehen. — Moderator: War die Ausbildung schwer? — Svenja Brandt: Die Prüfung war nicht leicht, beim ersten Mal habe ich sie nicht geschafft. Beim zweiten Mal ging es dann. — Moderator: Was gefällt Ihnen an der Arbeit? — Svenja Brandt: Die Menschen! Manche Fahrgäste kenne ich seit Jahren. Eine alte Dame bringt mir jeden Freitag ein Stück Kuchen mit. — Moderator: Und was mögen Sie nicht? — Svenja Brandt: Wenn ich am Wochenende arbeiten muss. Mein Sohn ist acht und möchte dann mit mir spielen.",
 fragen:[
  {q:"Svenja Brandt wollte schon immer Busfahrerin werden.",opts:["Richtig", "Falsch"],a:"Falsch",why:"\"Nein, gar nicht.\" Sie war zuerst Friseurin."},
  {q:"Sie hat den Beruf wegen ihrer Gesundheit gewechselt.",opts:["Richtig", "Falsch"],a:"Richtig",why:"\"Probleme mit dem Rücken vom vielen Stehen\"."},
  {q:"Sie hat die Prüfung sofort geschafft.",opts:["Richtig", "Falsch"],a:"Falsch",why:"Erst beim zweiten Mal."},
  {q:"Sie mag den Kontakt mit den Fahrgästen.",opts:["Richtig", "Falsch"],a:"Richtig",why:"\"Die Menschen! Manche Fahrgäste kenne ich seit Jahren.\""},
  {q:"Sie hat jedes Wochenende frei.",opts:["Richtig", "Falsch"],a:"Falsch",why:"Manchmal muss sie am Wochenende arbeiten, und das mag sie nicht."}
 ]},

/* ========================= B1 ========================================== */
{l:"B1",teil:"Teil 1",typ:"Richtig / Falsch",sprecher:"Ansage eines Veranstalters",
 text:"Herzlich willkommen zum Stadtlauf. Bevor es losgeht, noch ein paar organisatorische Hinweise. Die Startnummern holen Sie bitte bis spätestens neun Uhr dreißig am weißen Zelt neben dem Rathaus ab, nicht am Start selbst. Wer später kommt, kann leider nicht mehr starten. Ihre Taschen können Sie kostenlos im Bürgerhaus abgeben; bitte nehmen Sie Wertsachen aber mit. Auf der Strecke gibt es drei Wasserstationen, die erste nach fünf Kilometern. Und noch ein Hinweis für die Angehörigen: Der Zielbereich ist in diesem Jahr nur mit Ticket zugänglich, weil es im letzten Jahr zu voll geworden ist.",
 fragen:[
  {q:"Die Startnummern gibt es direkt am Start.",opts:["Richtig","Falsch"],a:"Falsch",why:"\"am weißen Zelt neben dem Rathaus ab, nicht am Start selbst\"."},
  {q:"Wer nach 9:30 Uhr kommt, darf trotzdem laufen.",opts:["Richtig","Falsch"],a:"Falsch",why:"\"Wer später kommt, kann leider nicht mehr starten.\""},
  {q:"Die Taschenaufbewahrung kostet nichts.",opts:["Richtig","Falsch"],a:"Richtig",why:"\"kostenlos im Bürgerhaus abgeben\"."},
  {q:"Die erste Wasserstation kommt nach fünf Kilometern.",opts:["Richtig","Falsch"],a:"Richtig",why:"\"die erste nach fünf Kilometern\"."},
  {q:"Angehörige brauchen für den Zielbereich ein Ticket.",opts:["Richtig","Falsch"],a:"Richtig",why:"\"nur mit Ticket zugänglich\"."}
 ]},

{l:"B1",teil:"Teil 2",typ:"Multiple Choice",sprecher:"Führung im Museum",
 text:"Schön, dass Sie da sind. Ich führe Sie heute durch unser Haus, und ich verspreche Ihnen: Es dauert keine zwei Stunden, sondern gut sechzig Minuten. Wir beginnen ausnahmsweise nicht im Erdgeschoss, denn dort wird gerade eine neue Ausstellung aufgebaut. Stattdessen gehen wir direkt in den ersten Stock. Fotografieren ist erlaubt, allerdings ohne Blitz — der schadet den Farben auf Dauer. Wenn Sie Fragen haben, stellen Sie sie bitte sofort und nicht erst am Ende; erfahrungsgemäß hat man sie sonst vergessen. Am Ende der Führung lohnt sich übrigens ein Blick in unseren Garten. Der ist frei zugänglich, auch ohne Eintrittskarte.",
 fragen:[
  {q:"Wie lange dauert die Führung?",opts:["etwa 30 Minuten","etwa eine Stunde","etwa zwei Stunden"],a:"etwa eine Stunde",why:"\"keine zwei Stunden, sondern gut sechzig Minuten\"."},
  {q:"Warum beginnt die Führung nicht im Erdgeschoss?",opts:["Dort wird eine Ausstellung aufgebaut.","Dort ist es zu voll.","Das Erdgeschoss ist geschlossen worden."],a:"Dort wird eine Ausstellung aufgebaut.",why:"\"dort wird gerade eine neue Ausstellung aufgebaut\"."},
  {q:"Was gilt beim Fotografieren?",opts:["Es ist verboten.","Es ist erlaubt, aber ohne Blitz.","Es ist nur im Garten erlaubt."],a:"Es ist erlaubt, aber ohne Blitz.",why:"\"allerdings ohne Blitz — der schadet den Farben\"."},
  {q:"Wann sollen die Gäste Fragen stellen?",opts:["sofort","erst am Ende","schriftlich nach der Führung"],a:"sofort",why:"\"stellen Sie sie bitte sofort und nicht erst am Ende\"."},
  {q:"Was sagt der Führer über den Garten?",opts:["Er kostet extra Eintritt.","Er ist auch ohne Ticket zugänglich.","Er ist heute geschlossen."],a:"Er ist auch ohne Ticket zugänglich.",why:"\"frei zugänglich, auch ohne Eintrittskarte\"."}
 ]},

{l:"B1",teil:"Teil 3",typ:"Richtig / Falsch",sprecher:"Gespräch zwischen zwei Bekannten",
 text:"Und, wie war dein erster Monat im neuen Job? — Ehrlich? Anstrengender als gedacht. Fachlich ist alles machbar, aber ich fahre jeden Tag anderthalb Stunden pro Strecke. — Oh je. Und ziehst du um? — Das war der Plan, ja. Aber die Mieten dort sind so hoch, dass ich am Ende weniger hätte als jetzt. Ich glaube, ich bleibe erst mal wohnen, wo ich bin. — Und die Kollegen? — Die sind wirklich nett, das war die positive Überraschung. Mein Chef hat mir sogar angeboten, zwei Tage pro Woche von zu Hause zu arbeiten. — Na, das löst doch dein Problem. — Halb. Ich mache es ab nächsten Monat, aber ich hätte lieber drei Tage.",
 fragen:[
  {q:"Die Arbeit selbst überfordert ihn fachlich.",opts:["Richtig","Falsch"],a:"Falsch",why:"\"Fachlich ist alles machbar\" — das Problem ist der Weg."},
  {q:"Er ist täglich etwa drei Stunden unterwegs.",opts:["Richtig","Falsch"],a:"Richtig",why:"Anderthalb Stunden pro Strecke, also hin und zurück rund drei Stunden am Tag."},
  {q:"Er zieht in die Nähe der Arbeit um.",opts:["Richtig","Falsch"],a:"Falsch",why:"Wegen der hohen Mieten bleibt er vorerst wohnen, wo er ist."},
  {q:"Die Kollegen sind besser als erwartet.",opts:["Richtig","Falsch"],a:"Richtig",why:"\"Die sind wirklich nett, das war die positive Überraschung.\""},
  {q:"Er darf künftig zwei Tage pro Woche im Homeoffice arbeiten.",opts:["Richtig","Falsch"],a:"Richtig",why:"Das Angebot des Chefs; er nimmt es ab nächstem Monat an, hätte aber lieber drei Tage."}
 ]},

{l:"B1",id:"b1-ansagen",teil:"Teil 1",typ:"Multiple Choice",sprecher:"Drei kurze Ansagen",
 text:"Erste Nachricht: Guten Tag, Frau Albrecht, hier ist die Autowerkstatt Krüger. Ihr Wagen ist fertig, es war zum Glück nur die Batterie. Sie können ihn heute bis achtzehn Uhr abholen. Bringen Sie bitte das alte Ersatzauto vollgetankt zurück. — Zweite Meldung: Und nun der Verkehr: Auf der A7 zwischen Göttingen und Kassel ist nach einem Unfall nur eine Spur frei. Sie brauchen dort etwa vierzig Minuten länger. Die Polizei bittet Sie, nicht auf die Landstraße auszuweichen, denn auch dort steht der Verkehr bereits. — Dritte Ansage: Willkommen beim Theater am Wall. Die Vorstellung am Samstag ist ausverkauft. Für Sonntag gibt es noch Karten, allerdings nur an der Abendkasse. Telefonisch reservieren können Sie erst wieder für die Vorstellungen im Mai.",
 fragen:[
  {q:"Was soll Frau Albrecht tun?",opts:["eine neue Batterie kaufen", "vor der Rückgabe tanken", "bis morgen warten"],a:"vor der Rückgabe tanken",why:"Das Ersatzauto soll \"vollgetankt\" zurückkommen."},
  {q:"Was rät die Polizei?",opts:["auf der Autobahn zu bleiben", "über die Landstraße zu fahren", "erst in vierzig Minuten loszufahren"],a:"auf der Autobahn zu bleiben",why:"Man soll \"nicht auf die Landstraße\" ausweichen."},
  {q:"Wie bekommt man eine Karte für Sonntag?",opts:["telefonisch", "im Internet", "am Abend an der Kasse"],a:"am Abend an der Kasse",why:"\"nur an der Abendkasse\". Das Telefon hilft erst für Mai."}
 ]},

{l:"B1",id:"b1-praktikum",teil:"Teil 2",typ:"Multiple Choice",sprecher:"Informationen zu Beginn eines Betriebspraktikums",
 text:"Guten Morgen und herzlich willkommen in unserer Großbäckerei. Ich bin Miriam Scholz und kümmere mich hier um alle Praktikantinnen und Praktikanten. Zuerst das Wichtigste: Ihr Arbeitstag beginnt um sechs Uhr. Das ist früh, ich weiß. Die Kollegen in der Produktion fangen allerdings schon um zwei an, Sie haben es also noch gut. Bevor Sie in die Halle gehen, ziehen Sie bitte die weiße Kleidung an, die in Ihrem Schrank liegt. Ringe und Uhren müssen Sie ablegen, auch wenn Sie nur kurz etwas fragen möchten. In der ersten Woche schauen Sie sich alle Abteilungen an, jeden Tag eine andere. Danach dürfen Sie selbst entscheiden, wo Sie die restlichen zwei Wochen mitarbeiten möchten. Mittagessen gibt es in der Kantine, das bezahlen wir. Und Brot dürfen Sie natürlich auch mitnehmen, soviel Sie tragen können. Noch eine Bitte: Wenn Sie krank sind, schreiben Sie keine E-Mail, sondern rufen Sie mich vor sechs Uhr an. Am letzten Tag bekommen Sie von mir eine Bescheinigung. So, und jetzt zeige ich Ihnen die Schränke.",
 fragen:[
  {q:"Frau Scholz ist …",opts:["die Chefin der Bäckerei.", "für die Praktikanten zuständig.", "selbst Praktikantin."],a:"für die Praktikanten zuständig.",why:"\"kümmere mich hier um alle Praktikantinnen und Praktikanten\"."},
  {q:"In der Halle darf man …",opts:["keinen Schmuck tragen.", "keine Fragen stellen.", "nur mit Frau Scholz sein."],a:"keinen Schmuck tragen.",why:"\"Ringe und Uhren müssen Sie ablegen\"."},
  {q:"In der ersten Woche …",opts:["arbeiten die Praktikanten in der Produktion.", "wählen die Praktikanten eine Abteilung.", "lernen die Praktikanten den ganzen Betrieb kennen."],a:"lernen die Praktikanten den ganzen Betrieb kennen.",why:"\"schauen Sie sich alle Abteilungen an\". Wählen dürfen sie erst danach."},
  {q:"Das Mittagessen …",opts:["ist kostenlos.", "bringt man selbst mit.", "wird vom Lohn abgezogen."],a:"ist kostenlos.",why:"\"das bezahlen wir\"."},
  {q:"Wer krank ist, soll …",opts:["eine E-Mail schreiben.", "früh am Morgen anrufen.", "am ersten Tag zum Arzt gehen."],a:"früh am Morgen anrufen.",why:"\"rufen Sie mich vor sechs Uhr an\"."}
 ]},

{l:"B1",id:"b1-papagei",teil:"Teil 3",typ:"Richtig / Falsch",sprecher:"Gespräch zwischen zwei Freundinnen",
 text:"Nadja, du siehst müde aus! — Kein Wunder, ich habe seit gestern einen Untermieter. — Wie bitte? — Ja, einen Papagei! Er gehört meinem Onkel. Der ist drei Wochen im Krankenhaus, und niemand sonst wollte ihn nehmen. — Dein Onkel ist krank? Ist es schlimm? — Nein, nein, sein Knie wird operiert. Es geht ihm schon wieder gut. Aber der Vogel redet die ganze Nacht! — Was sagt er denn? — Immer dasselbe: Wo ist mein Kaffee? — Das ist ja lustig! — Um vier Uhr morgens nicht mehr. Ich habe schon ein Tuch über den Käfig gelegt, das hat mir mein Onkel geraten. Hat leider nichts gebracht. — Dann bring ihn doch am Wochenende zu mir. Meine Kinder wünschen sich schon lange ein Tier. — Wirklich? Das würdest du machen? — Klar, aber nur bis Sonntagabend. Am Montag muss ich früh raus.",
 fragen:[
  {q:"Nadja hat sich einen Vogel gekauft.",opts:["Richtig", "Falsch"],a:"Falsch",why:"Der Papagei gehört ihrem Onkel."},
  {q:"Der Onkel ist wegen einer Operation im Krankenhaus.",opts:["Richtig", "Falsch"],a:"Richtig",why:"\"sein Knie wird operiert\"."},
  {q:"Der Tipp vom Onkel hat geholfen.",opts:["Richtig", "Falsch"],a:"Falsch",why:"Das Tuch über dem Käfig \"hat leider nichts gebracht\"."},
  {q:"Die Kinder der Freundin hätten gern ein Tier.",opts:["Richtig", "Falsch"],a:"Richtig",why:"\"Meine Kinder wünschen sich schon lange ein Tier.\""},
  {q:"Die Freundin will den Papagei drei Wochen lang nehmen.",opts:["Richtig", "Falsch"],a:"Falsch",why:"\"nur bis Sonntagabend\"."}
 ]},

{l:"B1",id:"b1-hausaufgaben",teil:"Teil 4",typ:"Wer sagt was?",sprecher:"Diskussion: Moderator, Frau Kern (Lehrerin), Herr Odabaşı (Vater)",
 text:"Moderator: Sollen Kinder in der Grundschule Hausaufgaben bekommen? Darüber sprechen wir heute mit der Lehrerin Eva Kern und mit Cem Odabaşı, der drei Kinder hat. Frau Kern, Sie geben seit zwei Jahren keine mehr. Warum? — Frau Kern: Weil ich gesehen habe, dass oft die Eltern die Aufgaben machen. Kinder, denen zu Hause niemand helfen kann, haben dann Pech. Das ist nicht gerecht. — Herr Odabaşı: Das stimmt zwar, aber ohne Hausaufgaben weiß ich gar nicht mehr, was meine Kinder in der Schule machen. — Moderator: Ich gebe zu, bei uns zu Hause gab es wegen Mathe oft Streit. — Herr Odabaşı: Bei uns auch! Trotzdem lernen Kinder dadurch, sich ihre Zeit einzuteilen. Das brauchen sie später. — Frau Kern: Das können sie auch in der Schule lernen. Bei uns gibt es jeden Tag eine Stunde, in der alle selbstständig üben, und ich bin dabei. — Herr Odabaşı: Gut, das klingt vernünftig. Aber dafür braucht man eine Schule, die bis zum Nachmittag geht. — Moderator: Und die gibt es längst nicht überall.",
 fragen:[
  {q:"Hausaufgaben sind unfair für Kinder, denen niemand helfen kann.",opts:["Moderator", "Frau Kern", "Herr Odabaşı"],a:"Frau Kern",why:"\"Das ist nicht gerecht.\""},
  {q:"Durch Hausaufgaben erfahre ich, was die Kinder lernen.",opts:["Moderator", "Frau Kern", "Herr Odabaşı"],a:"Herr Odabaşı",why:"\"ohne Hausaufgaben weiß ich gar nicht mehr, was meine Kinder in der Schule machen\"."},
  {q:"Hausaufgaben haben in meiner Familie zu Streit geführt.",opts:["nur der Moderator", "nur Herr Odabaşı", "der Moderator und Herr Odabaşı"],a:"der Moderator und Herr Odabaşı",why:"Herr Odabaşı antwortet: \"Bei uns auch!\""},
  {q:"Kinder lernen durch Hausaufgaben, ihre Zeit zu planen.",opts:["Moderator", "Frau Kern", "Herr Odabaşı"],a:"Herr Odabaşı",why:"\"sich ihre Zeit einzuteilen\"."},
  {q:"Üben sollten die Kinder in der Schule.",opts:["Moderator", "Frau Kern", "Herr Odabaşı"],a:"Frau Kern",why:"Bei ihr üben alle jeden Tag eine Stunde in der Schule."}
 ]},

/* ========================= B2 ========================================== */
{l:"B2",id:"Teil 1:B2:5",teil:"Teil 4",typ:"Multiple Choice",sprecher:"Radiobeitrag",
 text:"Wer in diesen Wochen versucht, einen Handwerker zu finden, braucht Geduld — und oft mehr als das. Die Wartezeiten liegen im Bundesdurchschnitt bei etwa drei Monaten, in ländlichen Regionen teilweise deutlich darüber. Interessant ist dabei, dass es nicht in erster Linie an der Auftragslage liegt. Die ist zwar gut, aber nicht außergewöhnlich. Das eigentliche Problem sitzt eine Ebene tiefer: Es fehlen die Auszubildenden. Auf hundert offene Ausbildungsplätze im Bauhandwerk kommen derzeit rund sechzig Bewerbungen. Die Betriebe reagieren unterschiedlich. Manche zahlen inzwischen Prämien für die erfolgreiche Vermittlung neuer Lehrlinge durch die eigene Belegschaft. Andere setzen darauf, Quereinsteiger nachzuqualifizieren, was jedoch Zeit kostet, die man eigentlich nicht hat. Ökonomen warnen davor, allein auf höhere Löhne zu setzen. Entscheidend sei, ob es gelingt, das Image dieser Berufe zu verändern — und das dauert erfahrungsgemäß eine Generation.",
 fragen:[
  {q:"Worin liegt laut Beitrag die Hauptursache der langen Wartezeiten?",opts:["in einer außergewöhnlich guten Auftragslage","im Mangel an Auszubildenden","in gestiegenen Materialpreisen"],a:"im Mangel an Auszubildenden",why:"\"Das eigentliche Problem ... Es fehlen die Auszubildenden.\" Die Auftragslage sei \"gut, aber nicht außergewöhnlich\"."},
  {q:"Wie ist das Verhältnis von Ausbildungsplätzen zu Bewerbungen?",opts:["100 zu 60","60 zu 100","100 zu 160"],a:"100 zu 60",why:"\"Auf hundert offene Ausbildungsplätze ... rund sechzig Bewerbungen.\""},
  {q:"Was tun manche Betriebe konkret?",opts:["Sie zahlen Prämien für vermittelte Lehrlinge.","Sie stellen keine Lehrlinge mehr ein.","Sie verkürzen die Ausbildung."],a:"Sie zahlen Prämien für vermittelte Lehrlinge.",why:"\"Prämien für die erfolgreiche Vermittlung neuer Lehrlinge durch die eigene Belegschaft\"."},
  {q:"Welchen Nachteil hat die Nachqualifizierung von Quereinsteigern?",opts:["Sie ist rechtlich nicht erlaubt.","Sie kostet Zeit, die fehlt.","Die Quereinsteiger bleiben selten."],a:"Sie kostet Zeit, die fehlt.",why:"\"was jedoch Zeit kostet, die man eigentlich nicht hat\"."},
  {q:"Wovor warnen Ökonomen?",opts:["davor, sich allein auf höhere Löhne zu verlassen","davor, das Image der Berufe zu verändern","davor, Prämien zu zahlen"],a:"davor, sich allein auf höhere Löhne zu verlassen",why:"\"Ökonomen warnen davor, allein auf höhere Löhne zu setzen.\""}
 ]},

{l:"B2",id:"Teil 4:B2:5",teil:"Teil 3",typ:"Wer sagt was?",sprecher:"Diskussion: Moderatorin, Herr Falk, Frau Doreen",
 text:"Moderatorin: Herr Falk, Sie fordern kostenlosen Nahverkehr. Warum? — Herr Falk: Weil wir seit Jahren über Verkehrswende reden und trotzdem kaum jemand umsteigt. Solange die Fahrkarte teurer ist als das Benzin für dieselbe Strecke, wird sich daran nichts ändern. — Frau Doreen: Das klingt gut, greift aber zu kurz. In meiner Region fährt der Bus dreimal am Tag. Ob der nun kostenlos ist oder nicht, ist völlig gleichgültig — er ist einfach nicht da, wenn man ihn braucht. Erst das Angebot, dann der Preis. — Herr Falk: Aber das eine schließt das andere doch nicht aus. — Frau Doreen: In der Theorie nicht. In der Praxis konkurrieren beide um dasselbe Budget, und ich habe erlebt, wohin das führt: Nulltarif in der Stadt, während auf dem Land die letzte Linie gestrichen wird. — Moderatorin: Herr Falk, ein Einwand dazu? — Herr Falk: Nur der, dass ich die Finanzierung nicht aus dem Verkehrsetat nehmen würde, sondern aus der Pendlerpauschale. Dann entfällt der Konflikt.",
 fragen:[
  {q:"Wer nennt den Preisvergleich mit dem Auto als zentrales Argument?",opts:["Herr Falk","Frau Doreen","beide"],a:"Herr Falk",why:"\"Solange die Fahrkarte teurer ist als das Benzin für dieselbe Strecke ...\""},
  {q:"Wer hält das Angebot für wichtiger als den Preis?",opts:["Herr Falk","Frau Doreen","beide"],a:"Frau Doreen",why:"\"Erst das Angebot, dann der Preis.\""},
  {q:"Wer argumentiert mit eigenen Beobachtungen aus einer Region?",opts:["Herr Falk","Frau Doreen","beide"],a:"Frau Doreen",why:"\"In meiner Region fährt der Bus dreimal am Tag\" und \"ich habe erlebt, wohin das führt\"."},
  {q:"Wer befürchtet, dass Stadt und Land gegeneinander ausgespielt werden?",opts:["Herr Falk","Frau Doreen","beide"],a:"Frau Doreen",why:"\"Nulltarif in der Stadt, während auf dem Land die letzte Linie gestrichen wird.\""},
  {q:"Wer schlägt eine konkrete Gegenfinanzierung vor?",opts:["Herr Falk","Frau Doreen","beide"],a:"Herr Falk",why:"Er würde das Geld aus der Pendlerpauschale nehmen, nicht aus dem Verkehrsetat."}
 ]}
];
