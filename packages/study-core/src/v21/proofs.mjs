import { equation as displayMath, fraction, notation, power, subscript } from './math-html.mjs';

const math = expression => '<span class="math">' + expression + '</span>';
const equation = expression => '<span class="proof-equation">' + math(expression) + '</span>';

function proof(id, lecture, title, reference, method, prompt, steps, criteria, mistake, supplement = false) {
  return { id, lecture, title, reference, method, prompt, steps, criteria, mistake, supplement,
    fields: [{ type: 'text', label: 'Tvoj dokaz' }], maxPoints: 2 };
}

export function proofWeights(maxPoints = 2) {
  const full = Math.round(maxPoints * 100);
  const first = Math.floor(full / 4);
  const second = Math.floor((full + 2) / 4);
  return [first / 100, second / 100, (full - first - second) / 100];
}
export const proofs = [
  proof('theta-constants', 'P01', 'Formalni dokaz oznake Θ', 'Zbirka, P01.1 · str. 21–39',
    'Definicija i izbor konstanti',
    'Dokaži prema definiciji da je ' + math('f(n) = 3n² + 7n + 2 ∈ Θ(n²)') + '. Navedi obje konstante i prag.',
    [
      'Tražimo ' + math('c₁, c₂ > 0') + ' i ' + math('n₀') + ' takve da je ' + math('0 ≤ c₁n² ≤ f(n) ≤ c₂n²') + ' za svaki ' + math('n ≥ n₀') + '.',
      'Za svaki ' + math('n ≥ 1') + ' svi su članovi nenegativni, pa je ' + math('3n² ≤ f(n)') + '.',
      'Za ' + math('n ≥ 1') + ' vrijedi ' + math('n ≤ n²') + ' i ' + math('1 ≤ n²') + '. Zato ' + equation('3n² + 7n + 2 ≤ 3n² + 7n² + 2n² = 12n².'),
      'Uzmi ' + math('c₁ = 3, c₂ = 12, n₀ = 1') + ' i primijeni definiciju oznake Θ.'
    ], ['Napisan je uvjet s oba pozitivna faktora i pragom.', 'Opravdana je donja granica.', 'Opravdana je gornja granica te navedene valjane konstante i zaključak.'],
    'Za Θ trebaju obje nejednakosti. Konstante mogu biti i drukčije ako nejednakosti vrijede za svaki n od odabranog praga.'),
  proof('little-o-limit', 'P01', 'Stroga granica iz limesa kvocijenta', 'Zbirka, P01.2 · str. 31–42',
    'Limes i definicija malog o',
    'Dokaži da je ' + math('n log₂ n ∈ o(n²)') + '. Poveži dobiveni limes s definicijom malog o.',
    [
      'Za ' + math('n ≥ 2') + ' obje su funkcije nenegativne, a nazivnik je pozitivan.' + displayMath(
        fraction(['n·', subscript('log', 2), 'n'], power('n', 2)), '=', fraction([subscript('log', 2), 'n'], 'n')),
      'Promatraj realni ' + math('x → ∞') + '. Brojnik i nazivnik idu u beskonačnost. Primijeni L’Hôpitalovo pravilo.'
        + displayMath(subscript('lim', 'x→∞'), fraction('ln(x)', 'x·ln(2)'), '=', subscript('lim', 'x→∞'), fraction(1, 'x·ln(2)'), '= 0'),
      'Isti limes zato vrijedi po prirodnim brojevima. Za svaki ' + math('c > 0') + ' postoji ' + math('n₀') + ' tako da je kvocijent manji od c kad je ' + math('n ≥ n₀') + '. Pomnoži s ' + math('n²') + ' i zaključi ' + math('n log₂ n ∈ o(n²)') + '.'
    ], ['Kvocijent je sveden na log₂ n/n.', 'Limes 0 izveden je valjanim postupkom.', 'Limes je povezan s uvjetom za svaku pozitivnu konstantu c.'],
    'Jedan odabir c dovoljan je za O, a dokaz za o treba vrijediti za svaku pozitivnu konstantu c.'),
  proof('recurrence-induction', 'P02', 'Egzaktna rekurzija potpunom indukcijom', 'Zbirka, P02.1 · primjer P02/29',
    'BI, PI, KI po potencijama dvojke',
    'Neka je ' + math('f(1)=1') + ' i ' + math('f(n)=2f(n/2)+1') + ' za potencije dvojke ' + math('n ≥ 2') + '. Dokaži da je ' + math('f(n)=2n−1') + '.',
    [
      '<strong>BI.</strong> Za ' + math('n=1') + ' desna strana je ' + math('2·1−1=1=f(1)') + '.',
      '<strong>PI.</strong> Pretpostavi da tvrdnja vrijedi za sve manje potencije dvojke. Za ' + math('n ≥ 2') + ' argument ' + math('n/2') + ' pripada toj domeni.',
      '<strong>KI.</strong> Iskoristi rekurziju i PI.' + displayMath('f(n) = 2[2·', fraction('n', 2), '−1] + 1 = 2(n−1) + 1 = 2n−1'),
      'Potpunom indukcijom tvrdnja vrijedi za svaki ' + math('n=2<sup>k</sup>, k≥0') + '.'
    ], ['Provjerena je baza n=1.', 'PI se primjenjuje na manji argument n/2 iz iste domene.', 'Prikazani su uvrštavanje, sređivanje i završni zaključak.'],
    'Domena „potencije dvojke“ osigurava da svaki rekurzivni argument dođe točno do baze.'),
  proof('recurrence-log-bound', 'P02', 'Indukcijska gornja granica O(log n)', 'Zbirka, P02.1 · str. 4–31',
    'Supstitucija s eksplicitnom konstantom',
    'Za ' + math('T(1)=1') + ' i ' + math('T(n)=T(n/2)+1') + ' na potencijama dvojke dokaži da ' + math('T(n) ≤ 2 log₂ n') + ' za ' + math('n ≥ 2') + '.',
    [
      '<strong>BI.</strong> ' + math('T(2)=T(1)+1=2=2 log₂ 2') + '.',
      '<strong>PI.</strong> Pretpostavi granicu za sve manje potencije dvojke barem 2. Za ' + math('n≥4') + ' to obuhvaća ' + math('n/2') + '.',
      '<strong>KI.</strong> ' + equation('T(n) ≤ 2log₂(n/2)+1 = 2log₂ n−1 ≤ 2log₂ n.'),
      'Za prag ' + math('n₀=2') + ' i konstantu ' + math('c=2') + ' dobivamo ' + math('T(n)∈O(log₂ n)') + ' na zadanoj domeni.'
    ], ['Baza je n=2 i T(2)=2.', 'PI vrijedi na n/2 za n≥4.', 'Logaritam je rastavljen i odabrani c i n₀ su opravdani.'],
    'Baza n=1 ne zadovoljava ovu nejednakost jer je T(1)=1, a log₂ 1=0.'),
  proof('annihilator', 'P03', 'Uništavač i provjera nehomogene rekurzije', 'Zbirka, P03.1–P03.2 · str. 8–25, 34–71',
    'Operator pomaka i dvostruki korijen',
    'Izvedi i provjeri zatvoren oblik za ' + math('T(0)=1, T(n)=3T(n−1)+3<sup>n</sup>') + ' za ' + math('n≥1') + '.',
    [
      'Operator ' + math('L') + ' pomiče niz unaprijed. Za homogeni dio je ' + math('Q(L)=L−3') + ', a geometrijski član poništava i ' + math('A(L)=L−3') + '.',
      'Ukupni je operator ' + math('(L−3)²') + '. Dvostruki korijen 3 daje ' + math('T(n)=(c₁n+c₂)3<sup>n</sup>') + '.',
      'Iz ' + math('T(0)=1') + ' izlazi ' + math('c₂=1') + '. Iz zadane rekurzije je ' + math('T(1)=3·1+3=6=3(c₁+1)') + ', pa je ' + math('c₁=1') + '.',
      'Provjeri izvornu relaciju za ' + math('n≥1') + '.' + equation('3·n·3<sup>n−1</sup>+3<sup>n</sup>=(n+1)3<sup>n</sup>.') + 'Baza i relacija su zadovoljene, a relacija određuje svaki idući član jednoznačno.'
    ], ['Određena su oba faktora L−3.', 'Oblik za dvostruki korijen i konstante izvedeni su iz uvjeta.', 'Izvorna relacija i baza provjerene su uvrštavanjem.'],
    'T(1) se mora izračunati iz izvorne rekurzije. Ne možeš ga slobodno zadati kao novu bazu.'),
  proof('lcs-correctness', 'P04', 'Ispravnost rekurzije za najdulji zajednički podniz', 'Zbirka, P04.3 · str. 36–52',
    'Optimalna podstruktura s dva slučaja',
    'Obrazloži formulu za ' + math('c(i,j)') + ', duljinu najduljeg zajedničkog podniza prefiksa ' + math('Y[1..i]') + ' i ' + math('X[1..j]') + '.',
    [
      'Ako je jedan prefiks prazan, najdulji zajednički podniz ima duljinu 0. To daje bazu ' + math('c(0,j)=c(i,0)=0') + '.',
      'Ako su zadnji znakovi jednaki, optimalni podniz možemo završiti tim znakom u oba prefiksa. Kad završava drugim znakom, zajednički znak možemo dodati na kraj i dobiti dulji podniz. Kad već završava njime, njegove posljednje pojave možemo upariti na krajevima prefiksa.',
      'Uklanjanje tog zadnjeg znaka ostavlja zajednički podniz kraćih prefiksa. Obratno, njihov najdulji podniz možemo produljiti za zajednički znak.' + equation('c(i,j)=c(i−1,j−1)+1.'),
      'Ako su zadnji znakovi različiti, barem jedan kraj ostaje neiskorišten. Oba podproblema daju izvedive podnizove, pa uzimamo veći.' + equation('c(i,j)=max(c(i−1,j), c(i,j−1)).')
    ], ['Definirano je značenje ćelije i rubnih vrijednosti.', 'Objašnjen je slučaj jednakih znakova u oba smjera.', 'Objašnjeno je zašto kod različitih znakova uzimamo maksimum.'],
    'Podniz smije preskakati znakove. Kod različitih znakova treba razmotriti oba kraća prefiksa.'),
  proof('matrix-split', 'P04', 'Ispravnost rekurzije za zagrađivanje matrica', 'Zbirka, P04.4 · str. 55–81',
    'Optimalna podstruktura preko posljednjeg množenja',
    'Neka matrica ' + math('Aᵢ') + ' ima dimenzije ' + math('pᵢ₋₁ × pᵢ') + '. Izvedi rekurziju za minimalan broj skalarnih množenja produkta ' + math('Aᵢ…Aⱼ') + '.',
    [
      'Neka ' + math('m(i,j)') + ' bude minimalan broj skalarnih množenja. Za jednu matricu je ' + math('m(i,i)=0') + '.',
      'Posljednje množenje razdvaja lanac na podlance ' + math('Aᵢ…Aₖ') + ' i ' + math('Aₖ₊₁…Aⱼ') + ' za neki ' + math('i≤k<j') + '. Ako podlanac u optimalnom rješenju nije minimalno izračunan, zamijeni njegovo zagrađivanje boljim. Završne dimenzije ostaju iste.',
      'Rezultati podlanaca su dimenzija ' + math('pᵢ₋₁×pₖ') + ' i ' + math('pₖ×pⱼ') + ', pa posljednje množenje košta ' + math('pᵢ₋₁pₖpⱼ') + '.',
      'Svaki takav rez daje izvedivo zagrađivanje, a jedno od njih je optimalno.' + equation('m(i,j)=min<sub>i≤k&lt;j</sub> {m(i,k)+m(k+1,j)+pᵢ₋₁pₖpⱼ}.')
    ], ['Definirano je stanje m(i,j) i baza.', 'Pokazano je zašto oba podlanca moraju biti optimalno riješena.', 'Točno su izvedeni trošak zadnjeg množenja i raspon minimuma.'],
    'Posljednje množenje košta pᵢ₋₁pₖpⱼ. Unutarnja dimenzija ovisi o rezu k.'),
  proof('activity-exchange', 'P05', 'Optimalnost izbora aktivnosti po završetku', 'Zbirka, P05.1 · str. 5–17',
    'Argument zamjene i isti podproblem',
    'Dokaži da odabir kompatibilne aktivnosti s najranijim završetkom daje najveći broj aktivnosti. Vrijedi ' + math('sⱼ≥fᵢ') + ' za susjedne aktivnosti u rasporedu.',
    [
      'Neka je ' + math('a₁') + ' aktivnost najmanjeg vremena završetka, a ' + math('aₖ') + ' prva aktivnost u proizvoljnom optimalnom rasporedu. Ako su iste, prvi je izbor već optimalan.',
      'Ako se razlikuju, zamijeni ' + math('aₖ') + ' s ' + math('a₁') + '. Sljedeća aktivnost počinje u ' + math('s≥fₖ≥f₁') + ', pa raspored ostaje kompatibilan. Broj aktivnosti ostaje isti.',
      'Preostale aktivnosti s ' + math('s≥f₁') + ' čine isti tip problema. Kad optimalno riješimo taj ostatak, dobijemo optimalan cijeli raspored. Ponavljaj isti argument dok ostatak ne postane prazan.'
    ], ['Odabrani su pohlepni prvi izbor i prvi izbor optimalnog rasporeda.', 'Zamjena je opravdana nejednakošću vremena završetka i čuva broj aktivnosti.', 'Objašnjeno je ponavljanje argumenta na kompatibilnom ostatku.'],
    'Najraniji završetak nije najkraće trajanje. Cilj je najveći broj aktivnosti.'),
  proof('huffman-optimal', 'P05', 'Optimalnost Huffmanova spajanja', 'Zbirka, P05.2 · str. 19–30',
    'Zamjena listova, sažimanje i indukcija',
    'Dokaži da u optimalnom binarnom prefiksnom kodu dva znaka najmanjih težina mogu biti braća na najvećoj dubini. Objasni zašto ih Huffman može spojiti.',
    [
      'Za barem dva znaka uzmi optimalno puno binarno kodno stablo. Unutarnja čvorišta s jednim djetetom mogu se ukloniti bez povećanja cijene. Najdublji list ima brata na istoj dubini.',
      'Neka su ' + math('x,y') + ' dva najlakša znaka. Premjesti ih na najdublja bratska mjesta zamjenama s težim ili jednako teškim znakovima. Za lakšu težinu a i težu b te dubine ' + math('d≤D') + ' promjena cijene je ' + math('(b−a)(d−D)≤0') + '. Zato i nakon zamjena stablo može ostati optimalno.',
      'Sažmi ' + math('x,y') + ' u list težine ' + math('f(x)+f(y)') + '. Pri vraćanju djece cijena poraste točno za taj zbroj. Bolje sažeto stablo tako bi dalo bolje izvorno stablo, što proturječi optimalnosti.',
      'Indukcija po broju znakova, s bazom jedan znak, opravdava ponavljanje spajanja.'
    ], ['Obrazloženi su najdublji bratski listovi.', 'Zamjena najlakših listova obrazložena je preko ponderiranih dubina.', 'Utvrđena je točna razlika cijena pri sažimanju i izveden je indukcijski zaključak.'],
    'Samo opis algoritma nije dokaz. Pokaži zašto zamjena i smanjivanje problema čuvaju optimalnost.', true),
  proof('fractional-exchange', 'P05', 'Optimalnost razlomačkog ruksaka', 'Zbirka, P05.4 · str. 48–57',
    'Zamjena jednake mase',
    'Dokaži da uzimanje predmeta po padajućem omjeru ' + math('rᵢ=vᵢ/wᵢ') + ' maksimizira vrijednost razlomačkog ruksaka. Pretpostavi pozitivne mase i nenegativne vrijednosti.',
    [
      'Poredaj predmete tako da je ' + math('r₁≥r₂≥…≥rₙ') + '. Uzmi optimalno rješenje koje se najdulje slaže s pohlepnim redom.',
      'Ako prvi različiti predmet i ima premalo mase u optimalnom rješenju, a ono koristi dio kasnijeg predmeta j, prebaci istu masu ' + math('Δ') + ' s j na i. Vrijednost se mijenja za ' + math('Δ(rᵢ−rⱼ)≥0') + ', a ukupna masa ostaje ista. Ako kapacitet nije popunjen, nedostajuću masu prvo možeš dodati izravno.',
      'Ponavljaj zamjene dok udio i ne bude jednak pohlepnom izboru. To daje optimalno rješenje s duljim jednakim prefiksom, pa razlika nije bila potrebna. Zato je pohlepni raspored optimalan.'
    ], ['Naveden je poredak omjera i prvi različiti predmet.', 'Razmjena iste mase čuva izvedivost i ne smanjuje vrijednost.', 'Zaključak pokriva daljnje predmete i nepopunjen kapacitet.'],
    'Argument zamjenjuje proizvoljan dio mase. Zbog toga se ne može prenijeti na problem 0–1.', true),
  proof('amortized-array', 'P06', 'Agregatni dokaz za udvostručavanje tablice', 'Zbirka, P06.5 · str. 37–48',
    'Geometrijski zbroj kopiranja',
    'Dokaži da n uzastopnih umetanja u početno praznu tablicu ukupno stoji Θ(n). Prvi je kapacitet 1, pun se kapacitet udvostručuje, zapis ili kopija jednog elementa košta 1.',
    [
      'Svako umetanje upiše jedan novi element. Osnovni je trošak n.',
      'Pri rastu punog kapaciteta ' + math('2ʲ') + ' kopiramo ' + math('2ʲ') + ' starih elemenata. Zadnji kopirani kapacitet ' + math('2ᵏ') + ' strogo je manji od n jer rast treba tek za još jedno umetanje.',
      'Ako je bilo kopiranja, ukupan je broj kopija ' + math('1+2+…+2ᵏ=2<sup>k+1</sup>−1&lt;2n') + '. Ako kopiranja nije bilo, zbroj je 0.',
      'Stoga je ' + math('n≤T(n)&lt;3n') + ' za ' + math('n≥1') + '. Ukupno je Θ(n), odnosno Θ(1) amortizirano po umetanju.'
    ], ['Uračunato je n novih zapisa.', 'Kapaciteti kopiranja povezani su s potencijama dvojke i zbrojem manjim od 2n.', 'Dane su obje granice ukupnog troška i amortizirani zaključak.'],
    'U zadnjem umetanju u tablicu koja se upravo puni još nema kopiranja.'),
  proof('counter-potential', 'P06', 'Binarni brojač metodom potencijala', 'Zbirka, P06.2–P06.3 · str. 17–35',
    'Promjena potencijala i teleskopiranje',
    'Dokaži da u brojaču koji kreće od nule inkrement stoji najviše 2 amortizirano, ako je cijena jedan po promjeni bita. Obuhvati i prelijevanje.',
    [
      'Neka je ' + math('Φ(Dᵢ)') + ' broj jedinica nakon i-tog inkrementa. Vrijedi ' + math('Φ(D₀)=0') + ' i svi su potencijali nenegativni.',
      'Neka je u broj promjena 0→1, a v broj promjena 1→0. Stvarni trošak je ' + math('cᵢ=u+v') + ', a ' + math('ΔΦ=u−v') + '.',
      'Amortizirana cijena je ' + equation('aᵢ=cᵢ+ΔΦ=(u+v)+(u−v)=2u≤2.') + 'Bez prelijevanja u=1, a pri prelijevanju u=0.',
      'Teleskopiranjem je ' + math('∑cᵢ=∑aᵢ−Φ(Dₙ)+Φ(D₀)≤2n') + '.'
    ], ['Zadan je nenegativan potencijal i njegova početna vrijednost.', 'Izvedeni su stvarni trošak i promjena potencijala.', 'Pokazano je aᵢ≤2 i primijenjeno teleskopiranje.'],
    'Uvijek uzmi „poslije − prije“. Inkrement može preokrenuti puno bitova i imati malu amortiziranu cijenu.'),
  proof('stack-accounting', 'P06', 'PUSH, POP i MULTIPOP računovodstvenom metodom', 'Zbirka, P06.2 · str. 17–24',
    'Kredit po elementu i valjanost za svaki prefiks',
    'Na početno praznom stogu dokaži da n operacija PUSH, POP i MULTIPOP ukupno košta O(n). Uspješno umetanje ili uklanjanje jednog elementa košta 1.',
    [
      'Naplaćujemo 2 za PUSH. Jedan bod odmah plaća umetanje, a jedan ostaje kao kredit na tom elementu.',
      'Svaki POP troši kredit elementa koji uklanja. MULTIPOP koji ukloni r elemenata troši r njihovih kredita. Obje operacije naplaćujemo 0.',
      'Kredit nakon svakog prefiksa jednak je broju elemenata na stogu i zato je nenegativan. Ukupni je stvarni trošak najviše ukupno naplaćeno ' + math('2·#PUSH≤2n') + ', pa je O(n).'
    ], ['Navedene su amortizirane naplate i mjesto kredita.', 'Objašnjeno je kako se plaćaju POP i MULTIPOP.', 'Nenegativnost za svaki prefiks povezana je s ukupnom gornjom granicom.'],
    'Nije dovoljno provjeriti kredit poslije zadnje operacije. Pokaži da nikad ne postaje negativan.'),
  proof('array-potential', 'P06', 'Cijena umetanja u tablicu metodom potencijala', 'Zbirka, P06.5 · str. 37–48',
    'Potencijal Φ = 2·num − size u tri slučaja',
    'Dokaži da je amortizirana cijena umetanja najviše 3 kad se kapacitet pune tablice udvostruči. Počinjemo s nealociranom tablicom. Umetanje i kopiranje jednog elementa stoje 1.',
    [
      'Postavi ' + math('Φ=2·num−size') + '. Za nealociranu tablicu je Φ=0. Između proširenja popunjenost je uvijek barem 1/2, pa je Φ≥0.',
      '<strong>Prvo umetanje.</strong> Iz (0,0) nastane (1,1), pa je ' + math('a=1+(1−0)=2') + '. Bez proširenja raste samo num za 1, tako da je ' + math('a=1+2=3') + '.',
      '<strong>S proširenjem.</strong> Iz (s,s) nastane (s+1,2s). Treba kopirati s starih elemenata i upisati novi. Potencijal prije je s, a poslije 2.' + equation('a=(s+1)+(2−s)=3.'),
      'Teleskopiranjem nenegativan završni potencijal jamči da n umetanja stvarno stoji najviše 3n.'
    ], ['Ispravno su zadani početni i nenegativan potencijal.', 'Izračunani su prvi slučaj i umetanje bez proširenja.', 'Pokazano je kako smanjenje potencijala pokrije skupo kopiranje te izvedena ukupna granica.'],
    'Ovaj potencijal koristi se za niz umetanja. Za niz s brisanjem u zbirci je zadana druga, po granama definirana funkcija.'),
  proof('hash-expectation', 'P07', 'Očekivano pretraživanje u ulančanom hashu', 'Sl. 14–17',
    'Očekivanje duljine lanca',
    'Dokaži da neuspješan CH-Search ima očekivano vrijeme O(1+α) uz uniformno neovisno hashiranje, gdje je ' + math('α=n/m') + '. Ključ k koji tražimo nije pohranjen.',
    [
      'Ako su duljine lanaca ' + math('n₀,…,nₘ₋₁') + ', tada je ' + math('∑ᵢnᵢ=n') + '. Odabir pretinca ' + math('h(k)') + ' uniforman je i neovisan o lancima već pohranjenih ključeva.',
      'Za zadane duljine lanaca, svaki od m pretinaca ima vjerojatnost ' + notation(fraction(1, 'm')) + '.'
        + displayMath('E[', subscript('n', 'h(k)'), '] =', fraction(1, 'm'), '· ∑ᵢ nᵢ =', fraction('n', 'm'), '= α'),
      'Računamo jedan pristup pretincu i pregled lanca. Očekivani je trošak ' + math('O(1+α)') + '. Za ograničeni α to je O(1).'
    ], ['Naveden je uniforman izbor i popunjenost α.', 'Očekivanje opravdano daje n/m.', 'Uključen je pristup pretincu i uvjet za očekivano O(1).'],
    'Očekivano O(1) uz ograničenu popunjenost ne jamči konstantno vrijeme u najgorem slučaju.'),
  proof('skip-height', 'P07', 'Visina preskočne liste s visokom vjerojatnošću', 'Sl. 30–32',
    'Vjerojatnost promocije i granica unije',
    'Neka u preskočnoj listi ima n ključeva, a svaka promocija uspije s vjerojatnošću 1/2. Dokaži granicu za visinu s visokom vjerojatnošću. Osnovna lista ima razinu 0.',
    [
      'Da bi određeni ključ došao do razine h, mora uspjeti h uzastopnih promocija. Uz neovisna bacanja to ima vjerojatnost ' + math('2<sup>−h</sup>') + '.',
      'Neka je H najveća dosegnuta razina bilo kojeg ključa. Dovoljno je da barem jedan od n ključeva dosegne h. Po granici unije ' + equation('P(H≥h) ≤ ∑<sub>i=1</sub><sup>n</sup> 2<sup>−h</sup> = n·2<sup>−h</sup>.'),
      'Za ' + math('h=⌈2log₂ n⌉') + ' ta je vjerojatnost najviše ' + math('1/n') + '. Zato je H=O(log n) s vjerojatnošću barem ' + math('1−1/n') + '.'
    ], ['Izvedena je vjerojatnost za jedan ključ.', 'Primijenjena je granica unije na svih n ključeva.', 'Odabran je prag i izvedena je opadajuća vjerojatnost prekoračenja.'],
    'n·2⁻ʰ je gornja granica vjerojatnosti, a ne općenito točna vjerojatnost.'),
  proof('rb-black-height', 'P08', 'Donja granica broja čvorišta crveno-crnog stabla', 'Sl. 14–16',
    'Indukcija po visini podstabla',
    'Dokaži da podstablo s korijenom x ima barem ' + math('2<sup>bh(x)</sup>−1') + ' unutarnjih čvorišta. ' + math('bh(x)') + ' broji crna čvorišta nakon x do NULL lista. Za NULL je ' + math('bh(NULL)=0') + '.',
    [
      '<strong>BI.</strong> Za NULL podstablo ima 0 unutarnjih čvorišta i ' + math('2⁰−1=0') + '.',
      '<strong>PI i KI.</strong> Za svako dijete c od x vrijedi ' + math('bh(c)≥bh(x)−1') + '. Put preko crnog djeteta uračunava dijete u bh(x), a put preko crvenog ne.',
      'Po PI svako podstablo djeteta ima barem ' + math('2<sup>bh(x)−1</sup>−1') + ' unutarnjih čvorišta. Dodaj x i zbroji oba podstabla.' + equation('1+2(2<sup>bh(x)−1</sup>−1)=2<sup>bh(x)</sup>−1.'),
      'Time tvrdnja vrijedi za svaku visinu podstabla.'
    ], ['Baza za NULL ispravno broji nula unutarnjih čvorišta.', 'Opravdana je razlika crne visine prema boji djeteta.', 'Zbrojena su oba podstabla i korijen podstabla.'],
    'U bh(x) ne računamo x. U broj unutarnjih čvorišta ne računamo NULL listove.'),
  proof('rb-height', 'P08', 'Gornja granica visine crveno-crnog stabla', 'Sl. 16–19',
    'Povezivanje crne visine i broja čvorišta',
    'Iz ' + math('n≥2<sup>bh(x)</sup>−1') + ' i svojstava crveno-crnog stabla izvedi ' + math('h≤2 log₂(n+1)') + ' za stablo s korijenom x.',
    [
      'Na najduljem putu od x do NULL lista ne mogu biti dva uzastopna crvena čvorišta. NULL je crn. Među h čvorišta poslije x zato je barem ' + math('h/2') + ' crnih.',
      'Zbog invarijantnosti crne visine ta količina je ' + math('bh(x)≥h/2') + '. Uvrsti u granicu broja čvorišta.' + equation('n+1≥2<sup>bh(x)</sup>≥2<sup>h/2</sup>.'),
      'Uzmi logaritam po bazi 2. Dobiveno ' + math('log₂(n+1)≥h/2') + ' pomnoži s 2.'
    ], ['Invarijantnost boje i crni NULL opravdavaju bh(x)≥h/2.', 'Spojene su dvije nejednakosti preko 2^(h/2).', 'Pokazan je zadnji logaritamski korak do tražene granice.'],
    'Zadrži izraz n+1 nakon prebacivanja −1 i faktor 2 nakon logaritmiranja.'),
  proof('rotation-order', 'P09', 'Zašto rotacija čuva uređenost stabla', 'Sl. 9 · Samopodešavajuće stablo',
    'Invarijantnost redoslijeda pri desnoj rotaciji',
    'Neka je x lijevo dijete od y. Dokaži da desna rotacija oko y čuva svojstvo binarnog stabla pretraživanja. Ključevi su različiti.',
    [
      'Označi s A lijevo i s B desno podstablo od x. Neka je C desno podstablo od y. Prije rotacije poredak ključeva je ' + equation('A &lt; x &lt; B &lt; y &lt; C.') + 'Zapis znači da se svaki ključ u označenom podstablu nalazi u prikazanom intervalu.',
      'Nakon rotacije x je lokalni korijen, y mu je desno dijete, a B postaje lijevo podstablo od y. A ostaje lijevo od x i C desno od y.',
      'I dalje je svaki ključ iz B između x i y, pa je pripajanje B ispravno. Inorder obilazak daje isti niz ' + math('A, x, B, y, C') + ' i skup ključeva prema ostatku stabla jednak je kao prije.'
    ], ['Označena su sva tri podstabla i njihovi intervali.', 'Opisano je novo mjesto srednjeg podstabla B.', 'Obrazloženo je da se čuvaju i lokalni poredak i veza s ostatkom stabla.'],
    'Ako B zaboraviš prebaciti, više nisi sačuvao sva čvorišta.', true),
  proof('btree-capacity', 'P09', 'Najveći kapacitet B-stabla zadane visine', 'Sl. 50–51',
    'Brojanje po razinama i geometrijski zbroj',
    'Izvedi da B-stablo reda m i visine h može imati najviše ' + math('m<sup>h+1</sup>−1') + ' ključeva. Korijen je na razini 0.',
    [
      'Na razini 0 ima jedno čvorište. Svako čvorište ima najviše m djece, pa ih na razini i ima najviše ' + math('mⁱ') + '.',
      'Svako čvorište nosi najviše ' + math('m−1') + ' ključeva. Provedi zbroj preko svih razina od 0 do h.',
      'Ukupni maksimum je ' + equation('(m−1)·∑<sub>i=0</sub><sup>h</sup> mⁱ = (m−1)·(m<sup>h+1</sup>−1)/(m−1)=m<sup>h+1</sup>−1.') + 'Potpuno popunjeno stablo zadane visine doseže granicu.'
    ], ['Određen je maksimum čvorišta po razini.', 'Iz razlikovanja čvorišta i ključeva dolazi faktor m−1.', 'Ispravno je izračunan geometrijski zbroj i opisana jednakost.'],
    'Množi brojem ključeva po čvorištu m−1. Broj djece može biti m.'),
  proof('union-height', 'P10', 'Logaritamska visina stabla disjunktivnog skupa', 'Sl. 19–21',
    'Potpuna indukcija pri uniji po veličini',
    'Dokaži da je visina stabla n čvorišta najviše ' + math('log₂ n') + ' kad se pri svakoj uniji korijen manjeg stabla veže ispod korijena većeg.',
    [
      '<strong>BI.</strong> Za jedno čvorište visina je ' + math('0=log₂ 1') + '. Za dva čvorišta visina je ' + math('1=log₂ 2') + '.',
      '<strong>PI.</strong> Pretpostavi granicu za sva manja stabla. Neka je ' + math('T=T₁∪T₂') + ', gdje je ' + math('|T₂|≤|T₁|') + '. Korijen T₂ postaje dijete korijena T₁.',
      '<strong>KI.</strong> Visina je ' + math('δₜ=max(δₜ₁,δₜ₂+1)') + '. Prvi član je najviše ' + math('log₂|T₁|≤log₂ n') + '.',
      'Drugi član je najviše ' + math('log₂|T₂|+1≤log₂(n/2)+1=log₂ n') + '. Zato je i njihov maksimum najviše ' + math('log₂ n') + '.'
    ], ['Provjerena je baza i postavljena PI.', 'Napisan je maksimum uz rast visine samo manjeg stabla.', 'Iskorišteno je |T₂|≤n/2 i omeđena su oba člana.'],
    'Kad se visina u manjem stablu poveća za 1, istodobno se veličina skupa barem udvostruči.'),
  proof('mst-cut', 'P10', 'Zašto je luk lakog prijelaza siguran', 'Sl. 56–57',
    'Argument zamjene na ciklusu minimalnog razapetog stabla',
    'Neka je A sadržan u nekom minimalnom razapetom stablu. Dokaži da je najlakši luk e preko particije ' + math('(S,V−S)') + ' siguran za A ako nijedan luk iz A ne prelazi particiju.',
    [
      'Uzmi minimalno razapeto stablo T koje sadrži A. Ako je e u T, tvrdnja vrijedi. Inače dodavanjem e u T nastaje jedinstven ciklus.',
      'Preostali put u tom ciklusu povezuje krajeve e, pa i on mora prijeći particiju. Odaberi njegov luk f koji je prelazi. Kako particija uvažava A, ' + math('f∉A') + '.',
      'Uklanjanjem f dobivamo razapeto stablo ' + math('T′=T+e−f') + ' koje sadrži ' + math('A∪{e}') + '. Budući da je ' + math('w(e)≤w(f)') + ', vrijedi ' + math('w(T′)≤w(T)') + '.',
      'Iz minimalnosti T slijedi da je i T′ minimalno razapeto stablo. Prema definiciji, e je siguran za A.'
    ], ['Uzeto je minimalno stablo koje sadrži A i obrazložen ciklus.', 'Pronađen je drugi prijelaz particije f izvan A.', 'Zamjena je očuvala vezu, skup A i minimalnu ukupnu težinu.'],
    'Najlakši luk može imati jednaku težinu kao zamijenjeni luk. Dovoljan je uvjet w(e)≤w(f).', true),
  proof('graph-traverse', 'P11', 'Ispravnost obilaska grafa i lukovi roditelja', 'Sl. 12–13',
    'Indukcija po broju lukova i veza prema izvoru',
    'Dokaži da Traverse(s) označi svako čvorište spojenog neusmjerenog grafa točno jednom i da lukovi roditelja čine razapeto stablo.',
    [
      'Oznaka se stavlja isključivo na prethodno neoznačeno čvorište, pa je svako označeno najviše jednom. Izvor s označava se na početku.',
      'Za v≠s uzmi najkraći put mjeren brojem lukova i njegova prethodnika u. Po indukciji u bude označen. Algoritam tada stavlja (u,v) u torbu. Kad se taj luk izvadi, v je ili već označen ili ga sada označimo.',
      'Svako v≠s dobije točno jednog roditelja, označenog prije njega. Slijed roditelja ide prema ranije označenim čvorištima i završava u s. Tako dobivamo povezan graf s točno ' + math('|V|−1') + ' lukova, dakle razapeto stablo.'
    ], ['Obrazloženo je označavanje najviše jednom.', 'Indukcija s prethodnikom u jamči da je svako dostižno čvorište označeno.', 'Lukovi roditelja čuvaju povezanost s izvorom i ima ih točno |V|−1.'],
    'U nespojenom grafu jedan poziv pokriva samo komponentu izvora s.'),
  proof('bellman-phases', 'P11', 'Invarijanta faza algoritma Bellman–Ford', 'Sl. 44–48',
    'Indukcija po broju prolaza kroz lukove',
    'Dokaži da je nakon i potpunih prolaza kroz sve lukove ' + math('dist(v)') + ' najviše težina najkraćeg puta od s do v s najviše i lukova. Za zaključak o konačnom rezultatu pretpostavi da iz s nema dostižnog negativnog ciklusa.',
    [
      '<strong>BI.</strong> Prije prolaza vrijedi ' + math('dist(s)=0') + ', a za sva druga čvorišta ' + math('dist(v)=∞') + '. To su najbolje udaljenosti s najviše 0 lukova.',
      '<strong>PI i KI.</strong> Put s najviše i−1 lukova već je pokriven prethodnim prolazom, a udaljenosti se nikad ne povećavaju. Za put s i lukova zadnji je luk (u,v). Na početku prolaza ' + math('dist(u)') + ' je najviše težina njegova prefiksa od i−1 lukova.',
      'U i-tom prolazu razmotrimo i (u,v), pa nakon toga ' + math('dist(v)≤dist(u)+w(u,v)') + ', što daje traženu granicu. Svaka konačna vrijednost pritom je težina nekog stvarnog puta, pa je i donja granica za nju stvarna najkraća udaljenost.',
      'Bez dostižnog negativnog ciklusa postoji optimalan jednostavan put s najviše ' + math('|V|−1') + ' lukova. Obje granice se tada poklapaju.'
    ], ['Ispravna inicijalizacija za nulti prolaz.', 'Upotrijebljeni su prefiks s i−1 lukova i opuštanje zadnjeg luka.', 'Obrazloženi su stvarni put i završetak nakon |V|−1 prolaza.'],
    'U izvedbi koja ažurira udaljenosti na mjestu jedan prolaz ponekad pokrije i dulji put. Invarijanta zato koristi ≤, a ne jednakost.'),
  proof('floyd-recursion', 'P11', 'Ispravnost rekurzije Floyd–Warshall', 'Sl. 66–68',
    'Indukcija po skupu dopuštenih posrednih čvorišta',
    'Izvedi rekurziju ' + math('dist(u,v,r)') + ' za najkraći put kojem su posredna čvorišta iz ' + math('{1,…,r}') + '. Pretpostavi da nema negativnih ciklusa.',
    [
      'Za r=0 nema posrednih čvorišta. Udaljenost je težina najlakšeg izravnog luka, odnosno ∞ kad luka nema. Za u=v prazan put ima težinu 0.',
      'Optimalan put možemo uzeti bez ponavljanja čvorišta. Ako ne prolazi kroz r kao posredno čvorište, svi njegovi posredni vrhovi pripadaju ' + math('{1,…,r−1}') + '.',
      'Ako prolazi kroz r, podijeli ga u u→r i r→v. Oba podputa imaju samo ranije dopuštena posredna čvorišta. Spajanjem njihovih optimalnih rješenja dobivamo kandidata. Odaberi bolji od tih dvaju slučajeva.' + equation('dist(u,v,r) = min{dist(u,v,r−1), dist(u,r,r−1)+dist(r,v,r−1)}.'),
      'Ponavljanjem za svaki r dobivamo najkraće udaljenosti uz dopuštena sva čvorišta.'
    ], ['Navedena je baza s izravnim lukom i praznim putem.', 'Objašnjena su oba slučaja za r.', 'Ispravno su napisani oba podproblema i minimum.'],
    'U kandidatu preko r oba podputa koriste r−1 kao treći argument.'),
  proof('clique-in-np', 'P12', 'Dokaz da je problem klike u NP', 'Sl. 12–15',
    'Certifikat za DA i polinomna provjera',
    'Za jednostavan neusmjereni graf G dokaži da je pitanje postoji li klika od k čvorišta u NP.',
    [
      'DA-potvrda je popis k čvorišta. Provjeri ' + math('k≤|V|') + ', pripadnost V i međusobnu različitost svih navedenih čvorišta.',
      'Provjeri postoji li luk između svakog neuređenog para. Provjera prihvaća točno popise koji čine kliku zadane veličine.',
      'Parova je ' + notation(fraction('k(k−1)', 2)) + '. Uz matricu susjedstva provjera traje polinomno, a i izgradnja matrice iz standardnog zapisa grafa je polinomna. Duljina potvrde polinomna je u veličini ulaza, pa je problem u NP.'
    ], ['Opisana je potvrda i njezina valjana veličina.', 'Provjerene su pripadnost, različitost i sve parovne veze.', 'Obrazložena je polinomna duljina potvrde i polinomno vrijeme provjere.'],
    'Za pripadnost NP provjeravaš ponuđenu kliku. Ne trebaš pokazati da možeš naći kliku polinomno.'),
  proof('sat-reduction', 'P12', 'Ispunjivost kruga ≤ₚ SAT', 'Sl. 27–32',
    'Polinomna konstrukcija i ekvivalencija DA-instanci',
    'Pokaži redukciju problema ispunjivosti Booleova kruga na ispunjivost formule SAT. Zatim objasni kako iz toga slijedi NP-težina SAT-a i što još treba za NP-potpunost.',
    [
      'Zadrži ulazne varijable kruga, a svakim vratima pridruži izlaznu varijablu y. Dodaj uvjet koji veže y s njegovim ulazima, npr. ' + math('y ⇔ (a∧b)') + '. Spoji sve uvjete konjunkcijom i u nju dodaj izlaznu varijablu. Tako nalažeš da izlaz bude 1.',
      'Ako krug ima ulaz koji daje 1, popuni sve međuvrijednosti stvarnim izračunom kruga. Time su svi uvjeti formule istiniti.',
      'Ako formula ima ispunjivo pridruživanje, uvjeti vrata prisiljavaju međuvrijednosti da odgovaraju računu kruga, redom od ulaza prema izlazu. Završni uvjet jamči izlaz 1.',
      'Konstrukcija je polinomna jer ima po jedan lokalni uvjet po vratima. Poznati NP-težak problem reduciran je na SAT, pa je SAT NP-težak. Zadano pridruživanje možemo provjeriti evaluacijom formule u polinomnom vremenu, pa je i u NP. Dakle SAT je NP-potpun.'
    ], ['Izgrađena je formula s međuvrijednostima i uvjetom izlaza.', 'Dokazana su oba smjera ekvivalencije.', 'Pokazani su polinomnost, točan smjer NP-težine i pripadnost SAT-a klasi NP.'],
    'Za NP-težinu SAT-a reduciramo poznati teški problem na SAT. Obrnuti smjer ne daje traženi zaključak.')
];

export const proofsById = new Map(proofs.map(item => [item.id, item]));
