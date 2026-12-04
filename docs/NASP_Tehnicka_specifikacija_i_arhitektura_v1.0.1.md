# NASP — tehnička specifikacija i arhitektura v1.0.1

| Stavka | Vrijednost |
|---|---|
| Proizvod | Web simulator za učenje Naprednih algoritama i struktura podataka |
| Verzija proizvoda | **1.0.1** |
| Referentna aplikacija | **v21**, commit `2cbecbcec40e2ebb86e4e4d5a84f74f6017936d7` |
| Referentni izvor | Priložena mapa `NASP-simulator/dist/` |
| Korisnik | Student koji vježba samostalno, iz lokalnog izdanja ili s računom |
| Lokalizacija | Hrvatsko sučelje, `hr-HR` za prikaz i `Europe/Zagreb` za lokalni datum |

## 1. Kako proizvod radi

Student otvara predavanje, vježba zadatke ili pokreće probni ispit. Nakon prijave može započeti sesiju na računalu, upisati odgovore, označiti zadatak za povratak i nastaviti na mobitelu. Drugi uređaj učitava posljednji potvrđeni nacrt, odabranu stavku, poredak pitanja, redoslijed ponuđenih odgovora i isti rok ispita. Nakon predaje oba uređaja prikazuju isti rezultat.

Online sučelje i API rade na istoj domeni. Fastify provjerava prijavu, sprema odgovore i boduje predaju. PostgreSQL čuva sesije, rezultate i postavke. Prijava ima korisničko ime ili e-mail i lozinku. Supabase Auth vodi registraciju, potvrdu adrese i oporavak lozinke. Zaseban lokalni build omogućuje cijelu gostujuću vježbu uz spremanje u pregledniku.

Verzija 1.0.1 prenosi 12 predavanja, 46 tema, 36 tipova zadataka, 256 teorijskih kartica, 27 dokaza i 24 adventska zadatka iz v21. Izvorni kod v21 referenca je za postavke, generatore, bodovanje i detalje prikaza.

## 2. Funkcionalna specifikacija

| Cjelina | Ponašanje u 1.0.1 |
|---|---|
| Predavanja | P01–P06 i P07–P12 u dvije grupe. Teorija, formule, primjeri i tematski savjeti idu redom kroz skrolanje. Koraci su u primjeru. Na kraju predavanja su poveznice do njegovih zadataka i teorije. P08 zadržava interaktivne transformacije, objašnjenja i NULL listove. |
| Zadaci | Izbor kolokvija, gradiva i tipa zadatka. Pojedino predavanje nudi 2, 4 ili 8 zadataka. Mješovita vježba nudi po jedan tip iz svakog od šest predavanja i jedan dodatni. Zadaci se generiraju deterministički iz seeda, uz izbjegavanje nedavno viđenih varijanti. |
| Teorija | Jedan točan odgovor. Po predavanju 3, 6, 9 ili broj dostupnih kartica prema pravilima v21. Mješovito 6, 12 ili 18 pitanja, ravnomjerno raspoređeno po šest predavanja. |
| Probni kolokvij | Prvi koristi P01–P06, drugi P07–P12. Korisnik bira 7, 8, 9 ili 10 stavki. Format od sedam ima 5 zadataka i 2 teorijska pitanja, po 5 bodova. Ukupno je 35 bodova za svaku duljinu. |
| Probni završni | Gradivo P01–P12, 10, 15, 20, 25, 30 ili 35 stavki. Ukupno 30 bodova. Format od deset ima 7 zadataka, 2 teorijska pitanja i 1 pisani dokaz. Ostali formati imaju po 2 dokaza. Raspodjelu generira `finalComposition` iz v21. |
| Banka pitanja | Filtri kolokvija i predavanja, pretraživanje s hrvatskim slovima ili bez dijakritike, broj pogodaka, pojedinačno ili zajedničko otvaranje, točan odgovor i objašnjenje. |
| Dokazi | Izvori, model rješenja, koraci i kriteriji. Pisani dokaz u probnom završnom ima unos teksta i samoprocjenu po rubrici nakon predaje. |
| Statistika | Pokušaji, bodovi, vrijeme i grupiranje po predavanju ili temi. Povijest otvara točno ono pitanje koje je korisnik dobio. „Ponovi greške” sastavlja do osam stavki iz relevantnih pogrešaka. |
| Adventska kućica | Sva 24 prozora mogu se otvoriti odmah. Današnji dan slijedi datum u Zagrebu. Otvaranje kapka i vrata prikazuje zadatak s Hintom, provjerom i rješenjem. Nakon točnog odgovora kvačica i ukupan broj riješenih spremaju se na račun. |

U radnoj sesiji dostupni su promjena odgovora, „Označi za povratak”, preskakanje ondje gdje postoji u v21, skok na pitanje, ručna predaja i potvrda zamjene aktivne sesije. Jedan račun može imati do jedne aktivne sesije po vrsti. Vrste su `problems`, `theory`, `mock`, `final` i `retry`.

### 2.1 Izgled

- HTML, CSS, MathML i ilustracije polaze od stvarnih datoteka v21. Zadržavaju se nazivi i redoslijed kartica, tipografija `Inter/Segoe UI` s postojećim serifnim naslovima, svijetla i tamna tema, zelena aktivna stavka te čitljiv fokus tipkovnice. Novi gumb za račun smješta se uz prekidač teme.
- Zalijepljeno zaglavlje, vodoravno pomicanje izbornika na uskim ekranima i crta podnožja pune širine dio su referentnog izgleda. Predavanja i kućica koriste širi raspored. Gumb za skok na pitanje pomakne karticu ispod zaglavlja i trake sesije.
- Prenosi se svih 16 WebP datoteka, uključujući 11 karikatura, novog snjegovića i četiri datoteke scene ili rekvizita. Kućica zadržava kapke, vrata i tekstualne oznake napretka. Animacije poštuju korisničku postavku smanjenog kretanja. Poze i izreke slijede `veteran.mjs`, uključujući zamah bičem ispod 60 %, metenje od 60 % do ispod 100 % i odbacivanje obaju rekvizita na 100 %.

### 2.2 Animirani Advent

- Pri otvaranju kartice `#advent` preko krajolika padaju 32 CSS pahulje različite veličine, brzine i smjera. Sloj pahulja propušta klikove do prozora i vrata.
- Lijevo lik u kostimu zamahuje bičem kraj snjegovića koji rješava algoritme za starim računalom. Bljesak kod tipkovnice prikazuje tipkanje. Zamah, kratka reakcija snjegovića i prskanje snijega usklađeni su u jednom ciklusu. Desno drugi lik mete, hrpa se pomiče, a snijeg se raspršuje ispred metle.
- Likovi su uz rubove na širokom zaslonu i ispod kalendara na uskom. `advent.mjs` gradi prikaz i učitava `advent-snjegovic.webp` uz postojeće slike likova. `advent.css` upravlja slojevima, položajem i animacijom. Prizori miruju dok je dijalog otvoren. Postavka `prefers-reduced-motion` prikazuje statičnu scenu s istim kalendarom.

### 2.3 Bodovi i vrijeme

- Bodovanje koristi postojeće funkcije iz `problems.mjs`, `practice.mjs`, `exam.mjs`, `results.mjs` i `proofs.mjs`. Redovni zadatak vrijedi 2 boda, teorijsko pitanje 1 bod. Redovne vježbe izostavljaju prazna pitanja i računaju izričito preskočena kao nulu. U probnim ispitima prazna pitanja vrijede nula i ulaze u maksimalan zbroj.
- U bazi su bodovi cijeli brojevi u stotinkama. Vrijednost `3500` prikazuje se kao 35 bodova. Raspodjela ostatka po poziciji, tolerancija brojeva, djelomično bodovanje i težine kriterija slijede v21. Broj prihvaća decimalni zarez, decimalnu točku, predznak i podržane razlomke. Nacrt može sadržavati nedovršen broj. Validacija pri predaji označava polje koje treba ispraviti.
- Redovna vježba prikazuje cilj od 15 minuta po zadatku. Probni ispit ima zadani limit 90 minuta, s rasponom 90–150 minuta. Po isteku brojač ide u minus. Uređivanje i ručna predaja rade i nakon isteka.
- Rezultat s neprocijenjenim dokazom ima oznaku „Za samoprocjenu”. Nakon predaje korisnik označava kriterije. Backend preračunava bodove istog rezultata prema snimljenoj rubrici.

## 3. Arhitektura

```mermaid
flowchart LR
  U["Preglednik (Vite i TypeScript)"]
  F["Fastify (sučelje i API)"]
  A["Supabase Auth"]
  P["PostgreSQL"]
  G["Generatori i bodovanje v21"]
  U -->|"HTTPS i sesijski kolačić"| F
  F -->|"Prijava i oporavak računa"| A
  F -->|"Transakcije i provjera vlasnika"| P
  F -->|"Priprema pitanja i ocjena"| G
```

| Komponenta | Odgovornost |
|---|---|
| Vite i TypeScript | Preneseno sučelje, prikaz matematičkih sadržaja, obrasci, prikaz vremena i stanje spremanja. Adapter za gostujući build koristi lokalnu pohranu, adapter za online build koristi API. |
| Fastify na Node.js LTS | Statičke datoteke i `/api/v1` na istoj domeni. Obrada računa, sesijskih kolačića, autorizacija, validacija, transakcije, ocjenjivanje i siguran prikaz API odgovora. |
| Supabase Auth | E-mail i lozinka, potvrda adrese i jednokratni oporavak računa. Identitet potvrđuje serverski SDK. |
| Supabase PostgreSQL | Autoritativna pohrana za prijavljene korisnike. Ograničenja sheme, RLS, zaključavanje pri predaji i povijest. |
| Zajednička logika v21 | Čisti generatori, formati ispita, pretvorba brojeva i funkcije bodovanja. Pokreću se na backendu u online načinu te u pregledniku za odvojeni lokalni build. |

Jedna Fastify aplikacija može posluživati više procesa s istim PostgreSQL-om. Stanje uređaja, potvrda predaje i sesija prijave imaju trajni zapis u bazi, pa ih drugi proces može provjeriti nakon ponovnog pokretanja aplikacije.

| Predložena mapa | Sadržaj |
|---|---|
| `apps/web/` | Postojeći prikazi, stilovi, MathML, asseti i klijentski sloj za spremanje |
| `apps/server/` | Fastify rute, autentikacija, usluge sesija, transakcije i API sheme |
| `packages/study-core/` | Verzija gradiva, seedovi, generatori, brojanje i bodovanje |
| `supabase/migrations/` | Shema baze, politike RLS, privilegije i promjene modela |
| `tests/` | Testovi pravila, integracija baze i Playwright scenariji |

Referentni `dist/` v21 tretira se kao izvor migracije. Novi izlazi su `build/web` i `build/guest`. U online build ulaze prikazi, tipovi ugovora i edukativni sadržaj. Seed i ključ konkretne ocjenjivane stavke ostaju na backendu dok je sesija otvorena. Banka pitanja i obrađeni primjeri zadržavaju svoja rješenja kao dio učenja.

## 4. Model podataka

ID računa odgovara `auth.users.id`, a svi datumi spremaju se kao `timestamptz` u UTC-u. Korisničke tablice imaju `user_id` i politike vlasništva. Složeni strani ključevi provjeravaju da stavka, odgovor i rezultat pripadaju istom vlasniku i sesiji.

| Tablica | Glavni stupci | Pravilo |
|---|---|---|
| `profiles` | `user_id`, `username`, `display_name`, `avatar_key`, `theme`, filtri i revizije | Jedan profil po računu, jedinstveno kanonsko korisničko ime i odvojene revizije profila i filtara. |
| `web_sessions` | Hash nasumičnog ID-ja, `user_id`, početak, posljednja aktivnost, rok, opoziv | Svaka prijava ima zasebnu sesiju uređaja. |
| `study_sessions` | ID, vlasnik, vrsta, područje, stanje, verzija gradiva, aktivna pozicija, revizija sadržaja, početak, rok i predaja | Djelomična jedinstvenost po vlasniku i vrsti za stanje `in_progress`. Stanja su `in_progress`, `submitted` i `abandoned`. |
| `session_items` | Sesija, pozicija, tip, ID izvora, seed, snimka prikaza i rasporeda opcija, maksimalni bodovi, podaci za ocjenu | Pozicija je jedinstvena u sesiji. Pitanje i ključ ocjene vezani su za verziju i nakon nastanka su nepromjenjivi. |
| `answer_drafts` | Stavka, vrijednosti polja i njihove revizije, zastavica, preskakanje, akumulirano vrijeme | Jedan nacrt po stavci. Izmjena dodiruje samo navedena polja. |
| `results` | ID, vlasnik, sesija, bodovi, maksimalni broj bodova, vrijeme, stanje samoprocjene, podrijetlo | Jedan rezultat po online sesiji. Uvezeni zapis ima jedinstveni stari identifikator po računu i izvoru. |
| `result_items` | Rezultat, pozicija, predani unos, bodovi, kriteriji samoprocjene i status | Jedan zapis po poziciji. Izmjena samoprocjene preračunava isti rezultat. |
| `advent_progress` | Vlasnik, izdanje, dan od 1 do 24, vrijeme prvog rješenja | Jedinstveno po računu, izdanju i danu. |
| `mutation_receipts` | Vlasnik, `operationId`, vrsta, hash sadržaja zahtjeva i ID ili revizija rezultata | Isti prihvaćeni zahtjev može se sigurno ponoviti. |

Indeksi pokrivaju dohvat aktivnih sesija, povijest po računu i vremenu te pregled po vrsti sesije. Kod nove verzije gradiva sesija čuva snimku postavke, polja, redoslijeda opcija i ocjenskih podataka. Za već otvorene sesije backend zadržava kompatibilnu verziju pravila ocjene do njihove predaje.

## 5. Račun i sigurnost

1. Korisnik se registrira korisničkim imenom, e-mailom i lozinkom, potvrđuje adresu i može zatražiti reset. Fastify po potrebi interno razrješava korisničko ime u e-mail, prosljeđuje podatke Supabase Authu tijekom HTTPS zahtjeva i provjerava potvrđeni identitet kroz serverski `auth.getUser`. Auth callback provjerava jednokratni dokaz kroz dokumentirani Supabase tok, koristi dopuštenu adresu povratka i nakon obrade preusmjerava na čistu rutu. Oporavak lozinke koristi kratkotrajno stanje na backendu. Promjenu lozinke i izdavanje aplikacijskih sesija koordiniraj po računu u bazi. Pri resetu opozovi prethodne sesije i spriječi zakašnjelu prijavu sa starom lozinkom da dobije novu valjanu sesiju. Testiraj istodoban reset i prijavu kroz dvije aplikacijske instance te oporavak nakon neuspjelog resetiranja.
2. U preglednik ide neproziran, nasumičan identifikator u kolačiću `__Host-nasp_session` s `HttpOnly; Secure; SameSite=Lax; Path=/` i bez atributa `Domain`. Baza drži hash tog identifikatora, rok i opoziv. Uobičajena sesija za učenje koristi zapis Fastifyja nakon provjere identiteta. Supabase tokeni provjere ostaju na serveru i obrađuju se tijekom Auth toka. Rok aplikacijske sesije je postavka okruženja. Odjava opoziva baš prijavu s tog uređaja.
3. Svaki privatni poziv provjerava ispravnu aplikacijsku sesiju i koristi ID računa iz tog zapisa. Uređaj šalje odgovor, očekivanu reviziju i ID operacije. Vlasnika, prava, rok i bodove izračunava backend. Upis s kolačićem zahtijeva valjani CSRF token i odgovarajući `Origin`. Forme za prijavu, registraciju i oporavak koriste provjeru porijekla i ograničenje učestalosti, uz neutralne poruke o neuspjehu.
4. Supabase PostgreSQL sadrži privatnu aplikacijsku shemu izvan javno izloženih shema Data API-ja. Fastify koristi ograničene DB uloge za aplikacijske sesije i za korisničke tablice. Izvršna uloga za korisničke tablice ima RLS i nema vlasništvo tablice ni `BYPASSRLS`. Unutar transakcije backend postavlja kontekst potvrđenog vlasnika kroz parametrizirani `set_config('nasp.user_id', ..., true)`. Politike provjeravaju taj ID pri čitanju i upisu. Ako kontekst izostane, pristup je odbijen. Privilegirana uloga za migracije ima odvojene vjerodajnice.
5. API ima ulazne i izlazne sheme. Provjerava veličinu zahtjeva, dopuštena polja, raspon opcija, revizije i duljinu unosa. Ograničava se na parametrizirane SQL upite. Dokaz i sadržaj iz uvoza renderiraju se kao tekst, eventualni formatirani prikaz koristi provjereni predložak. Kod builda se provjerava da tajne i privatni ključevi za ocjenu ne ulaze u klijentske datoteke.
6. Privatni odgovori i Auth rute koriste `Cache-Control: no-store`. Produkcijsko okruženje koristi HTTPS, politiku učitavanja sadržaja prilagođenu postojećim MathML prikazima i sigurne postavke zaglavlja. Dnevnici sadrže ID zahtjeva, rutu, status i vrijeme, uz izostavljanje lozinki, kolačića, Auth kodova i korisničkih odgovora.

### 5.1 Korisničko ime i profil

| Obrazac | Polja i ponašanje |
|---|---|
| Prijavi se | „Korisničko ime ili e-mail” i „Lozinka”. Prvo polje podržava oba oblika i koristi `autocomplete="username"`. Lozinka koristi `autocomplete="current-password"` i prosljeđuje se bez promjena. |
| Izradi račun | „Korisničko ime”, „E-mail” i „Lozinka”. E-mail se koristi za potvrdu i oporavak računa. Registracija koristi `autocomplete="new-password"` za lozinku. |
| Uredi profil | Opcionalan prikazni nadimak, inicijali ili avatar iz 11 karikatura v21 te tema „Sistemska”, „Svijetla” ili „Tamna”. Spremanje vrijedi za isti račun na svim uređajima. |

- Normaliziraj korisničko ime uklanjanjem vanjskih razmaka i pretvorbom u mala slova. Kanonski oblik je 3–24 ASCII znaka prema `^[a-z0-9][a-z0-9_]{2,23}$`, uz ograničenje `UNIQUE` u bazi. Po znaku `@` razlikuj e-mail od korisničkog imena. Korisničko ime ostaje stabilno nakon registracije.
- U migraciji dodaj provjeru kanonskog imena i stvaranje profila pri stvarnom upisu `auth.users`. Profil i identitet nastaju u istoj transakciji, uključujući provjeru jedinstvenosti pri paralelnim registracijama. Osloni se na ID koji generira Auth. Korisnička metapolja služe samo kao ulaz u provjeru imena i ne daju prava.
- Za prijavu imenom provjeri ulaz i pozovi privatni, parametrizirani dohvat aktualnog e-maila iz Auth zapisa povezanog s kanonskim imenom. Zasebna serverska DB uloga ima pravo izvršiti samo taj dohvat. Ako je potreban `SECURITY DEFINER`, koristi fiksni `search_path`, kvalificirana imena, uske privilegije vlasnika funkcije i ukloni `EXECUTE` za `PUBLIC` i klijentske uloge. Samo Supabase Auth provjerava lozinku. Backend koristi isti neutralni odgovor za neuspjeh obaju oblika prijave, ograničava pokušaje i drži razriješeni e-mail u serverskom toku.
- Profil sve podatke preuzima iz vlastitog računa. `displayName` je običan tekst do 40 znakova s hrvatskim slovima. Prazan unos vraća prikaz korisničkog imena. `avatarKey` je `initials` ili dopušteni ključ slike u lokalnom katalogu, a `theme` je `system`, `light` ili `dark`. Početne vrijednosti su inicijali i sistemska tema. Postojeći prekidač teme ažurira istu postavku. Pri upisu provjeri očekivanu reviziju profila, a pri zastarjeloj reviziji vrati `409` i aktualni profil.

### 5.2 Pouzdan prikaz starih podataka

Lokalni rezultati, uvezene datoteke i API zahtjevi prelaze granicu povjerenja. U uvozu dopuštaj poznatu verziju, očekivana polja, identifikatore i ograničene veličine. Pitanje i MathML rekonstruiraj iz poznatog predloška na temelju valjanih vrijednosti. Stare zapise bez odgovarajućeg predloška prikaži kao tekst uz oznaku lokalnog izvora. Za nadimak, dokaz i uvezeni slobodni unos koristi tekstualne čvorove u prikazu. Pravila izračuna bodova i identitet vlasnika određuje server. [OWASP validacija unosa](https://cheatsheetseries.owasp.org/cheatsheets/Input_Validation_Cheat_Sheet.html)

## 6. Spremanje, nastavak i predaja

### 6.1 Spremanje i prikaz na drugom uređaju

```mermaid
sequenceDiagram
  participant A as Uređaj A
  participant F as Fastify
  participant P as PostgreSQL
  participant B as Uređaj B
  A->>F: Spremi izmijenjeno polje i reviziju
  F->>P: Potvrdi vlasnika i upiši promjenu
  P-->>F: Potvrđena revizija
  F-->>A: Spremljeno
  B->>F: Nastavi sesiju istog računa
  F->>P: Učitaj stavke, nacrt i rok
  P-->>F: Zadnje potvrđeno stanje
  F-->>B: Ista pitanja, odgovori i aktivna stavka
```

- Klijent grupira kratke nizove tipkanja i sprema promijenjena polja, zastavice i preskakanje. Nakon potvrde baze prikazuje „Spremljeno”. Ponovno učitava stanje pri otvaranju, povratku na karticu i ponovnom spajanju. Dok je prikaz sesije otvoren i vidljiv, može periodično dohvatiti noviju reviziju, bez premještanja korisnika koji trenutno piše.
- Svaka promjena sadrži jedinstveni `operationId` i reviziju svakog polja koje mijenja. Različita polja ili stavke mogu se potvrditi neovisno. Kad dva uređaja promijene isto polje sa zastarjelom revizijom, API vraća `409` i trenutno spremljenu vrijednost. Sučelje čuva lokalni nacrt i nudi odabir verzije. Kasni mrežni odgovor primjenjuje se samo na reviziju na koju se odnosi. Isti ID operacije s istim sadržajem vraća raniju potvrdu. Ponovna uporaba ID-ja s drugim sadržajem daje `409`.
- Uređaj pri prekidu veze zadržava nepotvrđene izmjene dok je prikaz otvoren, pokuša spremiti pri ponovnom spajanju i upozori prije napuštanja. Nakon ponovnog otvaranja dobiva se posljednji potvrđeni nacrt. Pri promjeni računa čiste se online predmemorija i nedovršeni zahtjevi prethodne prijave.
- Datum roka postavlja se jednom po početku sesije, prema serverskom satu. Odgovor o stanju sesije vraća `serverNow` i `deadlineAt` za prikaz na uređaju. Za vrijeme po stavci server vodi jedan aktivni interval po sesiji. Pri prelasku na drugu stavku ili uređaj prethodni interval se zatvara. Aktivni prikaz povremeno potvrđuje interval, a tok nakon prekida koristi njegov zadnji potvrđeni trenutak. Potvrda prethodnog intervala ne može produžiti novi interval drugog uređaja.
- Sinkroniziraju se i profil, filtri, završeni rezultati, samoprocjena i riješeni adventski prozori. Otvoreni prozor i animacija Adventa pripadaju otvorenom prikazu, dok kvačicu sinkronizira poslužitelj.

### 6.2 Predaja bez dvostrukog rezultata

1. Klijent traži potvrdu predaje, dovrši upise nacrta i šalje `operationId` te zadnju poznatu reviziju sadržaja sesije. Pomicanje kroz pitanja i potvrde sata ne mijenjaju reviziju odgovora za predaju.
2. Backend započne transakciju u kontekstu vlasnika i zaključava red sesije kroz `SELECT … FOR UPDATE`. Isti red zaključavaju i upisi nacrta. Time nacrt koji dođe dok se sesija predaje čeka završetak transakcije.
3. Backend provjeri stanje i reviziju. Ako je između nastala novija potvrđena izmjena, vraća `409` i traži pregled aktualnog nacrta prije predaje. Ako rezultat već postoji za potvrđenu predaju, vraća ga iz pohrane. Ako je korisnik u međuvremenu obrisao rezultat, stara predaja ostaje završena.
4. Iz spremljenih odgovora i verzioniranog ključa izračuna bodove. U istoj transakciji zabilježi rezultat i stavke, završi vrijeme i prebaci sesiju na `submitted`. Jedinstveni rezultat po sesiji sprečava duplikate. Naknadni nacrt više ne može izmijeniti te odgovore.
5. API vrati rezultat prema stanju transakcije. Rješenja se otvaraju nakon predaje. Samoprocjena pisane stavke zasebna je ovlaštena izmjena nad istim rezultatom.

## 7. API ugovor

Sve učeničke rute su pod `/api/v1`. Odgovori su JSON, vrijeme ide u ISO 8601 formatu. U tablici su glavne operacije, s ID-jevima sesije i rezultata koji se provjeravaju prema vlasništvu.

| Metoda i ruta | Ulaz i izlaz |
|---|---|
| `POST /auth/register` | `username`, `email` i `password`. Registracija pokreće potvrdu e-maila. |
| `POST /auth/login` | `identifier` i `password`. Prijava postavlja aplikacijski kolačić i vraća osnovni profil potvrđenog računa. |
| `POST /auth/forgot-password`, `GET /auth/callback`, `POST /auth/reset-password` | Pokretanje oporavka, obrada jednokratnog Auth toka i odabir nove lozinke. Callback preusmjerava na aplikacijsku rutu. |
| `POST /auth/logout`, `GET /me` | Opoziv prijave uređaja. Dohvat vlastitog profila, stanja i CSRF tokena koji pripada toj sesiji. |
| `PATCH /me/profile` | `displayName`, `avatarKey`, `theme` i `baseRevision`. Vraća potvrđeni profil i njegovu novu reviziju. |
| `PATCH /me/settings` | Promijenjeni filtri učenja i njihova revizija. Vraća stanje potvrđeno u bazi. |
| `POST /sessions` | Vrsta, odabrano gradivo, duljina, limit probnog ispita i ID operacije. Vraća spremljeni plan bez privatnog ključa ocjene te početak i rok. Zamjena postojeće aktivne sesije uključuje potvrđeni ID i reviziju te sesije. |
| `GET /sessions/active`, `GET /sessions/:id` | Popis aktivnih sesija po vrsti ili prikaz određene sesije, nacrta i vremena. |
| `PATCH /sessions/:id/items/:position` | Promjene polja i njihove očekivane revizije. Vraća potvrđeno stanje promijenjenih polja. |
| `PATCH /sessions/:id/position`, `POST /sessions/:id/activity` | Spremanje aktivne pozicije i otvaranje, potvrda ili zatvaranje intervala rada. |
| `POST /sessions/:id/submit`, `DELETE /sessions/:id` | Atomska predaja ili potvrđeno napuštanje aktivne sesije. Napuštanje zaustavlja stare upise u taj pokušaj. |
| `GET /results/:id`, `GET /history`, `GET /stats` | Rezultat s povratnim informacijama, straničena povijest i pregled po gradivu uz postojeće filtre. |
| `PATCH /results/:id/proofs/:position`, `DELETE /results/:id` | Samoprocjena dokaza po rubrici ili potvrđeno brisanje vlastitog rezultata. |
| `GET /advent`, `GET /advent/:edition/:day` | Izdanje, kalendar s potvrđenim napretkom i prikaz pojedinog zadatka sa savjetom. |
| `POST /advent/:edition/:day/check` | Provjera odgovora, prikaz rješenja i zapis prvog točnog rješenja pojedinog dana. |
| `POST /imports/v20` | Validirani izvoz lokalnih podataka i potvrda odabira. Vraća broj uvezenih, preskočenih i nevaljanih zapisa. |

Primjer spremanja prve stavke. `index` je indeks polja u pitanju, a `position` pozicija pitanja u sesiji. API ih broji od nule. Dan Adventa broji se od 1 do 24.

```json
{
  "operationId": "c89463f9-f403-49ab-a584-2f4e4aa955b0",
  "changes": [
    { "field": "answer", "index": 0, "baseRevision": 3, "value": "3/4" }
  ]
}
```

Povrat ima aktualnu reviziju sesije i potvrđenu vrijednost s novom revizijom polja. `401` vodi na prijavu, `403` označava odbijen nevaljani zahtjev za upis, `404` označava nedostupan zapis, `409` sukob revizije ili stanja, a `422` nevaljano polje. Fastify preslikava greške validacije u dogovoreni `422`. Greška sadrži aplikacijski kod, poruku na hrvatskom, polja za ispravak gdje su dostupna i ID zahtjeva. Baza i interni detalji ostaju iza API-ja.

## 8. Prijenos postojećeg napretka

Izvoz v21 čita samo poznate ključeve `nasp-vjezba-session-v1`, `nasp-vjezba-session-v2`, `nasp-vjezba-rezultat:` i `nasp-vjezba-advent-v1:`. Ako servis ide na drugu domenu, izvoz se priprema na staroj domeni, a JSON datoteka predaje nakon prijave u novi servis. Na istoj domeni korisnik može potvrditi uvoz odabranih lokalnih zapisa.

Server provjerava verziju formata, veličinu datoteke, oblik podataka, reference, brojeve i granice vrijednosti. Uvezene rezultate označava kao lokalne i deduplicira po vlasniku, izvoru i stabilnom identifikatoru. Uvezeni rezultat uključuje se u povijest kao lokalni zapis. Nova online sesija dobiva serverski sastav i vlastiti rok. Lokalni aktivni pokušaj može se dovršiti u lokalnom buildu. Izvorni zapisi ostaju korisniku na raspolaganju tijekom uvoza.

## 9. Isporuka i kriteriji prihvata

| Provjera | Uvjet za prihvat |
|---|---|
| Jednak izgled | Playwright usporedba v21 i novog sučelja na 1440 i 360 px, u obje teme, za katalog, P08, radnu sesiju, sažetak, statistiku i Advent. Objavljene duboke poveznice otvaraju sadržaj ispod zalijepljenog zaglavlja. |
| Jednaka pravila | Identični seedovi, postavke, redoslijed opcija, točni odgovori, bodovi, rubrike i ponašanje nakon isteka. Testovi pokrivaju sve formate ispita, prazne stavke, zarez, razlomak i djelomične bodove. |
| Dva uređaja | A sprema odgovor i zastavicu, B otvara iste stavke s istim rokom. Paralelne izmjene različitih polja sačuvane su obje. Za isto polje prikazuje se sukob i zadržava nacrt. |
| Prekid i predaja | Neuspjelo spremanje ima status i ponovni pokušaj. Dvije istodobne predaje i ponovni zahtjev nakon prekida daju isti jedinstveni rezultat. Kasni nacrt odbijen je nakon predaje. |
| Izolacija i prijava | Potvrda računa, prijava imenom i e-mailom, reset i odjava rade od početka do kraja. Provjeri jedinstvenost imena uključujući različita velika i mala slova i paralelne registracije. Provjera pokriva izolaciju drugog računa, ponovnu upotrebu DB veze, istek sesije, nevaljani unos i upis bez valjane CSRF potvrde. |
| Profil | Nadimak, dopušteni avatar i tema spremljeni na A učitavaju se na B. Provjeri povrat na inicijale, sistemsku temu, nevaljani avatar i sukob revizije. |
| Uvoz, dokazi i Advent | Ponovljeni uvoz ne udvostručuje povijest, zapis je označen kao lokalni, samoprocjena osvježava isti rezultat, a riješen prozor se pojavi na drugom uređaju. |
| Animacije Adventa | Provjeri padanje snijega, zamah i reakciju snjegovića, metenje s pomicanjem snijega te statičnu scenu uz smanjeno kretanje. Na uskom zaslonu svih 24 prozora ostaju dostupni iznad likova. Otvaranje dijaloga pauzira prizore, a zatvaranje vraća fokus na isti prozor. |

Isporuka obuhvaća pokretljiv lokalni i online build, SQL migracije i testne podatke, `.env.example`, README s točnim naredbama te Vitest i Playwright testove. CI provjerava tipove, migraciju čiste testne baze, bodovanje i izgradnju oba builda. Privatno testno okruženje služi provjeri HTTPS-a, Auth preusmjeravanja, obnove baze iz sigurnosne kopije i prijenosa iz v21.

### 9.1 Čitljiv i održiv kod

- Koristi TypeScript u strogom načinu za novi kod. Vanjske podatke primi kao `unknown` i tipiziraj ih nakon provjere shemom. Dosljedno imenuj funkcije i tipove. Komentarom objasni razlog za neobičan postupak ili pravilo bodovanja.
- HTTP ruta obrađuje ugovor i ovlasti, servis provodi tok, a sloj pohrane vodi upite i transakcije. Izvuci domensku logiku u čiste funkcije kad je to moguće. Generator, bodovanje i zajedničke sheme koristi iz jednog odgovarajućeg modula. Opravdaj svaki dodatni sloj stvarnom potrebom u projektu.
- Drži ovisnosti i konfiguraciju preglednima. Zaključaj verzije lockfileom, primijeni dosljedan formatter i lint za novi kod. Uz ispravak greške dodaj ciljanu regresijsku provjeru. Pripremi reproducibilne naredbe za lint, tipove, unit i integracijske testove, Playwright i build.
- U README prikaži gdje se provjeravaju prava i unos, gdje se računa rezultat i gdje se sprema. Zapiši važne odluke i stvarne rezultate naredbi na provjerenom commitu.

### 9.2 Sigurnosni uvjeti za javnu objavu

Razvojna aplikacija i izloženi portovi lokalnog Supabasea i Dockera dostupni su preko `127.0.0.1`. Provjeri stvarno vezanje portova. Za pregled izvana koristi privatno okruženje s ograničenim pristupom i testnim podacima. [Supabase lokalni razvoj](https://supabase.com/docs/guides/local-development)

| Provjera | Kako se potvrđuje |
|---|---|
| Izolacija korisnika | Poziv bez sesije i poziv računa B na zapis računa A odbijaju se pri čitanju i upisu. Pokrij profile, sesije, rezultate i Advent. Pokreni DB testove sa stvarnom izvršnom ulogom uz RLS i ponovnu upotrebu konekcije. |
| Prijava i sesije | Provjeri atribute kolačića, istek, odjavu jednog uređaja i opoziv nakon izmjene lozinke, uključujući prijavu koja je u tijeku. Potvrdi jednokratnu uporabu koda, dopuštena preusmjeravanja, zaštitu od CSRF-a, neutralne poruke i ograničavanje pokušaja prijave. |
| Validacija i prikaz | Nepotpuni, nepoznati ili preveliki ulazi imaju očekivanu grešku i ostavljaju bazu u ispravnom stanju. Provjeri da nadimak, dokaz i sadržaj iz uvoza ostaju tekst. Serversko bodovanje koristi spremljeni ključ i autorizirani pokušaj. |
| Tajne i preglednik | Provjeri HTTPS, politiku učitavanja sadržaja i `no-store` za privatne odgovore na ciljnom okruženju. Pregled izvora, CI zapisa i artefakta potvrđuje da su vjerodajnice, privatni ključevi i tokeni dostupni samo u potrebnom serverskom kontekstu. Provjeri i logove Auth callbacka te online build prije predaje. |
| Ovisnosti i build | Pokreni instalaciju iz lockfilea, lint, tipove, testove i oba builda. Za npm pokreni `npm ci`, `npm audit --omit=dev --audit-level=low` za produkcijske pakete te puni `npm audit` za razvojni alatni lanac. Pregledaj nalaze, popravi potvrđene ranjivosti i ponovi provjere. [npm audit](https://docs.npmjs.com/cli/npm-audit/) |

Koristi primjenjive OWASP ASVS kontrole kao referencu. Zabilježi provjereni commit, okruženje, datum, naredbe, ishode i otklonjene nalaze. Otvoren potvrđen sigurnosni nalaz ili obvezna provjera koja nije izvršena blokira javnu objavu. Za izlazak odredi domenu i pristup, potvrdi provjere na ciljnoj konfiguraciji i pričekaj izričitu uputu vlasnika za javnu objavu. [OWASP ASVS](https://asvs.owasp.org/)

### Red implementacije

1. Pokrenuti v21 i izraditi referentne provjere izgleda, generiranja i bodovanja.
2. Izdvojiti zajedničku logiku, dodati Fastify, migracije i osnovni račun.
3. Dovršiti cijeli tok jedne prijavljene vježbe, spremanje između uređaja, predaju i povijest.
4. Prenijeti ostale načine rada, samoprocjenu dokaza, Advent i uvoz postojeće povijesti.
5. Provesti kriterije prihvata u dva preglednika s istim računom i trećem kontekstu s drugim računom.

## Referentna dokumentacija

- [Supabase prijava lozinkom](https://supabase.com/docs/guides/auth/passwords), [provjera korisnika na backendu](https://supabase.com/docs/reference/javascript/auth-getuser) i [povezivanje profila s Auth zapisom](https://supabase.com/docs/guides/auth/managing-user-data).
- [PostgreSQL pravila pristupa redovima](https://www.postgresql.org/docs/current/ddl-rowsecurity.html) i [transakcijske postavke](https://www.postgresql.org/docs/current/functions-admin.html).
- [PostgreSQL zaključavanje redaka](https://www.postgresql.org/docs/current/explicit-locking.html).
- [Fastify validacija i serijalizacija](https://fastify.dev/docs/latest/Reference/Validation-and-Serialization/).
- [OWASP upravljanje sesijama](https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html) i [zaštita od CSRF-a](https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html).
