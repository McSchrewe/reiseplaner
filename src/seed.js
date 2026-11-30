// Startdaten aus dem Excel-Reiseplaner (Stand Nov. 2026): Bali · Gilis · Komodo, Abflug Sa 4.9.2027, 20 Nächte, Budget Mittel.
// Alle Daten sind relativ zur Route: Ändert ihr Abflug oder Nächte, wandern Tagesprogramm, Platzhalter-Buchungen und Fristen mit.
// IDs sind fest, damit beide Handys dieselben Einträge haben und sich beim Abgleich nichts verdoppelt.
window.RP_SEED = (() => {
  const wv = (q) => 'https://de.wikivoyage.org/w/index.php?search=' + encodeURIComponent(q);
  const trip = { name: 'Bali · Gilis · Komodo', start: '2027-09-04', end: '2027-09-24', rate: 20000, budget: 7275, tz: 'Asia/Makassar',
    bplan: { 'Flüge': 2520, 'Einreise': 65, 'Unterkunft': 1170, 'Touren': 1020, 'Transport': 349, 'Essen & Trinken': 960, 'Aktivitäten': 300, 'Sonstiges': 230, 'Puffer': 661 },
    // Route B (Segeltörn): ein Inlandsflug weniger, Törn statt Komodo-Tour, 3 Tage Essen an Bord, Nusa-Penida-Tour, Puffer 10 %
    route: 'A',
    bplanB: { 'Flüge': 2360, 'Einreise': 65, 'Unterkunft': 1085, 'Touren': 750, 'Transport': 349, 'Essen & Trinken': 820, 'Aktivitäten': 440, 'Sonstiges': 230, 'Puffer': 610 } };

  // Stationen in Reihenfolge. key = Name in der Wege-Bibliothek.
  const stops = [
    { id: 'st-anreise', name: '✈ Anreise', key: 'Flughafen Denpasar', fly: 1, nights: 1, region: 'Düsseldorf → Denpasar', note: 'Nachtflug, Ankunft am nächsten Tag am Flughafen Denpasar (DPS). Zeitunterschied im September: +6 Std.' },
    { id: 'st-ubud', name: 'Ubud', nights: 0, region: 'Zentralbali', maps: 'Ubud, Bali', guide: wv('Ubud'), note: 'Optional (0 Nächte = nicht im Plan). Kulturzentrum Balis: Tempel, Tanz und Kunsthandwerk, lebendig, aber trubelig.\nTop: Reisterrassen Tegallalang, Tirta Empul, Legong-Tanz.\nUnterkunft Mittelklasse ca. 70 € pro Nacht.' },
    { id: 'st-sidemen', name: 'Sidemen', nights: 4, region: 'Ostbali', maps: 'Sidemen, Bali', guide: wv('Sidemen'), note: 'Reisterrassen unter dem Vulkan Agung, ruhig und ursprünglich.\nTop: Reisfeld-Spaziergang, Muttertempel Besakih, Wasserpalast Tirta Gangga, Tagesausflug nach Ubud.\nAbends kann es kühl werden.' },
    { id: 'st-amed', name: 'Amed', nights: 3, region: 'Nordostbali', maps: 'Amed, Bali', guide: wv('Amed'), note: 'Entspanntes Fischerdorf mit schwarzem Sand, Schnorcheln direkt vom Strand.\nTop: Wrack USAT Liberty in Tulamben, Sonnenaufgang, Hausriffe.' },
    { id: 'st-gili', name: 'Gili Air / Meno', key: 'Gili Air/Meno', nights: 4, nightsB: 3, region: 'Lombok', maps: 'Gili Air, Lombok', guide: wv('Gili-Inseln'), note: 'Autofreie Inseln, türkises Wasser, Schildkröten.\nTop: Schnorcheln, Inselrunde mit dem Fahrrad, Sonnenuntergang auf der Westseite. Gili Meno ist die ruhigste der drei Inseln.' },
    { id: 'st-lbj1', name: 'Labuan Bajo', var: 'A', nights: 1, region: 'Flores', maps: 'Labuan Bajo, Flores', guide: wv('Labuan Bajo'), note: 'Hafenstadt und Tor zum Komodo-Nationalpark. Ankunft, Abend am Hafen.\nTop: Sonnenuntergang am Hafen, Höhle Batu Cermin.' },
    { id: 'st-komodo', name: 'Komodo-Bootstour', key: 'Komodo-Boot', var: 'A', nights: 2, region: 'Komodo-Nationalpark', maps: 'Komodo National Park', guide: wv('Komodo-Nationalpark'), note: 'UNESCO-Welterbe: Warane, Mantas und ein rosa Strand. Übernachtung an Bord (im Tourpreis).\nTop: Padar zum Sonnenaufgang, Pink Beach, Komodowarane mit Ranger, Manta Point.\nGeschlossene Schuhe, Stirnlampe und Mittel gegen Reiseübelkeit mitnehmen.' },
    { id: 'st-lbj2', name: 'Labuan Bajo (nach Tour)', nights: 1, region: 'Flores', maps: 'Labuan Bajo, Flores', guide: wv('Labuan Bajo'), note: 'Erholen nach der Tour, Hafenpromenade.' },
    { id: 'st-lembongan', name: 'Nusa Lembongan', nights: 0, nightsB: 2, region: 'vor Bali', maps: 'Nusa Lembongan, Bali', guide: wv('Nusa Lembongan'), note: 'In der Segeltörn-Route mit 2 Nächten dabei, im Original optional. Kleine Insel mit Mangroven und klarem Wasser, 30 min Fast Boat ab Sanur.\nTop: Tagestour nach Nusa Penida (Mantas, Kelingking Beach), Devil\'s Tear, Mangroven-Kajak.\nUnterkunft Mittelklasse ca. 75 € pro Nacht.' },
    { id: 'st-uluwatu', name: 'Uluwatu', nights: 3, nightsB: 2, region: 'Südbali', maps: 'Uluwatu, Bali', guide: wv('Uluwatu'), note: 'Klippen, Surfstrände und der Kecak-Feuertanz.\nTop: Uluwatu-Tempel, Melasti und Bingin Beach, Seafood in Jimbaran, optional Bali Wake Park.' },
    { id: 'st-segel', name: '⛵ Segeltörn Lombok → Komodo', key: 'Segeltörn', var: 'B', ord: 5.5, nights: 3, region: 'Lombok · Sumbawa · Komodo', maps: 'Satonda Island', alias: ['st-komodo', 'st-lbj1'], note: '4 Tage, 3 Nächte an Bord eines Phinisi-Segelboots, endet in Labuan Bajo. Ersetzt den Fahrtag Gili → Labuan Bajo und die Komodo-Tour.\nTop: Walhaie in der Saleh-Bucht, Kratersee auf Satonda oder Wasserfall auf Moyo, Komodowarane, Pink Beach, Padar.\nQualität schwankt stark: eigene Kabine wählen, aktuelle Bewertungen lesen. Abfahrtstage je Anbieter (z. B. Mi und Sa).' },
    { id: 'st-heim', name: '✈ Heimflug', key: 'Flughafen Denpasar', fly: 1, nights: 1, region: 'Denpasar → Düsseldorf', note: 'Abends Rückflug, Ankunft in Düsseldorf am nächsten Tag.' },
  ];

  // Wege-Bibliothek: Verkehrsmittel, Dauer (Std., inkl. Wartezeit, geschätzt), Tipp
  const legs = {
    'Flughafen Denpasar → Ubud': ['🚐 Fahrer', 1.5, 'Fahrer vorab buchen, Ankunft oft im Feierabendverkehr'],
    'Flughafen Denpasar → Sidemen': ['🚐 Fahrer', 2, 'Fahrer vorab buchen'],
    'Flughafen Denpasar → Amed': ['🚐 Fahrer', 3, ''],
    'Ubud → Sidemen': ['🚐 Fahrer', 1.5, 'Unterwegs Halt an Tempeln oder Reisterrassen'],
    'Ubud → Amed': ['🚐 Fahrer', 2.5, ''],
    'Sidemen → Amed': ['🚐 Fahrer', 1.5, 'Stopp am Wasserpalast Tirta Gangga möglich'],
    'Sidemen → Gili Air/Meno': ['🚐 Fahrer + ⛴ Fast Boat', 3.5, 'Über Padang Bai'],
    'Amed → Gili Air/Meno': ['⛴ Fast Boat', 1.5, 'Nur wenige Boote pro Tag, Abfahrt beim Buchen prüfen'],
    'Amed → Labuan Bajo': ['🚐 Fahrer + ✈ Flug', 5, 'Ca. 2,5 h zum Flughafen, Flug ca. 1 h 15 min'],
    'Gili Air/Meno → Segeltörn': ['⛵ Abholung + Segelboot', 2, 'Abholung meist inklusive, je nach Anbieter ab Gili, Senggigi oder Ostlombok'],
    'Segeltörn → Labuan Bajo (nach Tour)': ['⛵ Segelboot', 0, 'Ankunft meist am Nachmittag von Tag 4'],
    'Gili Air/Meno → Labuan Bajo': ['⛴ Boot + 🚐 + ✈ Flug', 6, 'Boot nach Padang Bai, Fahrer zum Flughafen, Flug ca. 1 h 15 min. Puffer einplanen, späten Flug wählen.'],
    'Gili Air/Meno → Nusa Lembongan': ['⛴ Fast Boat', 2.5, 'Direkte Boote je nach Saison'],
    'Gili Air/Meno → Uluwatu': ['⛴ Fast Boat + 🚐 Fahrer', 3.5, 'Boot nach Padang Bai oder Sanur, dann Fahrer'],
    'Labuan Bajo → Komodo-Boot': ['🛥 Tourboot', 0.5, 'Abholung meist am Hafen oder Hotel'],
    'Komodo-Boot → Labuan Bajo (nach Tour)': ['🛥 Tourboot', 0.5, 'Rückkehr meist am Nachmittag'],
    'Labuan Bajo (nach Tour) → Nusa Lembongan': ['✈ Flug + 🚐 + ⛴', 4, 'Flug nach Bali, Fahrer nach Sanur, Fast Boat ca. 30 min'],
    'Labuan Bajo (nach Tour) → Uluwatu': ['✈ Flug + 🚐 Fahrer', 2.5, 'Flug ca. 1 h 15 min, dann ca. 45 min Fahrt'],
    'Komodo-Boot → Uluwatu': ['✈ Flug + 🚐 Fahrer', 3, ''],
    'Nusa Lembongan → Uluwatu': ['⛴ Fast Boat + 🚐 Fahrer', 2, ''],
    'Uluwatu → Flughafen Denpasar': ['🚐 Fahrer', 1, 'Mind. 3 h vor Abflug am Flughafen sein'],
    'Nusa Lembongan → Flughafen Denpasar': ['⛴ Fast Boat + 🚐 Fahrer', 2, ''],
    'Gili Air/Meno → Flughafen Denpasar': ['⛴ Boot + 🚐 Fahrer', 4, ''],
  };

  // Platzhalter-Buchungen (Status „Idee“ = noch zu buchen). auto: Datum folgt der Route, bis ihr den Status ändert.
  const S = 'Schätzung aus dem Planer (Mittelklasse). ';
  const hotel = (st, name, perN, n, v) => Object.assign({ id: 'bk-hotel-' + st.slice(3), kind: 'hotel', title: 'Unterkunft ' + name, stop: st, auto: 'stay', ain: '14:00', aout: '11:00', perN, price: perN * n, cur: 'EUR', bcat: 'Unterkunft', note: S + perN + ' € pro Nacht, der Preis folgt den Nächten. Auf kostenlose Stornierung achten.' }, v ? { var: v } : {});
  const books = [
    { id: 'bk-hinflug', kind: 'flight', title: 'Hinflug Düsseldorf → Denpasar', auto: 'tripStart', overnight: 1, price: 2200, cur: 'EUR', bcat: 'Flüge', note: S + '1.100 € p. P. hin und zurück. Richtwert September: ab 996 € p. P. (check24, Nov. 2026). Preisalarm setzen.' },
    { id: 'bk-transfer-sidemen', kind: 'transfer', title: 'Fahrer Flughafen → Sidemen', stop: 'st-sidemen', auto: 'arr', bcat: 'Transport', note: 'Ca. 2 Std. Fahrer vorab buchen, Ankunft oft im Feierabendverkehr.' },
    hotel('st-sidemen', 'Sidemen', 70, 4),
    { id: 'bk-transfer-amed', kind: 'transfer', title: 'Fahrer Sidemen → Amed', stop: 'st-amed', auto: 'arr', bcat: 'Transport', note: 'Ca. 1,5 Std. Stopp am Wasserpalast Tirta Gangga möglich.' },
    hotel('st-amed', 'Amed', 60, 3),
    { id: 'bk-boot-gili', kind: 'boat', title: 'Fast Boat Amed → Gili Air', stop: 'st-gili', auto: 'arr', atime: '09:30', bcat: 'Transport', note: 'Ab Amed fahren nur wenige Boote pro Tag. Abfahrtszeit beim Buchen prüfen (geplant: 9:30 Uhr), Fahrt ca. 1,5 Std.' },
    hotel('st-gili', 'Gili Air / Meno', 75, 4),
    { id: 'bk-boot-padangbai', var: 'A', kind: 'boat', title: 'Boot Gili → Padang Bai + Fahrer zum Flughafen', stop: 'st-lbj1', auto: 'arr', bcat: 'Transport', note: 'Früh starten: Boote sind oft verspätet. Bis Labuan Bajo insgesamt ca. 6 Std.' },
    { id: 'bk-flug-lbj', var: 'A', kind: 'flight', title: 'Flug Denpasar → Labuan Bajo', stop: 'st-lbj1', auto: 'arr', price: 160, cur: 'EUR', bcat: 'Flüge', note: S + '80 € p. P. pro Strecke (hin und zurück 154–161 $, Expedia 2026). Späten Flug wählen, ca. 1 Std. 15 min. Erst buchen, wenn der Tour-Termin steht.' },
    hotel('st-lbj1', 'Labuan Bajo', 70, 1, 'A'),
    { id: 'bk-komodo', var: 'A', kind: 'activity', title: 'Komodo-Bootstour 3 Tage / 2 Nächte', stop: 'st-komodo', auto: 'stay', overnight: 1, price: 900, cur: 'EUR', bcat: 'Touren', note: S + '450 € p. P. inkl. Essen, dazu Parkgebühr und Trinkgeld für die Crew ca. 60 € p. P. Seit April 2026 Tageslimit 1.000 Besucher, die Genehmigung läuft über den Anbieter. Abholung meist am Hafen oder Hotel.' },
    hotel('st-lbj2', 'Labuan Bajo (nach Tour)', 70, 1),
    { id: 'bk-flug-dps', kind: 'flight', title: 'Flug Labuan Bajo → Denpasar', stop: 'st-lbj2', auto: 'dep', price: 160, cur: 'EUR', bcat: 'Flüge', note: S + '80 € p. P.' },
    { id: 'bk-transfer-uluwatu', var: 'A', kind: 'transfer', title: 'Fahrer Flughafen → Uluwatu', stop: 'st-uluwatu', auto: 'arr', bcat: 'Transport', note: 'Ca. 45 min.' },
    hotel('st-uluwatu', 'Uluwatu', 90, 3),
    { id: 'bk-kecak', kind: 'activity', title: 'Kecak-Tanz am Uluwatu-Tempel', stop: 'st-uluwatu', auto: 'arr', aoff: 1, bcat: 'Aktivitäten', atime: '18:00', note: 'Feuertanz zum Sonnenuntergang an den Klippen, täglich meist gegen 18 Uhr. Tickets vor Ort, früh da sein für gute Plätze. Auf die Affen aufpassen.' },
    { id: 'bk-transfer-heim', kind: 'transfer', title: 'Fahrer Uluwatu → Flughafen', stop: 'st-heim', auto: 'arr', bcat: 'Transport', note: 'Ca. 1 Std. Mindestens 3 Std. vor Abflug am Flughafen sein.' },
    // Route B: Segeltörn, Nusa Lembongan
    { id: 'bk-segel', var: 'B', kind: 'activity', title: 'Segeltörn Lombok → Labuan Bajo (4 Tage / 3 Nächte)', stop: 'st-segel', auto: 'stay', overnight: 1, price: 13000000, cur: 'IDR', bcat: 'Touren', note: 'Schätzung: Gruppenreise 3,6 bis 6,5 Mio. IDR p. P. (komodoresort.com, 2026), mit eigener Kabine eher am oberen Ende. Teils extra: Walhaie ca. 200.000 IDR p. P., Moyo oder Satonda 200.000 bis 275.000 IDR p. P. (komodoluxury.com), dazu Nationalpark und Trinkgeld für die Crew. Abholung und Abfahrtstag beim Anbieter klären.' },
    { id: 'bk-boot-lembongan', var: 'B', kind: 'boat', title: 'Fahrer Flughafen → Sanur + Fast Boat nach Lembongan', stop: 'st-lembongan', auto: 'arr', bcat: 'Transport', note: 'Nach der Landung ca. 30 bis 45 min nach Sanur, Boot ca. 30 min. Flug aus Labuan Bajo möglichst vormittags.' },
    hotel('st-lembongan', 'Nusa Lembongan', 75, 2, 'B'),
    { id: 'bk-penida', var: 'B', kind: 'activity', title: 'Tagestour Nusa Penida: Mantas + Kelingking', stop: 'st-lembongan', auto: 'arr', aoff: 1, price: 140, cur: 'EUR', bcat: 'Aktivitäten', note: 'Schätzung 70 € p. P. Ab Lembongan gibt es Schnorcheltouren zur Manta Bay ab ca. 33 $ p. P., kombiniert mit Landtour (Kelingking, Angel Billabong, Broken Beach) deutlich mehr. Mantas sind nicht garantiert.' },
    { id: 'bk-transfer-lembongan-ulu', var: 'B', kind: 'transfer', title: 'Fast Boat Lembongan → Sanur + Fahrer nach Uluwatu', stop: 'st-uluwatu', auto: 'arr', bcat: 'Transport', note: 'Boot ca. 30 min, Fahrt ca. 1 Std.' },
    { id: 'bk-rueckflug', kind: 'flight', title: 'Rückflug Denpasar → Düsseldorf', auto: 'tripEnd', overnight: 1, bcat: 'Flüge', note: 'Preis steckt im Hinflug (hin und zurück).' },
  ];

  // Tagesprogramm: Station, Tag am Ort, Typ (hl = Highlight, chill = Chillen, travel = Reisetag), Programm
  const plan = [
    ['st-ubud', 1, 'travel', 'Anreise nach Ubud (ca. 1,5 Std. ab Flughafen), abends Spaziergang durchs Zentrum'],
    ['st-ubud', 2, 'hl', 'Reisterrassen Tegallalang früh morgens, nachmittags Affenwald'],
    ['st-ubud', 3, 'hl', 'Wassertempel Tirta Empul, abends Legong-Tanz'],
    ['st-ubud', 4, 'chill', 'Kochkurs oder Yoga, Massage'],
    ['st-ubud', 5, 'chill', 'Café-Hopping, Kunstmarkt'],
    ['st-sidemen', 1, 'travel', 'Ankunft, mit Fahrer nach Sidemen, Spaziergang durch die Reisterrassen'],
    ['st-sidemen', 2, 'chill', 'Ausschlafen, Pool, Blick auf den Agung'],
    ['st-sidemen', 3, 'hl', 'Muttertempel Besakih + Wasserpalast Tirta Gangga (mit Fahrer)'],
    ['st-sidemen', 4, 'hl', 'Tagesausflug Ubud: Markt, Affenwald, abends Tanzvorführung'],
    ['st-sidemen', 5, 'chill', 'Weberei im Dorf besuchen, Kochkurs'],
    ['st-amed', 1, 'travel', 'Fahrt nach Amed (ca. 1,5 Std.), nachmittags Strand'],
    ['st-amed', 2, 'hl', 'Schnorcheln am Schiffswrack USAT Liberty in Tulamben'],
    ['st-amed', 3, 'chill', 'Strand, Massage, Sonnenuntergang'],
    ['st-amed', 4, 'chill', 'Sonnenaufgang am Strand, Schnorcheln vor der Haustür'],
    ['st-gili', 1, 'travel', 'Fast Boat nach Gili (ca. 1,5 Std.), Insel mit dem Fahrrad erkunden'],
    ['st-gili', 2, 'hl', 'Schnorcheln mit Schildkröten'],
    ['st-gili', 3, 'chill', 'Strandtag'],
    ['st-gili', 4, 'chill', 'Strandtag, Sonnenuntergang auf der Westseite'],
    ['st-gili', 5, 'hl', 'Bootstour zu allen drei Gili-Inseln'],
    ['st-lbj1', 1, 'travel', 'Fast Boat nach Padang Bai, Flug nach Labuan Bajo (späten Flug wählen, Boote sind oft verspätet)', 'A'],
    ['st-lbj1', 2, 'chill', 'Höhle Batu Cermin, Sonnenuntergang am Hafen', 'A'],
    ['st-komodo', 1, 'hl', 'Bootstour Tag 1: Padar, Pink Beach', 'A'],
    ['st-komodo', 2, 'hl', 'Bootstour Tag 2: Komodowarane, Manta Point', 'A'],
    ['st-komodo', 3, 'hl', 'Bootstour Tag 3: Schnorcheln an abgelegenen Riffen', 'A'],
    ['st-lbj2', 1, 'hl', 'Letzter Bootstag: Schnorcheln, zurück in Labuan Bajo', 'A'],
    ['st-lbj2', 2, 'chill', 'Ausschlafen, Hafenpromenade'],
    ['st-lembongan', 1, 'travel', 'Fast Boat ab Sanur (ca. 30 min)', 'A'],
    ['st-lembongan', 2, 'hl', 'Schnorcheln mit Mantas, Devil\'s Tear', 'A'],
    ['st-lembongan', 3, 'chill', 'Mangroven per Kajak, Strand'],
    ['st-uluwatu', 1, 'travel', 'Flug nach Bali, Anreise nach Uluwatu, Sonnenuntergang an den Klippen', 'A'],
    ['st-uluwatu', 2, 'hl', 'Strand (z. B. Bingin oder Melasti), abends Kecak-Tanz am Uluwatu-Tempel'],
    ['st-uluwatu', 3, 'chill', 'Strandtag oder Bali Wake Park'],
    ['st-uluwatu', 4, 'chill', 'Beach Club, Massage'],
    ['st-heim', 1, 'travel', 'Ausschlafen, packen, abends Rückflug'],
    // Route B
    ['st-segel', 1, 'travel', 'Abholung, Ablegen in Lombok, Schnorcheln bei Kenawa, Sonnenuntergang an Deck', 'B'],
    ['st-segel', 2, 'hl', 'Früh: Walhaie in der Saleh-Bucht, danach Satonda (Kratersee) oder Moyo (Wasserfall Mata Jitu)', 'B'],
    ['st-segel', 3, 'hl', 'Komodo: Warane mit Ranger, Pink Beach, Schnorcheln', 'B'],
    ['st-lbj2', 1, 'hl', 'Padar zum Sonnenaufgang, Manta Point, nachmittags Ankunft in Labuan Bajo', 'B', 'b'],
    ['st-lembongan', 1, 'travel', 'Flug nach Bali, Fahrer nach Sanur, Fast Boat nach Lembongan, abends Devil\'s Tear', 'B', 'b'],
    ['st-lembongan', 2, 'hl', 'Tagestour Nusa Penida: Schnorcheln mit Mantas, Kelingking Beach', 'B', 'b'],
    ['st-uluwatu', 1, 'travel', 'Boot zurück nach Sanur, Fahrer nach Uluwatu, Sonnenuntergang an den Klippen', 'B', 'b'],
  ];

  // Wunschliste: Name, Station, Art, Dauer (Std.), Kartensuche, Tipp
  const wish = [
    ['Reisterrassen Tegallalang', 'st-ubud', 'Natur', 2, 'Tegallalang Rice Terrace Bali', 'Früh morgens vor den Bussen kommen'],
    ['Wassertempel Tirta Empul', 'st-ubud', 'Kultur', 2, 'Tirta Empul Temple Bali', 'Heiliger Quelltempel mit Reinigungsritual. Sarong mitbringen oder leihen.'],
    ['Affenwald Ubud', 'st-ubud', 'Natur', 1.5, 'Sacred Monkey Forest Sanctuary Ubud', 'Nichts Loses in der Hand halten, Sonnenbrille einstecken'],
    ['Legong-Tanz am Abend', 'st-ubud', 'Kultur', 1.5, 'Ubud Palace', ''],
    ['Rafting auf dem Ayung', 'st-ubud', 'Abenteuer', 4, 'Ayung River Rafting Bali', ''],
    ['Balinesischer Kochkurs', 'st-sidemen', 'Essen', 4, 'Sidemen Bali', ''],
    ['Muttertempel Besakih', 'st-sidemen', 'Kultur', 3, 'Pura Besakih Bali', 'Balis größter Tempelkomplex. Mit Fahrer kombinieren.'],
    ['Wasserpalast Tirta Gangga', 'st-sidemen', 'Kultur', 2, 'Tirta Gangga Water Palace Bali', 'Trittsteine und Koi. Am späten Nachmittag ruhiger.'],
    ['Reisfeld-Wanderung', 'st-sidemen', 'Natur', 3, 'Sidemen Bali', ''],
    ['Schnorcheln am Wrack USAT Liberty', 'st-amed', 'Wasser', 3, 'USAT Liberty Shipwreck Tulamben', 'Wrack nahe am Ufer. Früh am Morgen ist das Wasser klarer.'],
    ['Tauchschnupperkurs', 'st-gili', 'Wasser', 4, 'Gili Air', ''],
    ['Schnorcheln mit Schildkröten', 'st-gili', 'Wasser', 3, 'Gili Meno', ''],
    ['Inselrunde mit dem Fahrrad', 'st-gili', 'Natur', 2, 'Gili Air', ''],
    ['Halbtagestrip nach Gili Meno', 'st-gili', 'Entspannung', 4, 'Gili Meno', 'Ruhigste der drei Gilis, per Public Boat'],
    ['Strandtag ohne Plan', 'st-gili', 'Entspannung', 6, '', ''],
    ['Sonnenaufgang auf Padar', 'st-komodo', 'Natur', 2, 'Padar Island', 'Aussichtspunkt mit drei Buchten. Zum Sonnenaufgang hochlaufen, Stirnlampe mitnehmen.'],
    ['Komodowarane mit Ranger', 'st-komodo', 'Natur', 2, 'Komodo Island', 'Geschlossene Schuhe tragen'],
    ['Mantas am Manta Point', 'st-komodo', 'Wasser', 2, 'Manta Point Komodo', 'Strömung beachten, Crew fragen'],
    ['Pink Beach', 'st-komodo', 'Wasser', 2, 'Pink Beach Komodo', 'Schnorcheln direkt vom Strand'],
    ['Höhle Batu Cermin', 'st-lbj1', 'Natur', 1.5, 'Gua Batu Cermin Labuan Bajo', 'Spiegelhöhle nahe der Stadt, gut für den Ankunftstag'],
    ['Mantas & Devil\'s Tear', 'st-lembongan', 'Wasser', 4, 'Devil\'s Tear Nusa Lembongan', 'Devil\'s Tear am schönsten bei Sonnenuntergang'],
    ['Mangroven-Kajak', 'st-lembongan', 'Natur', 2, 'Mangrove Forest Nusa Lembongan', ''],
    ['Kecak-Tanz am Uluwatu-Tempel', 'st-uluwatu', 'Kultur', 2, 'Pura Luhur Uluwatu', 'Klippentempel. Auf die Affen aufpassen.'],
    ['Melasti Beach', 'st-uluwatu', 'Strand', 3, 'Melasti Beach Bali', 'Weißer Strand unter Kalkklippen, vormittags baden'],
    ['Bingin Beach', 'st-uluwatu', 'Strand', 3, 'Bingin Beach Bali', 'Kleine Bucht mit Surfern und Cafés. Treppen runter, bei Ebbe Felspools.'],
    ['Bali Wake Park', 'st-uluwatu', 'Abenteuer', 3, 'Bali Wake Park', 'Cable-Park in Benoa mit Kickern und Rails. Vorher prüfen, ob geöffnet.'],
    ['Seafood-Dinner am Strand von Jimbaran', 'st-uluwatu', 'Essen', 2, 'Jimbaran Beach Bali', ''],
    ['Balinesische Massage', 'st-uluwatu', 'Entspannung', 1.5, '', ''],
    ['Walhaie in der Saleh-Bucht', 'st-segel', 'Wasser', 2, 'Saleh Bay Sumbawa', 'Am aktivsten um Neumond. Fischer füttern die Tiere, das ist umstritten.', 'B'],
    ['Kratersee auf Satonda', 'st-segel', 'Natur', 1.5, 'Satonda Island', 'Salzwassersee im Krater einer Vulkaninsel'],
    ['Wasserfall Mata Jitu auf Moyo', 'st-segel', 'Natur', 2, 'Mata Jitu Waterfall Moyo Island', ''],
    ['Kelingking Beach auf Nusa Penida', 'st-lembongan', 'Natur', 3, 'Kelingking Beach Nusa Penida', 'Aussicht auf die Klippe in T-Rex-Form. Der Abstieg zum Strand ist steil und anstrengend.'],
  ];

  // Listen. To-dos: [Text, Kategorie, Tage vor Abflug, Notiz]
  const before = [
    ['Langstreckenflug buchen', 'Flüge', 240, 'Preisalarm setzen, September meist günstiger als August. https://www.google.com/travel/flights'],
    ['Komodo-Bootstour buchen', 'Touren', 180, 'Seit April 2026 Tageslimit 1.000 Besucher, die Genehmigung läuft über den Anbieter.', 'A'],
    ['Unterkünfte Gili und Uluwatu buchen', 'Unterkunft', 150, 'Die beliebtesten Orte zuerst, auf kostenlose Stornierung achten.'],
    ['Inlandsflüge Bali ↔ Labuan Bajo buchen', 'Flüge', 120, 'Erst wenn der Tour-Termin steht. Hinflug am Nachmittag (Boote oft verspätet).'],
    ['Restliche Unterkünfte buchen', 'Unterkunft', 120, 'Sidemen, Amed, Labuan Bajo (+ optionale Stationen).'],
    ['Reisepässe prüfen', 'Dokumente', 120, 'Ab Ankunft noch mindestens 6 Monate gültig.'],
    ['Impfstatus prüfen lassen', 'Gesundheit', 60, 'Hausarzt oder reisemedizinische Beratung.'],
    ['Auslandskrankenversicherung abschließen / prüfen', 'Dokumente', 60, 'Ggf. Reiserücktritt dazu. Notrufnummer danach unter Infos eintragen.'],
    ['Fast Boats buchen', 'Transport', 30, 'Ab Amed fahren nur wenige Boote pro Tag.'],
    ['Fahrer für Bali organisieren', 'Transport', 21, 'Transfers und Ausflugstage (Besakih, Tirta Gangga).'],
    ['e-VOA beantragen', 'Einreise', 14, '500.000 IDR p. P., nur über die offizielle Seite: https://evisa.imigrasi.go.id/'],
    ['Bali-Touristenabgabe online zahlen', 'Einreise', 14, '150.000 IDR p. P., QR-Code in der App anhängen: https://lovebali.baliprov.go.id/'],
    ['eSIM besorgen', 'Technik', 7, ''],
    ['Offline-Karten in Google Maps laden', 'Technik', 5, 'Bali, Lombok/Gilis, Labuan Bajo.'],
    ['Tickets und Bestätigungen in der App anhängen', 'Dokumente', 4, 'Bei der jeweiligen Buchung auf „Ticket / Beleg“ tippen. Danach einmal abgleichen.'],
    ['All-Indonesia-Ankunftskarte ausfüllen', 'Einreise', 3, 'Kostenlos, innerhalb von 3 Tagen vor Ankunft: https://allindonesia.imigrasi.go.id/'],
    ['Kreditkarten fürs Ausland freischalten, etwas Bargeld', 'Geld', 3, 'Zwei verschiedene Karten, getrennt aufbewahren.'],
    ['Zuhause: Pflanzen, Post, Schlüssel', 'Zuhause', 2, ''],
    ['Online-Check-in Hinflug', 'Flüge', 1, ''],
    ['Segeltörn Lombok → Labuan Bajo buchen', 'Touren', 180, 'Anbieter mit eigener Kabine wählen, aktuelle Bewertungen lesen. Abfahrtstage (z. B. Mi und Sa) mit den Gili-Nächten abgleichen.', 'B'],
    ['Unterkünfte in Labuan Bajo nach dem Erdbeben prüfen', 'Unterkunft', 120, 'Beim Beben (Stärke 7,7) am 15.8.2026 wurden mehrere Hotels in Labuan Bajo beschädigt. Zustand und neue Bewertungen prüfen.'],
  ];
  // Packliste: [Text, Kategorie, Menge, Gepäck (H = Handgepäck, K = Koffer), gemeinsam?, Tipp]
  const pack = [
    ['Reisepass', 'Dokumente', 1, 'H', 0, 'Ab Ankunft noch mind. 6 Monate gültig'],
    ['e-VOA-Bestätigung (PDF + Ausdruck)', 'Dokumente', 1, 'H', 0, ''],
    ['Bali-Abgabe: QR-Code', 'Dokumente', 1, 'H', 0, 'In der App anhängen'],
    ['Flugtickets / Boardingpässe', 'Dokumente', 1, 'H', 0, ''],
    ['Versicherungsnachweis + Notrufnummer', 'Dokumente', 1, 'H', 0, ''],
    ['Kreditkarten (2 verschiedene)', 'Dokumente', 2, 'H', 0, 'Getrennt aufbewahren'],
    ['Etwas Bargeld in Euro als Reserve', 'Dokumente', 1, 'H', 1, ''],
    ['Buchungsbestätigungen (offline)', 'Dokumente', 1, 'H', 1, 'In der App bei den Buchungen'],
    ['Impfpass', 'Dokumente', 1, 'H', 0, ''],
    ['T-Shirts / Tops', 'Kleidung', 7, 'K', 0, 'Waschen nach einer Woche einplanen'],
    ['Kurze Hosen / Röcke', 'Kleidung', 3, 'K', 0, ''],
    ['Leichte lange Hose', 'Kleidung', 1, 'K', 0, 'Für Tempel und abends gegen Mücken'],
    ['Unterwäsche', 'Kleidung', 8, 'K', 0, ''],
    ['Socken', 'Kleidung', 3, 'K', 0, ''],
    ['Leichter Pullover / Jacke', 'Kleidung', 1, 'H', 0, 'Klimaanlage im Flugzeug, kühle Abende in Sidemen'],
    ['Dünne Regenjacke', 'Kleidung', 1, 'K', 0, ''],
    ['Schlafsachen', 'Kleidung', 2, 'K', 0, ''],
    ['Sarong / großes Tuch', 'Kleidung', 1, 'K', 0, 'Tempel: Schultern und Knie bedecken'],
    ['Flip-Flops / Sandalen', 'Kleidung', 1, 'K', 0, ''],
    ['Geschlossene Schuhe', 'Kleidung', 1, 'K', 0, 'Für Komodo und den Aufstieg auf Padar'],
    ['Kappe / Sonnenhut', 'Kleidung', 1, 'K', 0, ''],
    ['Badesachen', 'Strand & Wasser', 2, 'K', 0, ''],
    ['UV-Shirt / Rashguard', 'Strand & Wasser', 1, 'K', 0, 'Sonnenschutz beim Schnorcheln'],
    ['Schnorchelmaske (eigene)', 'Strand & Wasser', 1, 'K', 0, 'Sitzt meist besser als Leihmasken'],
    ['Riffschuhe', 'Strand & Wasser', 1, 'K', 0, ''],
    ['Mikrofaser-Handtuch', 'Strand & Wasser', 1, 'K', 0, ''],
    ['Dry Bag (wasserdichter Beutel)', 'Strand & Wasser', 1, 'K', 1, 'Für Bootstouren'],
    ['Sonnenbrille', 'Strand & Wasser', 1, 'H', 0, ''],
    ['Wasserdichte Handyhülle', 'Strand & Wasser', 1, 'H', 0, ''],
    ['Riffschonende Sonnencreme (LSF 50)', 'Gesundheit & Drogerie', 3, 'K', 1, 'Anzahl Flaschen'],
    ['After-Sun', 'Gesundheit & Drogerie', 1, 'K', 1, ''],
    ['Mückenschutz (tropentauglich)', 'Gesundheit & Drogerie', 2, 'K', 1, ''],
    ['Reiseapotheke (Pflaster, Desinfektion, Magen-Darm, Schmerzmittel)', 'Gesundheit & Drogerie', 1, 'K', 1, 'Mit Hausarzt oder Apotheke abstimmen'],
    ['Persönliche Medikamente', 'Gesundheit & Drogerie', 1, 'H', 0, 'Ins Handgepäck'],
    ['Mittel gegen Reiseübelkeit', 'Gesundheit & Drogerie', 1, 'H', 1, 'Für Bootsfahrten'],
    ['Kulturbeutel (Zahnbürste etc.)', 'Gesundheit & Drogerie', 1, 'K', 0, ''],
    ['Handdesinfektion', 'Gesundheit & Drogerie', 2, 'H', 1, ''],
    ['Ohrstöpsel & Schlafmaske', 'Gesundheit & Drogerie', 1, 'H', 0, 'Für den Langstreckenflug'],
    ['Handy + Ladekabel', 'Technik', 1, 'H', 0, ''],
    ['Powerbank', 'Technik', 1, 'H', 0, 'Nur im Handgepäck erlaubt'],
    ['Kopfhörer', 'Technik', 1, 'H', 0, ''],
    ['Kamera / Action-Cam + Speicherkarten', 'Technik', 1, 'H', 1, ''],
    ['Mehrfachsteckdose', 'Technik', 1, 'K', 1, 'Adapter nicht nötig (Typ C/F, 230 V)'],
    ['E-Reader / Buch', 'Technik', 1, 'H', 0, ''],
    ['Stirnlampe', 'Technik', 1, 'K', 1, 'Padar-Aufstieg zum Sonnenaufgang'],
    ['Tagesrucksack', 'Sonstiges', 1, 'H', 0, ''],
    ['Wiederbefüllbare Wasserflasche', 'Sonstiges', 1, 'H', 0, ''],
    ['Kleines Vorhängeschloss', 'Sonstiges', 1, 'K', 1, ''],
    ['Wäschebeutel + Waschmittel-Tube', 'Sonstiges', 1, 'K', 1, ''],
    ['Kugelschreiber (Formulare)', 'Sonstiges', 1, 'H', 1, ''],
    ['Snacks für den Flug', 'Sonstiges', 1, 'H', 1, ''],
  ];
  const docs = ['Reisepass-Kopien (beide)', 'e-VOA-Bestätigungen', 'Bali-Abgabe: QR-Codes', 'Flugtickets', 'Versicherungsnachweis', 'Buchungsbestätigungen Unterkünfte', 'Komodo-Tour-Voucher', 'Impfpässe (Foto)'];
  // Unterwegs: [Text, Kategorie, Tage vor Rückkehr oder null, Notiz]
  const road = [
    ['Bargeld abheben (Rupiah, kleine Scheine)', 'Geld', null, 'Für Warungs, Boote, Parkgebühren und Trinkgeld.'],
    ['Fast Boat ab Gili am Vortag bestätigen', 'Transport', null, '', 'A'],
    ['Trinkgeld für die Komodo-Crew bereithalten', 'Geld', null, 'Auch auf dem Segeltörn üblich.'],
    ['Wäsche waschen lassen', 'Sonstiges', null, 'Nach etwa einer Woche, z. B. auf Gili.'],
    ['Online-Check-in Rückflug', 'Flüge', 2, ''],
    // Neue Einträge immer ans Ende: die IDs hängen an der Position
    ['Abholung für den Segeltörn am Vortag bestätigen', 'Transport', null, '', 'B'],
  ];

  // Infos und Notfall
  const infos = [
    { id: 'inf-notfall', pinned: 1, title: '🆘 Notfall', text: 'Allgemeiner Notruf: 112 (leitet weiter)\nPolizei: 110\nAmbulanz: 118 oder 119\nFeuerwehr: 113\nSuch- und Rettungsdienst (BASARNAS), z. B. auf See: 115\n\nDeutsche Botschaft Jakarta: +62 21 39 85 50 00 (Jalan M. H. Thamrin Nr. 1)\nBotschaft, Notfall außerhalb der Öffnungszeiten: +62 811 152526\nHonorarkonsul in Sanur (Bali): https://www.auswaertiges-amt.de/de/reiseundsicherheit/deutsche-auslandsvertretungen/indonesien-212400\n\nKarten sperren (aus dem Ausland): +49 116 116\nReiseversicherung, Notruf: bitte eintragen\nNotfallkontakt zu Hause: bitte eintragen\n\nQuellen: indonesia.travel, jakarta.diplo.de, Stand Nov. 2026' },
    { id: 'inf-einreise', title: '🛂 Einreise', text: 'Reisepass: ab Ankunft noch mind. 6 Monate gültig.\ne-VOA (Visum bei Ankunft, online): 500.000 IDR p. P., nur hier: https://evisa.imigrasi.go.id/\nBali-Touristenabgabe: 150.000 IDR p. P., QR-Code mitnehmen: https://lovebali.baliprov.go.id/\nAll-Indonesia-Ankunftskarte: kostenlos, innerhalb von 3 Tagen vor Ankunft: https://allindonesia.imigrasi.go.id/' },
    { id: 'inf-wissen', title: '🔌 Gut zu wissen', text: '• Steckdosen Typ C/F, 230 V: deutsche Stecker passen, kein Adapter nötig.\n• In ganz Indonesien herrscht Linksverkehr.\n• Leitungswasser nicht trinken, Flaschen- oder Refill-Wasser nutzen.\n• Tempel: Schultern und Knie bedecken, Sarong oft vor Ort ausleihbar.\n• Geben, Nehmen und Essen mit der rechten Hand, die linke gilt als unrein.\n• Kleine Scheine bereithalten: Warungs, Boote, Parkgebühren und Trinkgeld.\n• Zeitzone WITA (UTC+8): im September 6 Std. später als in Deutschland.' },
    { id: 'inf-sprache', title: '🗣 Mini-Sprachführer', text: 'Danke – Terima kasih\nGern geschehen – Sama-sama\nGuten Morgen – Selamat pagi (bis ca. 11 Uhr)\nGuten Tag / Nachmittag – Selamat siang / sore\nGuten Abend – Selamat malam\nEntschuldigung / Darf ich? – Permisi\nTut mir leid – Maaf\nJa / Nein – Ya / Tidak\nWie viel kostet das? – Berapa harganya?\nGeht es etwas günstiger? – Bisa kurang? (auf Märkten üblich, freundlich bleiben)\nNicht scharf, bitte – Tidak pedas, ya\nLecker! – Enak!\nWasser – Air putih\nWo ist die Toilette? – Di mana toilet?\nBitte (Hilfe) – Tolong\nEins, zwei, drei – Satu, dua, tiga' },
    { id: 'inf-klima', title: '🌦 Klima im September', text: 'Trockenzeit, beste Reisezeit. Langjährige Mittelwerte (Tag / Nacht, Sonne, Tage mit etwas Regen, Meer):\nSüdbali (Uluwatu, Lembongan): 30 °C / 23 °C, 10 Std., 1 Tag, Meer 26 °C\nUbud & Sidemen: 30 °C / 23 °C, 10 Std., 1 Tag\nAmed: 30 °C / 20 °C, 9 Std., 2 Tage, Meer 27 °C\nGilis: 31 °C / 20 °C, 9 Std., 2 Tage, Meer 27 °C\nLabuan Bajo & Komodo: 32 °C / 19 °C, 9 Std., 1 Tag, Meer 27 °C\nSidemen liegt höher: abends spürbar kühler.\nAlle Monate pro Region: Route → Wetter. Quelle: weather2travel.com.' },
    { id: 'inf-bali', title: '📚 Bali & Indonesien kurz erklärt', text: '• Indonesien besteht aus über 17.000 Inseln. Bali ist knapp 5.800 km² groß (etwa ein Sechstel von NRW) und hat rund 4,4 Mio. Einwohner.\n• Anders als der Großteil Indonesiens ist Bali überwiegend hinduistisch, mit eigener balinesischer Prägung.\n• Subak: Balis genossenschaftliches Bewässerungssystem stammt aus dem 9. Jahrhundert. Wassertempel verteilen das Wasser gemeinschaftlich auf die Reisterrassen. Seit 2012 UNESCO-Welterbe.\n• Dahinter steht das Prinzip Tri Hita Karana: Harmonie zwischen Göttern, Menschen und Natur.\n• Die kleinen Palmblatt-Körbchen mit Blüten vor Häusern und Läden heißen Canang Sari, tägliche Opfergaben. Nicht drauftreten.\n• Viele Balinesen tragen Namen nach der Geburtsfolge: Wayan (1. Kind), Made (2.), Nyoman (3.), Ketut (4.). Danach beginnt es von vorn.\n• Nyepi, das balinesische Neujahr im März, ist ein Tag völliger Stille, selbst der Flughafen schließt. Euch betrifft es im September nicht.\n• Arak (Palmschnaps) nur in Bars oder versiegelt kaufen: Gepanschter Arak hat schon Methanolvergiftungen verursacht.\nQuellen: Wikipedia, Wikivoyage, UNESCO, Stand Nov. 2026' },
    { id: 'inf-kontakte', title: '📇 Unterkünfte & Kontakte', text: 'Fahrer, Bootsanbieter, Unterkünfte: Telefon oder WhatsApp hier sammeln (Nummern werden antippbar).' },
  ];
  // Orte: Koordinaten (Breite, Länge), Klimaregion und Wissenswertes (eigene Zusammenfassung, Quellen unten)
  const places = {
    'st-anreise': { geo: [-8.748, 115.167], clim: 'sued' },
    'st-heim': { geo: [-8.748, 115.167], clim: 'sued' },
    'st-ubud': { geo: [-8.507, 115.263], clim: 'zentral', facts: [
      'Gilt seit Langem als kulturelles Herz Balis: Königspalast, Tempel, Tanz, Holzschnitzerei und Malerei.',
      'Der deutsche Maler und Musiker Walter Spies lebte ab Ende der 1920er in Ubud. Zusammen mit Rudolf Bonnet prägte er in den 1930ern die moderne balinesische Malerei.',
      'Im Affenwald (Mandala Suci Wenara Wana) leben rund 1.260 Langschwanzmakaken (Stand 2023). Die drei Tempel dort stammen aus der Mitte des 14. Jahrhunderts.',
      'Der Quelltempel Tirta Empul gehört zur UNESCO-Kulturlandschaft Subak, die Bali seit 2012 als Welterbe auszeichnet.',
    ], food: 'Bebek Betutu (Ente in Gewürzpaste, stundenlang gegart) und Babi Guling (Spanferkel).' },
    'st-sidemen': { geo: [-8.468, 115.44], clim: 'zentral', facts: [
      'Ländliches Tal im Bezirk Karangasem unter dem Agung. Bekannt für Webkunst: Songket ist ein Zeremonialstoff mit Gold- oder Silberfäden, Endek ein Ikat-Stoff. In einigen Werkstätten kann man zusehen.',
      'Walter Spies zog sich 1932 ins Nachbardorf Iseh zurück, um dem Trubel in Ubud zu entkommen.',
      'Der Agung (3.031 m) ist Balis höchster Berg und gilt als Abbild des Weltenbergs Meru. Beim Ausbruch 1963 starben über 1.100 Menschen.',
      'Der Muttertempel Besakih liegt auf rund 1.000 m am Hang des Agung. 1963 verfehlte ihn die Lava nur knapp, was viele Balinesen als Zeichen der Götter deuten.',
      'Tirta Gangga heißt „Wasser des Ganges“. Den Wasserpalast ließ der letzte König von Karangasem um 1946 bis 1948 anlegen.',
    ], food: 'In der Gegend wird Arak gebrannt. Nur aus vertrauenswürdiger Quelle probieren.' },
    'st-amed': { geo: [-8.336, 115.658], clim: 'amed', facts: [
      'Eine Kette ehemaliger Fischer- und Salzbauerndörfer, verteilt auf über 10 km Küste. Die Strände bestehen aus dunklem Vulkansand.',
      'Die USAT Liberty war ein US-Frachter. Am 11. Januar 1942 torpedierte ihn ein japanisches U-Boot. Die Crew setzte ihn in Tulamben auf den Strand.',
      'Beim Ausbruch des Agung 1963 rutschte das Wrack ins Meer. Heute liegt es in etwa 5 bis 30 m Tiefe, nah genug am Ufer zum Schnorcheln.',
      'Tulamben bedeutet sinngemäß „viele Steine“: Der Strand besteht aus rundem Vulkangeröll früherer Ausbrüche.',
      'In der Jemeluk-Bucht stehen Statuen unter Wasser, unter anderem Buddha und Ganesha.',
    ], food: 'Ikan Bakar, gegrillter Fisch direkt vom Boot.' },
    'st-gili': { geo: [-8.357, 116.077], clim: 'gili', facts: [
      '„Gili“ heißt auf Sasak einfach „kleine Insel“. „Gili-Inseln“ ist also doppelt gemoppelt.',
      'Größen: Trawangan rund 340 ha, Air rund 188 ha, Meno rund 150 ha. „Air“ heißt Wasser: Gili Air hat als einzige der drei Süßwasser im Untergrund.',
      'Autos und Motorräder gibt es nicht. Man geht zu Fuß, fährt Fahrrad oder nimmt die Pferdekutsche (Cidomo). Eine Inselrunde zu Fuß dauert höchstens zwei Stunden.',
      'Zwischen Bali und Lombok verläuft die Wallace-Linie, die Grenze zwischen asiatischer und australischer Tierwelt.',
      'Auf Gili Meno werden junge Meeresschildkröten aufgezogen. Darum sieht man beim Schnorcheln so viele.',
    ], food: 'Sasak-Küche aus Lombok: Ayam Taliwang (scharfes Grillhähnchen) und Plecing Kangkung (Wasserspinat mit Chili).' },
    'st-lbj1': { geo: [-8.496, 119.888], clim: 'flores', facts: [
      'Früher ein kleines Fischerdorf, heute Tor zum Komodo-Nationalpark. 2023 war Labuan Bajo Gastgeber des ASEAN-Gipfels.',
      'Den Namen Flores gaben Portugiesen: „Cabo das Flores“, Kap der Blumen, wegen der blühenden Flamboyant-Bäume. Der alte einheimische Name ist Nusa Nipa, Schlangeninsel.',
      'Auf Flores lebte einst Homo floresiensis, ein kleinwüchsiger Frühmensch.',
      'Die Höhle Batu Cermin („Spiegelfels“) liegt etwa 5 km vom Ort.',
    ], food: 'Flores-Kaffee aus dem Hochland, dazu frischer Fisch am Nachtmarkt.' },
    'st-komodo': { geo: [-8.58, 119.5], clim: 'flores', facts: [
      'Nationalpark seit 1980, UNESCO-Welterbe seit 1991: drei große Inseln (Komodo, Rinca, Padar) und 26 kleinere, zusammen 1.733 km², davon ein großer Teil Meer.',
      'Der Komodowaran ist die größte Echse der Welt: über 3 m lang und bis rund 90 kg schwer. Laut UNESCO leben etwa 5.700 Tiere im Gebiet. Wissenschaftlich beschrieben wurde er erst 1912.',
      'Warane sind gute Schwimmer und wechseln sogar zwischen Inseln.',
      'Pink Beach heißt vor Ort Pantai Merah, roter Strand. Die Farbe stammt von winzigen Meeresorganismen (Foraminiferen) mit roten Schalen, die sich mit weißem Korallensand mischen.',
      'Schaut mal auf den 50.000-Rupiah-Schein: Dort ist der Nationalpark abgebildet.',
    ], food: 'An Bord kocht die Crew. Frischer Fisch und Nasi Goreng zum Sonnenuntergang.' },
    'st-lbj2': { geo: [-8.496, 119.888], clim: 'flores' },
    'st-segel': { geo: [-8.28, 117.62], clim: 'flores', facts: [
      'Die Route führt an der Nordküste Sumbawas entlang in den Komodo-Nationalpark. Zwischen Lombok und Sumbawa kann die See rau sein: Mittel gegen Reiseübelkeit griffbereit halten.',
      'Satonda ist eine Vulkaninsel mit einem Salzwassersee mitten im Krater.',
      'In der Saleh-Bucht sieht man Walhaie das ganze Jahr, am aktivsten sind sie um Neumond. Sie kommen zu den Plattformen der Fischer, die sie mit Garnelen füttern. Das ist umstritten.',
      'Auf Moyo lockt der Wasserfall Mata Jitu mit Becken zum Baden.',
      'Am Ende warten die Komodo-Klassiker: Warane, Pink Beach, Padar und Manta Point. Mehr dazu bei der Station Komodo im Original.',
    ], food: 'An Bord kocht die Crew. Wasser, Snacks und etwas Bargeld für Extras mitnehmen.', src: 'komodoresort.com, aman.com, weseektravel.com (Anbieterangaben)' },
    'st-lembongan': { geo: [-8.68, 115.45], clim: 'sued', facts: [
      'Liegt rund 12 km vor Bali in der Badung-Straße und gehört mit Nusa Penida und Ceningan zum Bezirk Klungkung.',
      'Seit 1982 wird hier Seetang angebaut. Mit dem Tourismus verschwand der Anbau fast, während der Pandemie ab 2020 kehrten viele Familien zu den Feldern im Wasser zurück.',
      'Eine gelbe Hängebrücke verbindet Lembongan mit Ceningan.',
      'Am Devil\'s Tear schießen die Wellen fontänenartig an den Felsen hoch.',
    ], food: 'Seetang-Salat und Fisch vom Grill am Jungutbatu Beach.' },
    'st-uluwatu': { geo: [-8.829, 115.085], clim: 'sued', facts: [
      'Der Tempel Pura Luhur Uluwatu steht auf einer etwa 70 m hohen Klippe. „Ulu“ heißt Spitze, „watu“ Fels. Im 11. Jahrhundert wurde er vom Priester Empu Kuturan ausgebaut.',
      'Er ist einer der neun Richtungstempel Balis. Der Priester Nirartha soll hier im 16. Jahrhundert die Erlösung (Moksha) erlangt haben.',
      'Den Kecak gibt es erst seit den 1930ern: Walter Spies und der Tänzer Wayan Limbak machten aus einem Trance-Ritual eine Aufführung des Ramayana. Statt Instrumenten singt nur ein Männerchor „cak-cak“.',
      'Die Affen am Tempel gelten als Wächter und sind geschickte Diebe. Brillen, Handys und Hüte gut festhalten.',
    ], food: 'Seafood-Dinner mit Füßen im Sand am Strand von Jimbaran.' },
  };
  // Klima: Monate Jan–Dez. tmax/tmin °C, sun Sonnenstunden/Tag, rd Tage mit etwas Regen, mm Regen/Monat, sea Meer °C
  const clim = {
    sued: { name: 'Südbali (Nusa Dua)', tmax: [31, 31, 31, 31, 31, 30, 29, 29, 30, 31, 31, 31], tmin: [24, 24, 24, 24, 24, 23, 23, 23, 23, 24, 24, 24], sun: [8, 8, 9, 10, 10, 9, 10, 10, 10, 10, 9, 8], rd: [19, 18, 16, 11, 7, 5, 2, 1, 1, 2, 8, 16], mm: [325, 267, 221, 111, 101, 69, 76, 44, 79, 146, 193, 250], sea: [29, 29, 29, 28, 28, 27, 26, 26, 26, 27, 28, 29] },
    zentral: { name: 'Zentralbali (Ubud)', tmax: [30, 30, 31, 31, 30, 30, 29, 29, 30, 31, 31, 31], tmin: [24, 24, 24, 24, 23, 23, 22, 22, 23, 23, 23, 24], sun: [8, 8, 8, 10, 10, 9, 10, 10, 10, 10, 9, 8], rd: [20, 18, 17, 11, 7, 5, 3, 1, 1, 3, 8, 16], mm: [328, 261, 225, 117, 107, 90, 119, 53, 116, 173, 187, 258], sea: null },
    amed: { name: 'Nordostbali (Amed)', tmax: [30, 30, 30, 30, 30, 29, 29, 29, 30, 30, 30, 30], tmin: [21, 21, 21, 21, 21, 20, 19, 19, 20, 21, 21, 21], sun: [7, 7, 8, 9, 9, 9, 9, 9, 9, 9, 8, 7], rd: [21, 19, 18, 13, 8, 6, 4, 3, 2, 4, 10, 17], mm: [379, 348, 259, 133, 133, 85, 103, 59, 80, 150, 181, 292], sea: [29, 29, 29, 29, 29, 28, 28, 27, 27, 28, 29, 29] },
    gili: { name: 'Gili-Inseln', tmax: [30, 30, 30, 31, 31, 30, 30, 30, 31, 31, 31, 30], tmin: [22, 22, 22, 21, 21, 20, 19, 19, 20, 21, 22, 22], sun: [7, 7, 8, 9, 9, 9, 9, 9, 9, 9, 8, 8], rd: [21, 19, 18, 13, 8, 6, 4, 2, 2, 4, 11, 18], mm: [358, 297, 244, 117, 107, 53, 58, 38, 38, 97, 152, 246], sea: [29, 29, 29, 29, 29, 28, 28, 27, 27, 28, 29, 29] },
    flores: { name: 'Labuan Bajo & Komodo', tmax: [31, 31, 31, 31, 31, 31, 31, 31, 32, 32, 32, 31], tmin: [21, 21, 21, 20, 20, 19, 18, 18, 19, 20, 21, 21], sun: [5, 5, 6, 8, 8, 8, 8, 8, 9, 9, 7, 6], rd: [22, 19, 17, 11, 7, 5, 3, 1, 1, 4, 12, 19], mm: [396, 361, 310, 154, 120, 51, 28, 29, 45, 99, 193, 298], sea: [28, 28, 28, 29, 29, 28, 28, 27, 27, 28, 29, 29] },
  };
  // Kleine Inseln, die in den Kartendaten fehlen: [Breite, Länge, Radius in km]
  const islets = [[-8.351, 116.038, 1.4], [-8.351, 116.058, 1.0], [-8.36, 116.08, 1.1], [-8.678, 115.447, 2.2], [-8.703, 115.468, 1.2]];
  const home = { name: 'Düsseldorf', geo: [51.29, 6.77] };
  // Version der Startdaten: Unveränderte Einträge werden bei neuer Version aktualisiert, eure Änderungen bleiben.
  // Kartenpfade für Wege, die nicht geradeaus gehen: 'von>nach' → Wegpunkte [Breite, Länge]
  const legPaths = {
    'st-gili>st-segel': [[-8.25, 116.4], [-8.3, 116.75], [-8.48, 116.84]],
    'st-segel>st-lbj2': [[-8.06, 117.75], [-8.05, 118.6], [-8.2, 119.1], [-8.45, 119.5], [-8.62, 119.5], [-8.66, 119.58]],
  };
  const variants = {
    A: { name: 'Original', diff: ['Fahrtag Gili → Padang Bai → Flug nach Labuan Bajo (ca. 6 Std.)', '3-Tage-Komodo-Tour ab Labuan Bajo', 'Gili 4 Nächte, Uluwatu 3 Nächte'] },
    B: { name: '⛵ Segeltörn', diff: ['Kein Fahrtag: Der Törn startet auf Lombok und endet in Labuan Bajo', 'Zusätzlich Walhaie, Satonda oder Moyo', 'Ein Inlandsflug weniger', 'Nusa Lembongan mit Penida-Tour (Mantas, Kelingking)', 'Gili 3, Uluwatu 2 Nächte · 3 Nächte an Bord, einfacher als im Hotel', 'Qualität der Boote schwankt stark'] },
  };
  return { v: 3, trip, stops, legs, legPaths, variants, books, plan, wish, before, pack, docs, road, infos, places, clim, islets, home,
    sources: { clim: 'weather2travel.com, langjährige Mittelwerte', facts: 'Wikipedia, Wikivoyage, UNESCO, indonesia.travel (eigene Zusammenfassung, Stand Nov. 2026)' } };
})();
