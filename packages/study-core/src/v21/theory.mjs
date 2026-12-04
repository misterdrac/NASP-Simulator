import { seeded, single } from './problem-format.mjs';
import { extraTheory } from './theory-extra.mjs';
import { theoryScenarios } from './theory-scenarios.mjs';

// Svaki unos sadrži temu, referencu, pitanje, točan odgovor, tri distraktora, natuknicu i objašnjenje.
const byLecture = {
  P01: [
    ['Asimptotske oznake', '§ P01.1', 'Što treba pokazati za f(n) ∈ O(g(n))?', 'Postoje c > 0 i n₀ tako da 0 ≤ f(n) ≤ c·g(n) za svaki n ≥ n₀.', [
      'Za svaki c > 0 od istog n₀ vrijedi f(n) < c·g(n).',
      'Postoje c > 0 i n₀ tako da c·g(n) ≤ f(n) za svaki n ≥ n₀.',
      'Omjer f(n)/g(n) mora težiti nuli.'
    ], 'Traži se jedna gornja ograda nakon nekog praga.', 'Odaberi jednu pozitivnu konstantu c i prag n₀. Nakon praga f leži ispod c·g.'],
    ['Asimptotske oznake', '§ P01.1', 'Koja kombinacija daje Θ(g(n))?', 'Istodobno O(g(n)) i Ω(g(n)).', ['Istodobno o(g(n)) i Ω(g(n)).', 'Dovoljno je O(g(n)).', 'Dovoljno je Ω(g(n)).'],
      'Tijesna granica ograničava rast s dviju strana.', 'Θ znači da ista funkcija ima i gornju i donju asimptotsku granicu reda g.'],
    ['Asimptotski omjer', '§ P01.2', 'Ako su f i g pozitivne za velik n te f(n)/g(n) → +∞, koja stroga granica slijedi?', 'f(n) ∈ ω(g(n)).', ['f(n) ∈ o(g(n)).', 'f(n) ∈ Θ(g(n)).', 'f(n) ∈ O(g(n)).'],
      'Omjer s vremenom premašuje bilo koju fiksnu pozitivnu konstantu.', 'Za svaki c > 0, nakon nekog praga f/g > c. To je uvjet za ω.'],
    ['Asimptotske oznake', '§ P01.1–2', 'Koji primjer pokazuje da f ∈ O(g) ne povlači f ∈ o(g)?', 'f(n) = n, g(n) = n.', ['f(n) = 1, g(n) = n.', 'f(n) = n, g(n) = n².', 'f(n) = log₂ n, g(n) = n.'],
      'Potraži omjer ograničen odozgo koji ne teži nuli.', 'Za f(n) = g(n) = n omjer je 1. To daje O, a mali o zahtijeva omjer koji teži nuli.'],
    ['Logaritmi', '§ P01.3', 'Što znači zapis log²n u zbirci?', '(log₂ n)²', ['log₂ n', 'log₄ n', 'log₂(n²)'],
      'Razlikuj eksponent iznad log i bazu ispod.', 'U predavanjima log označava log₂. Gornja dvojka kvadrira cijeli rezultat logaritma.'],
    ['Analiza koda', '§ P01.4', 'Koji izračun otkriva redundantni broj kada se svaki broj 1,…,n pojavi jednom, a jedan dvaput?', 'Zbroj ulaza − n(n+1)/2', ['Zbroj ulaza − n', 'Zbroj ulaza / n', 'n(n+1)/2 − zbroj ulaza'],
      'Usporedi stvarnu sumu i sumu kad bi svaki broj bio samo jednom.', 'Redoviti zbroj je n(n+1)/2. Preostali višak jednak je drugom pojavljivanju redundantnog broja.']
  ],
  P02: [
    ['Temeljni teorem', '§ P02.3', 'Koja se dva izraza uspoređuju u obliku temeljnog teorema za T(n) = aT(n/b) + f(n) iz predavanja?', 'a·f(n/b) i f(n).', ['a·f(n) i f(n/b).', 'T(n) i f(n/b).', 'a·T(n/b) i T(n).'],
      'Usporedi nerekurzivni rad korijena i svih čvorova na sljedećoj razini.', 'U korijenu je trošak f(n). Sljedeća razina ima a podproblema, svaki s troškom f(n/b).'],
    ['Temeljni teorem', '§ P02.3', 'Što u obliku temeljnog teorema sa slajdova znači srednji slučaj?', 'a·f(n/b) = f(n) za dovoljno velik n.', ['Omjer a·f(n/b)/f(n) bilo kada prijeđe 1.', 'Omjer a·f(n/b)/f(n) teži 0.', 'Dovoljno je da omjer a·f(n/b)/f(n) teži 1.'],
      'Provjeri je li uvjet točna jednakost ili samo limit.', 'Srednji slučaj u ovom obliku koristi jednakost. Sam limit 1 može zahtijevati stablo ili supstituciju.'],
    ['Rekurzivno stablo', '§ P02.2', 'Koliko podproblema ima na i-toj punoj razini stabla za T(n) = aT(n/b) + f(n)?', 'aⁱ', ['bⁱ', 'a·i', 'n/bⁱ'],
      'Svaki čvor daje a djece. Korijen je na nultoj razini.', 'Kreće se s jednim čvorom. Svaka puna razina množi broj čvorova s a, pa ih je aⁱ.'],
    ['Matematička indukcija', '§ P02.1', 'Koji je ispravan redoslijed pri dokazivanju izraza za rekurziju potpunom indukcijom?', 'Provjeri baze, pretpostavi tvrdnju za manje indekse, uvrsti je u koraku za n.', [
      'Uvrsti tvrdnju za n u samu sebe, a zatim provjeri samo zaključak.',
      'Provjeri nekoliko uzastopnih vrijednosti i zaključi za sve veće indekse.',
      'Pretpostavi tvrdnju za veće indekse i izostavi provjeru baza.'
    ], 'Kraći rekurzivni pozivi oslanjaju se na već dokazane slučajeve.', 'Baze pokreću dokaz. U koraku se manji argumenti zamjenjuju izrazom opravdanim indukcijskom pretpostavkom.'],
    ['Rekurzivno stablo', '§ P02.2', 'Ako je cijena svake pune razine Θ(n) i ima Θ(log n) razina, koji je zbroj tih cijena?', 'Θ(n log n)', ['Θ(n)', 'Θ(log n)', 'Θ(n²)'],
      'Zbroji sve razine jednakog reda troška.', 'Θ(log n) razina, svaka s troškom reda n, daje ukupni trošak reda n log n.'],
    ['Temeljni teorem', '§ P02.2–3', 'Koja rekurzija izravno ima oblik aT(n/b) + f(n)?', '3T(n/2) + n²', ['T(n/3) + T(2n/3) + n', 'T(n−1) + T(n−2) + 1', '2T(√n) + n'],
      'Svi rekurzivni pozivi moraju imati istu veličinu n/b s fiksnim b.', 'Samo 3T(n/2) + n² ima tri jednaka poziva veličine n/2 i f(n) = n².']
  ],
  P03: [
    ['Operator pomaka', '§ P03.1', 'Ako je T = ⟨T₀,T₁,T₂,…⟩, što daje LT?', '⟨T₁,T₂,T₃,…⟩', ['⟨0,T₀,T₁,…⟩', '⟨2T₀,2T₁,2T₂,…⟩', '⟨T₂,T₃,T₄,…⟩'],
      'Pomak L uzima sljedeću vrijednost u nizu.', 'LT na indeksu n sadrži Tₙ₊₁. Dva uzastopna pomaka dala bi L²T.'],
    ['Uništavači', '§ P03.1', 'Koji oblik rješenja odgovara faktoru (L−3)² bez ostalih faktora?', '(c₁n + c₂)·3ⁿ', ['c₁·3ⁿ + c₂·2ⁿ', '(c₁n² + c₂)·3ⁿ', 'c₁·6ⁿ + c₂'],
      'Dvostruki korijen dopušta polinom stupnja 1 ispred potencije.', 'Korijen 3 daje 3ⁿ. Višestrukost 2 daje dva člana c₁n·3ⁿ i c₂·3ⁿ.'],
    ['Uništavači', '§ P03.2', 'Koji operator uništava nehomogeni član n·2ⁿ?', '(L−2)²', ['L−2', '(L−1)²', 'L²−2'],
      'Baza potencije daje korijen. Stupanj polinoma određuje višestrukost.', 'Jedan faktor L−2 skida stupanj s 1 na 0. Drugi uništava preostali konstantni višekratnik 2ⁿ.'],
    ['Početni uvjeti', '§ P03.2', 'Što učiniti ako primjena uništavača poveća red rekurzije i treba još početnih vrijednosti?', 'Izračunati ih iz izvorne rekurzije.', ['Postaviti sve dodatne vrijednosti na 0.', 'Prepisati posljednju zadanu vrijednost.', 'Dodijeliti ih proizvoljno pa provjeriti vodeći član.'],
      'Povećani operator daje više kandidata od izvorne rekurzije.', 'Izvorna rekurzija i zadane početne vrijednosti određuju sve sljedeće vrijednosti potrebne za konstante.'],
    ['Razvoj u sumu', '§ P03.3', 'Koji je razvoj za T(n) = T(n−1) + 1/n uz T(0) = 1?', '1 + Σ od j=1 do n (1/j)', ['Σ od j=1 do n (1/j)', '1 + Σ od j=2 do n (1/j)', '1 + n·(1/n)'],
      'Svako smanjenje argumenta daje novi pribrojnik. Sačuvaj T(0).', 'Prvo se zbraja 1/n, zatim 1/(n−1) do 1/1, a preostaje T(0) = 1.'],
    ['Transformacija varijable', '§ P03.4', 'Ako uvedemo n = 2ⁱ i t(i) = T(2ⁱ), kako se zapisuje T(√n)?', 't(i/2)', ['t(i−1)', 't(√i)', 't(i) / 2'],
      'Korijen prepolovi eksponent u potenciji broja 2.', '√(2ⁱ) = 2^(i/2). Argument transformirane funkcije zato je i/2.']
  ],
  P04: [
    ['Poravnavanje stringova', '§ P04.2', 'Što označava E(i,j) kod poravnavanja?', 'Udaljenost uređivanja između prefiksa duljina i i j.', [
      'Broj stupaca svakog optimalnog poravnanja.',
      'Broj nepodudarnih znakova samo na dijagonali.',
      'Duljinu zajedničkog podniza prefiksa.'
    ], 'Indeksi određuju koliko početnih znakova obaju stringova promatramo.', 'E(i,j) pohranjuje najmanji ukupni trošak promjena između tih dvaju prefiksa.'],
    ['Poravnavanje stringova', '§ P04.2', 'U zapisu za E(i,j) koliko dodaje dijagonala za dva jednaka znaka?', 'Trošak 0 i jedan stupac poravnanja.', ['Trošak 0 i nula stupaca poravnanja.', 'Trošak 1 i jedan stupac poravnanja.', 'Trošak 1 i dva stupca poravnanja.'],
      'Razlikuj cijenu poteza i broj mjesta u poravnatim stringovima.', 'Podudaranje je besplatno. Svejedno poravna ta dva znaka u jednom stupcu.'],
    ['Poravnavanje stringova', '§ P04.2', 'Koliko košta tablični algoritam za optimalno poravnavanje stringova duljina m i n?', 'Θ(mn) vremena.', ['Θ(m+n) vremena.', 'Θ(min(m,n)) vremena.', 'Θ(log m + log n) vremena.'],
      'Prebroji unutarnje ćelije i rad po ćeliji.', 'Tablica ima m·n unutarnjih ćelija. U svakoj se u konstantnom vremenu bira najmanji od tri kandidata.'],
    ['Najdulji zajednički podniz', '§ P04.3', 'Što znači da je niz zajednički podniz dvaju stringova?', 'Pojavljuje se u istom redoslijedu u oba, uz moguće preskoke.', ['Mora se pojaviti neprekinuto u oba.', 'Dovoljno je da se znakovi pojavljuju u proizvoljnom redoslijedu.', 'Uvijek mora započeti prvim znakom obaju stringova.'],
      'Redoslijed znakova i susjednost su dva različita uvjeta.', 'Podniz čuva relativni redoslijed, a dopušta izostavljanje znakova između odabranih.'],
    ['Najdulji zajednički podniz', '§ P04.3', 'Kod NZP-a, ako se zadnji znakovi dvaju prefiksa razlikuju, kako se dobije c(i,j)?', 'max{c(i−1,j), c(i,j−1)}', ['min{c(i−1,j), c(i,j−1)}', 'c(i−1,j−1) + 1', 'c(i−1,j) + c(i,j−1)'],
      'Zadrži bolji od dvaju pokušaja koji za jedan skraćuju jedan prefiks.', 'Različita zadnja znaka ne dodaju zajednički znak. Izaberi veći rezultat nakon izostavljanja jednog od njih.'],
    ['Optimalno zagrađivanje', '§ P04.4', 'Što zagrađivanjem produkta matrica pokušavamo minimizirati?', 'Broj skalarnih množenja.', ['Broj matrica u rezultatu.', 'Broj elemenata konačne matrice.', 'Najveću dimenziju zadane matrice.'],
      'Redoslijed računanja mijenja dimenzije međurezultata.', 'Produkti su asocijativni. Zagrade mogu promijeniti trošak međukoraka p·q·r bez promjene konačne matrice.']
  ],
  P05: [
    ['Izbor aktivnosti', '§ P05.1', 'Koji kriterij daje optimalan broj kompatibilnih aktivnosti?', 'Najraniji završetak među trenutačno kompatibilnima.', ['Najraniji početak među trenutačno kompatibilnima.', 'Najkraće trajanje među trenutačno kompatibilnima.', 'Najkasniji završetak među trenutačno kompatibilnima.'],
      'Pokušaj ostaviti što više vremena za sve što slijedi.', 'Najraniji završetak može zamijeniti prvu aktivnost optimalnog rasporeda bez gubitka kasnijih aktivnosti.'],
    ['Huffmanov kod', '§ P05.2', 'Koje čvorove spaja jedan korak Huffmanova postupka?', 'Dva trenutačno najmanje težine.', ['Dva trenutačno najveće težine.', 'Samo dva izvorna lista.', 'Najlakši i najteži čvor.'],
      'Prioritetni red svaki put vadi minimum.', 'Izvadi dva minimuma, stvori roditelja težine jednake njihovu zbroju i vrati ga u red.'],
    ['Huffmanov kod', '§ P05.2', 'Što predstavlja δᵢ u cijeni C = Σ fᵢδᵢ?', 'Dubinu lista znaka i, odnosno duljinu njegova koda.', ['Frekvenciju znaka i.', 'Težinu roditelja znaka i.', 'Broj različitih kodova duljine i.'],
      'Kod lista čita se kao put od korijena.', 'Svaki brid na putu dodaje jedan bit. Broj bridova do lista je δᵢ.'],
    ['Huffmanov kod', '§ P05.2', 'Što ostaje jednako pri drukčijem razrješavanju izjednačenih težina u Huffmanovu algoritmu?', 'Minimalna ukupna cijena C.', ['Kôd svakog pojedinog znaka.', 'Točan poredak listova.', 'Dubina svakog pojedinog znaka.'],
      'Dva različita optimalna stabla mogu imati različite dodjele koda.', 'Izbor između jednakih težina ne mijenja minimalni zbroj Σ fᵢδᵢ. Pojedinačni kodovi mogu se razlikovati.'],
    ['Ruksak 0–1', '§ P05.3', 'Kod 0–1 ruksaka na koji red DP tablice prelazimo nakon uzimanja predmeta i?', 'Na red i−1 uz preostali kapacitet j−wᵢ.', ['Na red i uz kapacitet j−wᵢ.', 'Na red i−1 uz kapacitet j+wᵢ.', 'Na isti red i uz isti kapacitet j.'],
      'Svaki predmet možeš uzeti najviše jednom.', 'Nakon uzimanja ostaju samo prvih i−1 predmeta i kapacitet umanjen za masu wᵢ.'],
    ['Razlomački ruksak', '§ P05.4', 'Koji se pohlepni kriterij koristi za razlomački ruksak?', 'Silazni omjer vrijednosti i mase vᵢ/wᵢ.', ['Silazni red vrijednosti vᵢ.', 'Uzlazni red mase wᵢ.', 'Uzlazni omjer vrijednosti i mase vᵢ/wᵢ.'],
      'Predmet možeš uzeti i djelomično. Gledaš vrijednost po jedinici kapaciteta.', 'Uzmi najviše vrijednosti po jedinici mase. Od zadnjeg predmeta uzmi udio koji stane.']
  ],
  P06: [
    ['Amortizirana analiza', '§ P06.1', 'Što daje agregatni pristup ako ukupan trošak n operacija iznosi najviše T(n)?', 'Amortiziranu gornju granicu T(n)/n po operaciji u slijedu.', ['Stvarnu cijenu T(n)/n za svaku pojedinu operaciju.', 'Očekivanu cijenu za nasumično izabran ulaz.', 'Najgori trošak pojedine operacije jednak T(n)/n.'],
      'Raspodijeli ukupni trošak slijeda na njegove operacije.', 'Agregat daje gornju granicu po operaciji u amortiziranom smislu. Pojedina skupa operacija smije koštati više.'],
    ['Računovodstvena metoda', '§ P06.2', 'Koji uvjet moraju zadovoljiti krediti u računovodstvenoj metodi?', 'Ukupni kredit je nenegativan nakon svakog prefiksa operacija.', ['Ukupni kredit mora biti nenegativan samo na kraju.', 'Svaka operacija ima jednak stvarni i naplaćeni trošak.', 'Naplata svake operacije mora biti veća od njezina stvarnog troška.'],
      'Ušteđeni kredit mora već biti dostupan u trenutku plaćanja.', 'Nenegativnost kredita u svakom prefiksu jamči da dotadašnja naplata pokriva sve stvarne troškove.'],
    ['Metoda potencijala', '§ P06.3', 'Koja formula daje amortiziranu cijenu aᵢ?', 'cᵢ + Φᵢ − Φᵢ₋₁', ['cᵢ − Φᵢ + Φᵢ₋₁', 'cᵢ + Φᵢ + Φᵢ₋₁', 'Φᵢ − cᵢ'],
      'Stvarnoj cijeni dodaje se promjena potencijala od prije prema poslije.', 'Novi potencijal je Φᵢ, stari Φᵢ₋₁. Kad potencijal padne, oslobođeni potencijal smanjuje amortiziranu cijenu.'],
    ['Metoda potencijala', '§ P06.3', 'Za stog s Φ(S) = |S|, zašto MULTIPOP koji uklanja r elemenata ima amortiziranu cijenu 0?', 'Stvarni trošak je r, a potencijal se smanji za r.', ['Stvarni trošak je 0 jer je to jedna naredba.', 'Potencijal se poveća za r, a stvarni trošak je r.', 'Potencijal ostaje isti jer se radi o istoj strukturi.'],
      'Potencijal je broj elemenata prije odnosno poslije.', 'Skidanje r elemenata stoji r. Promjena potencijala je −r, pa r + (−r) = 0.'],
    ['Dinamička tablica', '§ P06.5', 'Zašto je ukupni trošak n umetanja u dinamičku tablicu s udvostručavanjem Θ(n)?', 'Uz n pisanja, geometrijski zbroj kopija je manji od 2n.', ['Zato što nijedno umetanje ne košta više od jedne operacije.', 'Pri svakom se umetanju kopira isti broj elemenata.', 'Broj kopija je Θ(n log n) pa dominira pisanje.'],
      'Kopiraju se kapaciteti 1, 2, 4, … samo pri širenju.', 'Treba n pisanja, a svi stari kapaciteti od 1 do zadnjeg manjeg od n zbrajaju se u manje od 2n.'],
    ['Dinamička tablica', '§ P06.6', 'Koji je razlog za prag skupljanja oko popunjenosti 1/4?', 'Razmak od praga širenja smanjuje učestalo naizmjenično kopiranje.', ['Tada se svi elementi mogu zadržati bez ikakva kopiranja.', 'Stvarna cijena svakoga brisanja time postane 1.', 'Tablica tada uvijek ostane točno napola puna.'],
      'Razmisli što bi se dogodilo kad bi malo umetanja i brisanja stalno prelazilo isti prag.', 'S odvojenim pragovima mora proći dovoljno operacija između promjena kapaciteta da se plati sljedeće kopiranje.']
  ],
  P07: [
    ['Ulančani hash', 'sl. 13–14', 'Gdje CH-Insert(T,x) umeće x pri sudaru?', 'Na početak vezane liste T[h(key(x))].', ['Na kraj vezane liste T[h(key(x))].', 'U prvi slobodni pretinac nakon T[h(key(x))].', 'U prethodni pretinac T[h(key(x))−1].'],
      'Sudar se rješava listom unutar istog pretinca.', 'Svi elementi preslikani u isti pretinac dijele listu. CH-Insert dodaje x na njezin početak.'],
    ['Faktor popunjenosti', 'sl. 14–17', 'Što znači α = n/m u ulančanom hashu?', 'Prosječan broj elemenata po pretincu.', ['Postotak zauzetih pretinaca.', 'Najdulju listu u tablici.', 'Najveći broj pretinaca za jednu vrijednost.'],
      'n je broj ključeva, a m broj pretinaca.', 'Broj svih elemenata podijeljen brojem pretinaca daje prosječnu duljinu liste. α može biti veći od 1.'],
    ['Ulančani hash', 'sl. 15–17', 'Koji je najgori slučaj za CH-Search?', 'Svi se ključevi preslikaju u jedan pretinac pa pretraga može tražiti Θ(n).', [
      'Svaki je ključ u zasebnom pretincu pa pretraga traži Θ(n).',
      'Pretinci su ravnomjerno popunjeni pa svaka pretraga traži Θ(log n).',
      'Prazan pretinac znači da se moraju pregledati sve liste.'
    ], 'CH-Search pregledava samo listu h(k). Kako može biti najdulja?', 'Ako svih n ključeva završi u istoj listi, traženi ključ može biti zadnji ili izostati.'],
    ['Funkcija hashiranja', 'sl. 18–19', 'Kako glasi hashiranje ostatkom dijeljenja?', 'h(k) = k mod m', ['h(k) = m mod k', 'h(k) = k/m', 'h(k) = (k + m) / 2'],
      'Indeksi idu od 0 do m−1.', 'Ostatak pri dijeljenju ključa k s brojem pretinaca m daje valjan indeks.'],
    ['Preskočna lista', 'sl. 22, 27', 'Što vrijedi za svaki ključ u preskočnoj listi?', 'Ključ je u L₁, a kopije na višim listama ovise o ishodima.', ['Ključ je samo u jednoj nasumično odabranoj listi.', 'Ključ uvijek mora biti u L₁ i L₂.', 'Ključ postoji samo na najvišoj listi koju je dosegnuo.'],
      'Umetanje počinje prije prvog poziva rand().', 'Donja lista L₁ sadrži sve ključeve. Svaki uzastopni uspjeh dodaje kopiju za još jednu razinu.'],
    ['Preskočna lista', 'sl. 24–25, 35', 'Gdje počinje pretraživanje preskočne liste?', 'Na glavi najviše liste.', ['Na kraju najniže liste.', 'Na glavi najniže liste.', 'Na posljednjem ključu najviše liste.'],
      'Pretraga najprije koristi najdulje preskoke.', 'Kreće se na najvišoj listi. Pretraga se spušta kad bi pomak udesno prešao traženi ključ.']
  ],
  P08: [
    ['Obilazak uređenog stabla', 'sl. 6–8', 'Što INORDER() ispisuje nakon obilaska prvog podstabla uređenog stabla?', 'Korijen, zatim ostala podstabla redom.', ['Sva ostala podstabla, a korijen na kraju.', 'Korijen, zatim ostala podstabla obrnutim redom.', 'Samo prvo čvorište svakog sljedećeg podstabla.'],
      'Za uređeno stablo na slajdu definicija vrijedi i kad korijen ima više od dvoje djece.', 'INORDER obiđe T₁, ispiše korijen, pa redom obiđe T₂,…,Tₖ.'],
    ['Razina i visina', 'sl. 6–7', 'Kako je definirana razina čvorišta?', 'Brojem lukova od korijena do čvorišta.', ['Brojem lukova od čvorišta do njegova najdubljeg lista.', 'Brojem njegove djece.', 'Brojem čvorišta na njegovoj razini.'],
      'Razina korijena je 0.', 'Razina mjeri put od korijena prema dolje. Visina gleda suprotan dio, od čvorišta do najudaljenijeg lista.'],
    ['Crveno-crne invarijantnosti', 'sl. 14–15', 'Što vrijedi za crveno čvorište u crveno-crnom stablu?', 'Oba su mu djeteta crna, uključujući NULL lišće.', ['Oba su mu djeteta crvena.', 'Najmanje jedno dijete mora biti crveno.', 'Svaki njegov potomak mora biti crn.'],
      'CI zabranjuje vezu između dvaju crvenih čvorišta.', 'Neposredno dijete crvenog čvorišta mora biti crno. Na većoj udaljenosti smiju se ponovno pojaviti crveni potomci.'],
    ['Crveno-crne invarijantnosti', 'sl. 14–16', 'Što zahtijeva BHI?', 'Od danog čvorišta do svakog njegova lista jednak je broj crnih čvorišta.', [
      'Svaki put od korijena do lista ima jednaku duljinu.',
      'Svaka razina ima jednako mnogo crvenih i crnih čvorišta.',
      'Lijevo i desno podstablo uvijek imaju jednak broj čvorišta.'
    ], 'BHI se odnosi na jednu boju i putove od zadanog čvorišta.', 'Crna visina je jednaka na svim putovima od istog čvorišta do potomaka NULL. Ukupne duljine mogu se razlikovati.'],
    ['Crveno-crno dodavanje', 'sl. 22–24', 'Kod dodavanja od dna prema vrhu, što se odmah radi ako su O i S crveni?', 'Oboji O i S crno, a D crveno.', ['Oboji O crno, a S i D ostavi kakvi jesu.', 'Oboji x crno i odmah rotiraj s O.', 'Oboji D crno, a O i S crveno.'],
      'O je otac, S stric, D djed. Nalaziš se u scenariju 2.', 'Scenarij 2 rješava sukob prebojenjem. Nakon što O i S postanu crni, popravak se po potrebi nastavlja prema korijenu kod D.'],
    ['Visina crveno-crnog stabla', 'sl. 16–19', 'Koju gornju granicu visine h za n čvorišta daje teorem sa slajda?', 'h ≤ 2 log(n + 1)', ['h ≤ log(n + 1) za svako takvo stablo', 'h ≥ 2 log(n + 1)', 'h ≤ log log(n + 1)'],
      'Crnih čvorišta na putu je barem otprilike polovica.', 'Iz bh(x) ≥ h/2 i n ≥ 2^bh(x) − 1 slijedi n + 1 ≥ 2^(h/2), pa h ≤ 2 log(n + 1).']
  ],
  P09: [
    ['Samopodešavanje', 'sl. 13, 18', 'Što se događa nakon uspješnog SPLAY(K,T)?', 'Čvorište s ključem K postaje korijen, a stablo ostaje BST.', [
      'K postaje korijen, a poredak BST-a smije se prekršiti.',
      'K ostaje na mjestu, a svi čvorovi na putu zamijene boju.',
      'Roditelj K postaje korijen, a K ostaje njegovo dijete.'
    ], 'SPLAY koristi rotacije koje čuvaju poredak ključeva.', 'Pronađeni ključ diže se do korijena operacijama samopodešavanja. Rotacije ne mijenjaju poredak ključeva.'],
    ['Samopodešavanje', 'sl. 15–17', 'Koje rotacije trebaju kad je x desno dijete oca koji je lijevo dijete djeda?', 'Lijeva oko oca pa desna oko djeda.', ['Desna oko oca pa lijeva oko djeda.', 'Dvije desne u istom smjeru.', 'Jedna lijeva oko djeda.'],
      'Smjerovi veza između x, oca i djeda su različiti.', 'Prvo lijeva rotacija podiže x iznad oca. Zatim desna rotacija podiže x iznad djeda.'],
    ['Samopodešavanje', 'sl. 20–21', 'Koji je postupak umetanja novog ključa u samopodešavajuće stablo?', 'Umetni ga prema pravilima BST-a pa izvedi SPLAY.', ['Postavi ga kao korijen prije ikakve usporedbe ključeva.', 'Umetni ga na dno pa odradi samo jedno prebojenje.', 'Izvedi SPLAY nad korijenom pa umetni ključ bez rotacija.'],
      'Prvi korak čuva poredak, drugi prilagođava oblik.', 'Obično BST umetanje daje valjan položaj. SPLAY nakon toga dovede novi ključ u korijen.'],
    ['B-stablo', 'sl. 34', 'Što vrijedi za listove B-stabla sa slajdova?', 'Svi listovi imaju jednaku dubinu.', ['Listovi smiju biti na svim dubinama.', 'Svaki list ima točno m−1 ključeva.', 'Svi listovi moraju biti djeca korijena.'],
      'Traži uvjet koji osigurava da svi putovi od korijena do listova budu jednako dugi.', 'Jednaka dubina svih listova omogućuje predvidljiv broj razina pri pretraživanju.'],
    ['B-stablo', 'sl. 34', 'Koji je najveći dopušteni broj ključeva u listu B-stabla reda m?', 'm−1', ['m', '⌊m/2⌋', 'm+1'],
      'Kod unutarnjeg čvorišta broj ključeva je za jedan manji od broja djece.', 'Slajd za list izričito daje najviše m−1 ključeva. ⌊m/2⌋ je minimalni broj za nekorijenska čvorišta.'],
    ['B-stablo', 'sl. 36–42', 'Što se događa sa srednjim ključem pri cijepanju prepunog lista?', 'Premjesti se u roditelja, a preostali ključevi formiraju dva lista.', [
      'Ostaje kopiran u oba nova lista.',
      'Premjesti se samo u desni list, a roditelj se ne mijenja.',
      'Briše se i iz roditelja i iz listova.'
    ], 'Srednji ključ razdvaja dvije polovice.', 'Roditelj dobiva razdjelni ključ. Ako se i on prepuni, isti se postupak nastavlja prema korijenu.']
  ],
  P10: [
    ['Disjunktivni skupovi', 'sl. 4–5', 'Što vraća Find-Set(x)?', 'Predstavnika skupa kojem pripada x.', ['Veličinu skupa kojem pripada x.', 'Novi singleton {x}.', 'Sve skupove koji sadrže element različit od x.'],
      'Svaki skup ima istaknutog predstavnika koji je njegov član.', 'Find-Set identificira skup preko njegova predstavnika. Make-Set stvara novi singleton.'],
    ['Disjunktivni skupovi', 'sl. 12–13', 'U običnoj implementaciji stablom sa slajda, što radi Union(x,y) nakon nalaženja predstavnika?', 'Postavi parent(yRep) = xRep.', ['Postavi parent(y) = x i ostavi yRep kao korijen.', 'Postavi parent(xRep) = y i ukloni oba skupa.', 'Promijeni parent za svaki član prvog skupa na y.'],
      'Pseudokod mijenja samo vezu jednoga predstavnika.', 'Dostupni pseudokod pripaja korijen skupa y ispod korijena skupa x.'],
    ['Komprimiranje puta', 'sl. 33–35', 'Što komprimiranje puta nakon PC-Find-Set(x) mijenja?', 'Čvorišta na putu počnu izravno pokazivati na pronađenog predstavnika.', [
      'Svaki čvor u cijeloj šumi počne pokazivati na isti korijen.',
      'Predstavnik postane x bez obzira na stari korijen.',
      'Sva čvorišta na putu dobiju novog predstavnika iz drugog skupa.'
    ], 'Prati povratak iz rekurzivnog poziva Parent(x).', 'PC-Find-Set prvo nađe korijen, pa na povratku postavi vrijednosti parent za čvorove na pretraženom putu.'],
    ['Minimalno razapeto stablo', 'sl. 46–49', 'Što se minimizira u težinskom problemu MST?', 'Zbroj težina lukova razapetog stabla.', ['Zbroj udaljenosti od izabranog korijena.', 'Najveća dubina razapetog stabla.', 'Broj čvorišta razapetog stabla.'],
      'Svi vrhovi grafa moraju biti obuhvaćeni. Cilj slijedi funkciju w(T).', 'Razapeto stablo pokriva sva čvorišta bez ciklusa. Od takvih stabala biramo ono najmanje ukupne težine.'],
    ['Kruskalov algoritam', 'sl. 59–60', 'Kada Kruskal prihvaća sljedeći luk (u,v) iz uzlaznog poretka?', 'Kada Find-Set(u) i Find-Set(v) daju različite predstavnike.', [
      'Kada Find-Set(u) i Find-Set(v) daju istog predstavnika.',
      'Kada su oba kraja već u istom stablu koje raste od početnog korijena.',
      'Kad je jedan kraj čvorište najmanjeg stupnja.'
    ], 'Prihvaćeni luk mora povezati dvije komponente.', 'Ako su krajevi u istom skupu, luk bi zatvorio ciklus. U suprotnom se luk dodaje i skupovi se ujedine.'],
    ['Primov algoritam', 'sl. 65–68', 'Kako raste skup odabranih lukova A u Primovu algoritmu?', 'Kao jedno stablo, preko najlakšeg luka od stabla do čvorišta izvan njega.', [
      'Kao šuma koja prihvaća globalno najlakši luk između bilo kojih dviju komponenti.',
      'Kao put po čvorištima poredanim prema udaljenosti od izvora.',
      'Kao skup svih lukova incidentnih početnom čvorištu.'
    ], 'A se širi iz proizvoljnog početnog čvorišta.', 'Siguran je lagani luk preko prijelaza između čvorišta u stablu i čvorišta izvan njega.']
  ],
  P11: [
    ['DFS i BFS', 'sl. 6–16', 'Kako se implementira torba za DFS, a kako za BFS?', 'DFS stogom, BFS redom.', ['DFS redom, BFS stogom.', 'Oboje hrpom.', 'DFS hrpom, BFS stogom.'],
      'Razlikuj zadnje dodano od prvog dodanog čvorišta.', 'Stog prvo vadi posljednje dodano i ide u dubinu. Red prvo vadi najranije dodano i obrađuje slojeve.'],
    ['BFS i putovi', 'sl. 15–16', 'Koji put od izvora jamči BFS stablo u povezanoj komponenti?', 'Put s najmanje lukova.', ['Put s najmanjom težinom za proizvoljne težine.', 'Put s najvećim mogućim brojem lukova.', 'Put koji je najkraći samo do prvog susjeda.'],
      'BFS se širi po slojevima čija se udaljenost broji u koracima.', 'Prvi pronalazak čvorišta BFS-om daje minimalan broj lukova od izvora.'],
    ['Opuštanje luka', 'sl. 31–35', 'Kad je luk (u,v) napet?', 'Kad dist(u) + w(u,v) < dist(v).', ['Kad dist(u) + w(u,v) = dist(v).', 'Kad dist(u) + w(u,v) > dist(v).', 'Kad dist(v) + w(u,v) < dist(u).'],
      'Novi put kroz u mora strogo poboljšati put do v.', 'Ako su troškovi jednaki, postojeća vrijednost dist(v) ostaje. Samo kraći put pokreće Relax(u,v).'],
    ['Dijkstrin algoritam', 'sl. 34–39', 'Što je ključ čvorišta v u Dijkstrinoj hrpi?', 'Trenutačna vrijednost dist(v).', ['Vrijednost pred(v).', 'Najmanja težina odlaznog luka iz v.', 'Abecedni poredak čvorišta.'],
      'Bira se još neobrađeno čvorište s najboljom trenutačnom udaljenosti.', 'Hrpa je uređena po udaljenostima od izvora. Opuštanje luka može smanjiti ključ.'],
    ['Bellman–Ford', 'sl. 39, 43–49', 'Koji obrađeni algoritam može raditi s negativnim lukovima i otkrivati negativne cikluse?', 'Bellman–Ford.', ['Dijkstra s jednom obradom svakog čvorišta.', 'Kruskal.', 'BFS po broju lukova.'],
      'Traži algoritam najkraćih putova koji dopušta ponovno poboljšavanje procjena.', 'Bellman–Ford ponovno razmatra lukove. Nastavak poboljšavanja nakon propisanog broja prolaza ukazuje na dosegljiv negativni ciklus.'],
    ['Floyd–Warshall', 'sl. 64–67', 'Što uspoređuje Floyd–Warshall kada se dopusti još jedno međučvorište r?', 'Dosadašnji put u→v i put u→r→v uz prethodno dopuštena međučvorišta.', [
      'Izravni luk u→v i zbroj težina svih lukova iz r.',
      'Najdulje putove iz u i v do r.',
      'Samo prethodnike u i v, bez njihovih udaljenosti.'
    ], 'Najbolji put ili koristi novo dopušteno čvorište ili ga zaobiđe.', 'Za dist(u,v,r) uzima se minimum između dist(u,v,r−1) i dist(u,r,r−1) + dist(r,v,r−1).']
  ],
  P12: [
    ['Klase P, NP i co-NP', 'sl. 10–12', 'Što definira članstvo da/ne problema u NP?', 'Za odgovor „da“ postoji dokaz provjerljiv u polinomskom vremenu.', [
      'Za odgovor „ne“ postoji dokaz provjerljiv u polinomskom vremenu.',
      'Rješenje za svaki ulaz može se pronaći samo eksponencijalno.',
      'Dokaz za „da“ mora se moći pronaći u konstantnom vremenu.'
    ], 'NP govori o provjeri ponuđenog svjedoka za pozitivan odgovor.', 'NP zahtijeva polinomsku provjeru pozitivnog svjedoka. Ona sama ne daje brz način njegova pronalaska.'],
    ['Klase P, NP i co-NP', 'sl. 12, 18', 'Koja inkluzija vrijedi za P prema dvjema klasama provjere?', 'P ⊆ NP i P ⊆ co-NP.', ['NP ⊆ P i co-NP ⊆ P.', 'P ⊆ NP, ali P i co-NP su disjunktni.', 'P ⊆ co-NP, ali P i NP su disjunktni.'],
      'Ako problem možeš riješiti brzo, možeš odgovor provjeriti ponovnim rješavanjem.', 'Polinomski algoritam odlučivanja izračunava i pozitivan i negativan odgovor. Zato je svaki problem u P u obje klase.'],
    ['NP-težina i NP-potpunost', 'sl. 20–24', 'Koja kombinacija je dovoljna za NP-potpunost problema Π?', 'Π je NP-težak i pripada NP.', ['Π je samo NP-težak.', 'Π pripada samo NP.', 'Π je proizvoljan problem s eksponencijalnim algoritmom.'],
      'NP-potpunost traži težinu i mogućnost polinomske provjere pozitivnog svjedoka.', 'NP-težina uspostavlja donju usporedbu s problemima u NP. Zasebno treba pokazati da je i Π član NP.'],
    ['Smjer redukcije', 'sl. 26–28', 'Da pokažeš NP-težinu Π iz poznatog NP-teškog problema A, koji smjer redukcije trebaš?', 'A → Π, uz polinomsku transformaciju.', ['Π → A, uz polinomsku transformaciju.', 'Π → Π s nepromijenjenim ulazom.', 'A → Π uz proizvoljno eksponencijalnu transformaciju.'],
      'Pretpostavi brz algoritam za Π i iskoristi ga da riješiš A.', 'Instancu A moraš brzo pretvoriti u instancu Π uz očuvanje odgovora. Rješavanjem Π tada dobiješ odgovor za A.'],
    ['Ispunjivost kruga', 'sl. 6–11, 28–32', 'Koji je svjedok za odgovor „da“ na problem ispunjivosti kruga?', 'Dodjela ulaza koja računanjem kruga daje izlaz 1.', ['Dodjela koja na izlazu daje 0.', 'Popis tipova vrata bez vrijednosti ulaza.', 'Činjenica da krug ima barem jedna ILI vrata.'],
      'Ispunjivost znači da postoji barem jedna dodjela s pozitivnim izlazom.', 'Provjeravatelj evaluira vrata za ponuđene ulaze. Izlaz 1 potvrđuje da je krug ispunjiv.'],
    ['Redukcija na SAT', 'sl. 28–32', 'Zašto se kod redukcije kruga na SAT u konjunkciju dodaje izlazna varijabla y?', 'Tako se traži da izlaz kruga bude 1.', ['Tako se uklone sve međuvarijable.', 'Tako se izlaz kruga postavi na 0.', 'Tako formula vrijedi za svaku ulaznu dodjelu.'],
      'Uvjeti vrata sami kažu kako evaluirati krug za zadane ulaze.', 'Konjunkcija s y zahtijeva da su i vrata ispravno povezana i izlaz istinit. To čuva ispunjivost izvorne instance.']
  ]
};

export const theoryCards = Object.entries(byLecture).flatMap(([lecture, cards]) =>
  [...cards, ...extraTheory[lecture], ...theoryScenarios[lecture]].map(([title, reference, prompt, answer, alternatives, hint, explanation], i) => ({
    id: lecture + '-' + (i + 1), lecture, title, reference, prompt, answer, alternatives, hint, explanation
  }))
);

const byId = new Map(theoryCards.map(card => [card.id, card]));

export function makeTheoryProblem({ id, seed }) {
  const card = byId.get(id);
  return {
    id: card.id,
    title: card.title,
    lecture: card.lecture,
    reference: card.reference,
    prompt: card.prompt,
    fields: [single('Odaberi jedan odgovor', card.answer, card.alternatives, seeded(seed))],
    hints: [card.hint],
    steps: [card.explanation],
    maxPoints: 1
  };
}
