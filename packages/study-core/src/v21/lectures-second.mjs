import { table } from './problem-format.mjs';
import { topic, worked, fast } from './lecture-format.mjs';
import { equation, fraction, notation, power, subscript, sum } from './math-html.mjs';

export const secondLectures = {
  P07: {
    englishTitle: 'Randomized Data Structures',
    intro: 'Kako doći do zapisa kad znaš njegov ključ? Ulančani hash prvo odredi pretinac, a preskočna lista koristi uređene ključeve da prijeđe više mjesta odjednom.',
    topics: [
      topic('Rječnik i ulančani hash', 'Dictionary and hash table with separate chaining', '4–24',
        'Za h(k) = k mod m dva ključa idu u isti pretinac ako im je razlika višekratnik od m. Za traženje iscrtaj samo taj lanac.', `
        <p><strong>Rječnik</strong> povezuje svaki ključ s jednim zapisom. Primjerice, ako je broj indeksa ključ, zapis može sadržavati ime studenta. Insert(k,r) dodaje par, Lookup(k) vraća zapis ili NULL, a Delete(k) uklanja par po ključu.</p>
        <p>Neposredno adresiranje čuva po jedno mjesto za svaki mogući ključ. <strong>Hash tablica</strong> funkcijom h smješta ključeve u samo m pretinaca (engl. <i lang="en">buckets</i>). Kad različiti ključevi imaju isti h(k), dogodi se <strong>sudar</strong> (engl. <i lang="en">collision</i>). Ulančani hash smješta ih u vezanu listu istog pretinca.</p>
        ${equation('h(k) = k mod m, α =', fraction('n', 'm'))}
        <p>U ovom primjeru h(k) je ostatak pri dijeljenju s m. Faktor popunjenosti α daje prosječan broj zapisa po pretincu, gdje je n broj unesenih zapisa.</p>
        <ul>
          <li><strong>CH-Insert</strong> dodaje zapis na početak njegova lanca.</li>
          <li><strong>CH-Search</strong> prolazi samo lanac izračunatog pretinca. Uz uniformno i neovisno hashiranje i konstantan α, traženje je očekivano O(1). Ako svi zapisi odu u isti pretinac, traženje u najgorem slučaju traje Θ(n).</li>
          <li><strong>CH-Delete</strong> uklanja već pronađeni zapis u O(1) uz dvostruko vezani lanac. Kad imaš samo ključ, prvo računaj i cijenu traženja.</li>
        </ul>
        ${worked('Ulančani hash', [
          'Ostaci su redom 3, 3, 3 i 5. Kod CH-Insert novi element ide na početak liste.',
          'Zato je u pretincu 3 redoslijed 24 → 17 → 10, a u pretincu 5 nalazi se samo 5.',
          'CH-Search(17) usporedi s 24 pa sa 17. Nakon brisanja ključa 17, u pretincu 3 ostaje 24 → 10.'
        ], { lab: "hash" })}
        ${fast('Rasporedi ključeve po ostacima. Dva ključa završe zajedno baš kad im je razlika višekratnik od m. Za zadatak s pretragom ili brisanjem nacrtaj samo pretinac koji se mijenja, osim kad traže cijelu tablicu.')}`),
      topic('Preskočna lista · traženje, dodavanje i brisanje', 'Skip lists · search, insertion and deletion', '26–34',
        'Kad bi desni korak preskočio traženi ključ, spusti se kod trenutačnog čvora. Na donjoj razini nastavi s iste vrijednosti.', `
        <p><strong>Preskočna lista</strong> je niz sortiranih vezanih lista. Donja L₁ sadrži sve ključeve. Više razine sadrže kopije odabranih ključeva, pa jednim pomakom na višoj razini preskačeš dio donje liste. Pokazivač Down vodi na kopiju istog ključa jednu razinu niže.</p>
        <ol>
          <li><strong>Traženje.</strong> Počni u glavi najviše liste. Ako je sljedeći ključ ≤ x, idi desno. Kad bi preskočio x, spusti se iz trenutačnog čvorišta. Ako se na L₁ više ne možeš pomaknuti desno, ključa nema.</li>
          <li><strong>Dodavanje.</strong> Pronađi mjesto novog ključa u L₁ i tamo ga umetni. Svaki uzastopni ishod rand() ≤ p dodaje jednu kopiju na iduću razinu. Prvi ishod veći od p zaustavlja dodavanje.</li>
          <li><strong>Brisanje.</strong> Pronađi ključ, ukloni ga sa svake razine na kojoj se nalazi i na svakoj od tih razina poveži njegove susjede.</li>
        </ol>
        ${worked('Traženje, dodavanje i brisanje u preskočnoj listi', [
          'Za traženje 7 idi desno do 2 na L₃, dolje na L₂, desno do 5, dolje na L₁ i desno do 7.',
          'Umetni 6 nakon 5 na L₁. Dva uspješna podizanja dodaju kopije nakon 5 na L₂ i nakon 2 na L₃.',
          'Obriši 5 s L₂ i L₁. Na obje razine njegov se prethodnik sada povezuje s ključem 6.'
        ], { lab: "skipList" })}
        ${fast('Za traženje označi čvor s kojeg se spuštaš. Za dodavanje zapiši prethodnika na svakoj razini na kojoj će nastati kopija. Dva uspješna podizanja pa neuspjeh daju ključ u L₁, L₂ i L₃.')}`),
      topic('Visina i očekivano vrijeme preskočne liste', 'Skip-list height and expected search time', '35–42',
        'Za visok toranj izračunaj vjerojatnost za jedan ključ pa pomnoži s n. Tako dobiješ gornju ogradu za barem jedan takav toranj.', `
        <p>Za t promaknuća jednog ključa treba t uzastopnih uspjeha. Za najviši toranj među n ključeva zbroji gornje granice vjerojatnosti preko svih ključeva.</p>
        ${equation(power(['(', fraction(1, 2), ')'], 't'), '=', power(2, '−t'))}
        <p>Za t najmanje 2 log₂ n gornja je granica za jedan ključ ${notation(fraction(1, power('n', 2)))}. Za bilo koji ključ ograda je ${notation(fraction(1, 'n'))}. Očekivano vrijeme traženja je O(log n) jer očekuješ konstantno mnogo koraka po razini i logaritamski mnogo razina.</p>
        ${worked('Granica za previsok toranj', [
          'Jedan ključ treba osam uzastopnih promaknuća.' + equation(power(['(', fraction(1, 2), ')'], 8), '=', fraction(1, 256)),
          'Zbroji ogradu za svih 16 ključeva.' + equation('P ≤ 16·', fraction(1, 256), '=', fraction(1, 16))
        ], { task: 'Za 16 ključeva omeđi vjerojatnost da barem jedan dosegne osam promaknuća, uz p = ½.' })}`)
    ]
  },
  P08: {
    englishTitle: 'Trees I',
    intro: 'Kreni od korijena i poretka djece. Za crveno-crno stablo provjeri i redoslijed (OI), crnu visinu (BHI) i pravilo boje (CI).',
    topics: [
      topic('Uređeno stablo i tri obilaska', 'Ordered trees and tree traversals', '4–11',
        'Za svaki čvor označi tri trenutka. PREORDER ga čita na ulazu, INORDER nakon prvog djeteta, a POSTORDER na izlazu.', `
        <p>Djeca čvorišta čine uređeni niz T₁, …, Tₖ. Stupanj je broj djece, razina je udaljenost od korijena, a visina najdulji put do lista. U predavanju je razina korijena 0 i visina lista 0. U binarnom stablu pretraživanja lijevi su ključevi manji, desni veći, pa INORDER daje sortirane ključeve.</p>
        ${worked('Obilasci uređenog stabla', [
          'PREORDER posjeti korijen pa djecu slijeva nadesno: A, B, E, C, D.',
          'INORDER prvo ide u T₁, zatim u korijen, pa kroz T₂ i dalje. U B prvo dođe E, zatim B. Redoslijed je E, B, A, C, D.',
          'POSTORDER prvo obilazi svu djecu, zatim korijen: E, B, C, D, A. Visina je 2 jer A → B → E ima dva luka.'
        ], { lab: "traversal" })}
        ${fast('Napiši za svaki čvor trojku: ulaz, poslije prvog podstabla, izlaz. PREORDER uzima prvi trenutak, INORDER drugi, POSTORDER treći. Pri ručnom prolasku izgovori taj trenutak dok prstom pratiš stablo.')}`),
      topic('Crveno-crno stablo · invarijante i visina', 'Red–black tree invariants and height', '13–20, 47–48',
        'Na putu do NULL lista svaki crveni čvor mora pratiti crni. Otuda dolazi faktor 2 u gornjoj ogradi visine.', `
        <p>Korijen i NULL listovi su crni. OI drži BST poredak. BHI znači jednak broj crnih čvorišta prema svim NULL listovima ispod nekog čvorišta. CI zabranjuje dva spojena crvena. Operacije FINDKEY, INSERT i DELETE imaju logaritamsko najgore vrijeme. AVL drži strožu ravnotežu.</p>
        <p>Indukcija po visini daje donju granicu broja unutarnjih čvorišta. Uzastopna crvena čvorišta su zabranjena, pa na putu do NULL lista barem polovica čvorišta mora biti crna.</p>
        ${equation('n + 1 ≥', power(2, 'bh(x)'), '≥', power(2, fraction('h', 2)), ' ⇒ h ≤ 2', subscript('log', 2), '(n+1)')}
        ${worked('Granica visine za 31 čvorište', [
          'U nejednakost za visinu uvrsti n = 31. U logaritmu je n + 1 = 32.',
          'Budući da je 32 = 2⁵, granica daje h ≤ 2 · 5 = <strong>10</strong>.'
        ], { task: 'Odredi gornju granicu visine za crveno-crno stablo s 31 unutarnjim čvorištem.' })}
        ${fast('Za provjeru BHI prebroji crna čvorišta na jednom putu do NULL lista. Na svakoj drugoj grani provjeri dobivaš li isti broj. Za čvorište ispod korijena uspoređuj samo puteve od tog čvorišta do njegovih NULL listova.')}`),
      topic('NULL listovi u crveno-crnom stablu', 'NIL leaves in red–black trees', '14–16',
        'Za bh(x) kreni brojati poslije x i ubroji zadnji crni NULL. Svako prazno mjesto za dijete je zaseban NULL list.', `
        <p>Na svakom mjestu gdje nedostaje lijevo ili desno dijete nalazi se <strong>crni NULL list</strong> (NULL lišće). Ako čvorištu s ključem nedostaju oba djeteta, ima dva NULL lista. Ako mu nedostaje jedno dijete, ima jedan. Na slajdovima su ti listovi implicitni.</p>
        <p>Crna visina broji crna čvorišta nakon polaznog x. Crni NULL list ulazi u brojanje. Za sam NULL vrijedi bh(NULL) = 0.</p>
        ${worked('Crna visina s NULL listovima', [
          'Početno čvorište 10 izostavi iz brojanja. Završni NULL list ubroji jer je crn.',
          'Lijevo od 10 imaš dva puta preko crvenog čvorišta 5. Na svakom je crn samo završni NULL, pa oba puta daju 1.',
          'Desno od 10 ideš odmah u crni NULL, pa i taj put daje 1. Sva tri puta daju isti broj, stoga je <strong>bh(10) = 1</strong>. U stablu su 2 ključa i 3 NULL lista.'
        ], { task: "Crni korijen 10 ima samo crveno lijevo dijete 5. Nacrtaj NULL listove i odredi bh(10)." })}
        ${fast('Kad na crtežu nema strica S pri dodavanju, njegovu boju čitaj kao crnu. Pri brisanju zamjena s može biti upravo NULL list.')}`, 'inspect'),
      topic('Dodavanje · otac O, stric S i djed D', 'Red–black tree insertion and fix-up', '21–33',
        'Kod crvenog oca prvo pogledaj strica. Crveni znači prebojenje. Kod crnog strica srednji ključ od D, O i x nakon rotacija završi gore.', `
        <p>Umetni po BST poretku i oboji novi x crveno. Ako je otac crn, gotovo. Pri jednakom ključu u pseudokodu se zapis prepiše. Ako se pojavi crveno–crveno, odaberi scenarij prema stricu i geometriji.</p>
        ${table(['Scenarij iz slajdova', 'Popravak'], [
          ['1 · x je korijen', 'Oboji x crno.'],
          ['2 · O i S crveni', 'O i S oboji crno, D crveno. Nastavi od D.'],
          ['3 · O crven, S crn, cik-cak', 'Oboji x crno i D crveno. Dvije rotacije, najprije x s O, zatim x s D.'],
          ['4 · O crven, S crn, ravna linija', 'Oboji O crno i D crveno. Jedna rotacija O s D.']
        ], 'Dodavanje, uz zrcaljenje lijevo–desno')}
        ${worked('Dodaj 20 kad je 30 crni korijen i 10 crveno lijevo dijete', [
          '20 ide desno od 10. Stric je crni NULL, pa je oblik lijevo–desno, scenarij 3.',
          'Rotiraj lijevo oko 10, zatim desno oko 30. Čvorište 20 ide u sredinu i gore.',
          '20 je crni korijen s crvenim 10 i 30. BST poredak i obje invarijante boja ponovno vrijede.'
        ])}
        ${fast('Prvo provjeri strica. Ako je crven, odmah preboji i idi prema gore. Ako je crn, nacrtaj samo tri ključa i njihove rubne podgrane. U dijelu koji se rotira srednji od ta tri ključa završi gore.')}`, 'insert'),
      topic('Brisanje · dodatna crnina i četiri scenarija', 'Red–black tree deletion and fix-up', '34–46',
        'Za dodatnu crninu gledaj boju čvora koji stvarno uklanjaš. Kod popravka označi daljeg nećaka na vanjskoj strani od zamjene s.', `
        <p>Najprije briši kao u BST-u. Ako čvorište ima dvoje djece, kopiraj sljednika i fizički ukloni njega. Gledaj izvornu boju fizički uklonjenog čvorišta. Ako je crno, zamjena s preuzima dodatnu crninu. Crvena je zamjena može apsorbirati tako da pocrni. Crnina se može i prenijeti do korijena.</p>
        ${table(['Scenarij kad je s lijevo', 'Što napraviš'], [
          ['1 · crveni brat B', 'Rotiraj lijevo oko oca O, zamijeni boje B i O, zatim ponovno odredi slučaj.'],
          ['2 · crni B, oba nećaka crna', 'Oboji B crveno. Prenesi crninu ocu. Ako je O crven, oboji ga crno i stani.'],
          ['3 · crni B i dalji nećak crven', 'Rotiraj lijevo oko O, zamijeni boje B i O i oboji daljeg nećaka crno.'],
          ['4 · crni B, dalji crn i bliži crven', 'Rotiraj desno oko B, oboji bližeg nećaka crno i B crveno, zatim primijeni 3.']
        ], 'Brojevi scenarija brisanja iz slajdova')}
        ${worked('Brisanje iz crveno-crnog stabla', [
          'U stablu su 10, 5 i 20 crni. 5 je lijevo od 10, 20 desno, a 25 je crveno desno dijete od 20.',
          'Nakon uklanjanja 5, s je lijevi NULL ispod 10. Brat 20 je crn, dalji nećak 25 je crven: scenarij 3.',
          'Lijeva rotacija oko 10 postavlja 20 u korijen. Oboji 25 crno. Dobiješ 20 s crnim listovima 10 i 25.'
        ], { task: "Obriši 5. Crni 10 ima crnu djecu 5 i 20, a 20 ima crveno desno dijete 25." })}
        ${fast('Bliži nećak je prema strani zamjene s, dalji je prema van. Obilježi ga prije rotacije. Kad je s desno dijete, zrcali lijevo i desno u tablici. Za bodove napiši i razlog odabira scenarija, ne samo konačan crtež.')}`, 'delete')
    ]
  },
  P09: {
    englishTitle: 'Trees II',
    intro: 'Samopodešavajuće stablo rotacijama dovodi korišteni ključ u korijen. B-stablo drži više ključeva po čvorištu kako bi imalo malo razina i pristupa disku.',
    topics: [
      topic('Samopodešavanje · SPLAY(K,T)', 'Splay trees and splaying', '6–26, 33–38',
        'Istostrane veze dižu oca prvom rotacijom. Različite veze prvo dižu x. To brzo razdvaja zig-zig od zig-zag.', `
        <p>Uspješan SPLAY postavlja K u korijen, a nakon neuspjeha korijen je njegov inorder prednik ili sljednik. Poredak ključeva ostaje BST poredak. Za x i njegova pretka razlikuj tri slučaja po brojevima iz slajdova:</p>
        ${table(['Scenarij', 'Rotacije'], [
          ['1 · x je dijete korijena', 'Jedna rotacija x s ocem (zig).'],
          ['2 · isti smjer dva puta', 'Najprije rotiraj oca s djedom pa x s ocem (zig-zig).'],
          ['3 · dva različita smjera', 'Najprije rotiraj x s ocem pa x s djedom (zig-zag).']
        ], 'Rotacije od dna prema vrhu')}
        ${worked('SPLAY(10) u lijevom lancu 30 → 20 → 10', [
          '10 i 20 su lijeva djeca, pa je to scenarij 2. Rotiraj desno oko 30. Sada je 20 korijen: lijevo 10, desno 30.',
          'Rotiraj desno oko 20. 10 postane korijen, a ispod desne grane su 20 pa 30.',
          'Pri INORDER-u čitaš 10, 20, 30, kao i prije. Korijen je traženi ključ.'
        ])}
        <p>FINDKEY radi SPLAY i provjerava korijen. Jedan poziv može trajati Θ(n), ali amortizirana granica je O(log n). Slajdovi opisuju i izvedbu od vrha prema dnu koja preuređuje stablo tijekom silaska.</p>
        ${fast('Uoči trojku x–otac–djed i smjerove prije crtanja. Kod iste strane u prvoj rotaciji ide gore otac, kod različitih strana x. Ponovno odredi slučaj nakon svake trojke.')}`),
      topic('Dodavanje i brisanje u samopodešavajućem stablu', 'Splay tree insertion and deletion', '27–32',
        'Pri spajanju dovedi najveći ključ lijevog stabla na vrh. Njegova prazna desna grana daje točno mjesto za desno stablo.', `
        <p>INSERT umeće po BST-u pa radi SPLAY novog ključa. DELETE najprije radi SPLAY(K,T). Ako K jest korijen, ukloni ga i spoji dva podstabla postupkom CONCAT. Ako lijevo podstablo postoji, SPLAY(+∞,T<sub>L</sub>) mu dovede najveći ključ u korijen. Tada mu kao desnu granu dodaj T<sub>D</sub>. Ako lijevog nema, dovoljno je desno.</p>
        ${worked('Spoji lijevo podstablo {2,5,8} i desno {12,15}', [
          'Nakon brisanja 10 svi su ključevi u lijevom podstablu manji od onih na desnoj strani.',
          'SPLAY(+∞,T<sub>L</sub>) dovodi najveći lijevi ključ 8 u korijen. Njegovo desno podstablo mora biti prazno.',
          'Postavi staro desno podstablo kao desnu granu od 8. Korijen je 8, a inorder je 2,5,8,12,15.'
        ])}`),
      topic('B-stablo reda m i dodavanje', 'B-trees of order m and insertion', '40–54, 62–65',
        'Za red 5 računaj kapacitet od 4 ključa po čvoru. Kad dođe peti, poredaj ih i pošalji srednji ključ roditelju.', `
        <p>U konvenciji sa slajdova m je neparan. Svi su listovi na istoj dubini. Čvorište ima najviše m−1 ključeva, a svako nekorijensko najmanje ⌊m/2⌋. Unutarnje čvorište s k ključeva ima k+1 djece. Korijen može biti list, inače ima od 2 do m djece.</p>
        ${worked('Umetanje u B-stablo', [
          'Prva četiri ključa daju korijen [1,2,8,12]. Kapacitet je 4.',
          'Kad dođe 25, privremeno imaj sortiranih [1,2,8,12,25]. Sredina je 8.',
          'Promakni 8 u novi korijen. Njegova djeca su [1,2] i [12,25]. Isti postupak ponavljaj prema gore ako se prepuni roditelj.'
        ], { lab: "bTree" })}
        <p>Za puni kapacitet pomnoži broj čvorišta po razini s najviše m−1 ključeva. Korijen je na razini 0.</p>
        ${equation('(m−1)·', sum('i=0', 'h'), power('m', 'i'), '= (m−1)·', fraction([power('m', 'h+1'), '−1'], 'm−1'), '=', power('m', 'h+1'), '−1')}
        <p>Visina reda ${notation('O(', subscript('log', 'm'), 'n)')} daje mali broj čitanja stranica s diska.</p>
        ${fast('Za m = 5 odmah upiši minimum 2 i maksimum 4 za nekorijenska čvorišta. Pri umetanjima bez prelijevanja dovoljno je dopisati ključ u pogođeni list. Cijelo stablo precrtaj tek pri dijeljenju ili za traženo konačno stanje.')}`),
      topic('Brisanje u B-stablu · posudba ili spajanje', 'B-tree deletion · borrowing and merging', '55–61',
        'Prvo provjeri ima li susjed višak. Pri posudbi roditeljski razdjelnik silazi u prazniji čvor, a susjedov ključ zauzima njegovo mjesto.', `
        <p>Unutarnji ključ zamijeni inorder prednikom ili sljednikom te s lista ukloni kopirani ključ. Ako je list ispod minimuma, gledaj neposrednu braću. Ako mogu posuditi, provuci odgovarajući ključ preko roditelja. Ako su na minimumu, spoji list s bratom i roditeljskim razdjelnikom. Provjeri roditelja, a ako korijen ostane bez ključa i ima jedno dijete, ono postaje korijen.</p>
        ${worked('Red 5 · korijen [8], djeca [1,2] i [12,16,25]', [
          'Obriši 1. Lijevi list s [2] je ispod minimuma 2.',
          'Desni brat ima 3 ključa. Pošalji njegov najmanji 12 u roditelja, a stari razdjelnik 8 u lijevi list.',
          'Novi korijen je [12]. Djeca su [2,8] i [16,25]. Oba lista sada imaju dopušten broj ključeva.'
        ])}
        ${fast('Kad jedan ključ nedostaje, prvo pogledaj može li brat dati ključ bez pada ispod minimuma. Kod posudbe u list spuštaš roditeljski razdjelnik. Kod spajanja taj razdjelnik nestaje iz roditelja, pa se provjera nastavlja prema vrhu.')}`)
    ]
  },
  P10: {
    englishTitle: 'Graphs I',
    intro: 'Ovdje gradiš dvije stvari: strukturu koja zna u kojoj je komponenti svako čvorište i minimalno razapeto stablo cijelog neusmjerenog grafa. Obje se susreću u Kruskalovu algoritmu.',
    topics: [
      topic('Disjunktivni skupovi · stablo i plitko nitno stablo', 'Disjoint sets (union–find) and tree representations', '4–48',
        'Kod unije po veličini prati broj izmjena. U običnom stablu preusmjeri korijen manjeg skupa, a u plitkom nitnom svaki njegov čvor.', `
        <p>Make-Set(x) stvara jednočlani skup, Find-Set(x) vraća predstavnika, a Union(x,y) spaja skupove. U prikazu stablom korijen pokazuje sam na sebe. Kod unije po veličini spoji manji korijen pod veći. Dubina nekog elementa raste samo kad njegov skup barem udvostruči veličinu. Dovoljno je najviše log₂ n takvih koraka.</p>
        <p>U plitkom nitnom stablu svaki element ide izravno na predstavnika. Find-Set je O(1). Union mora ažurirati sve pokazivače u jednom od skupova. Ako se mijenja veći skup, niz unija može koštati Θ(n²). Weighted-Union mijenja pokazivače manjeg skupa i isto brojanje udvostručenja daje ukupno O(n log n) preusmjeravanja za n elemenata.</p>
        ${worked('Unija skupova različitih veličina', [
          'Skup {1, 2} je manji. Nakon unije predstavnik većeg skupa ostaje 3.',
          'U prikazu običnim stablom preusmjeri samo korijen 1 na 3. Čvor 2 i dalje dolazi do 3 preko 1.',
          'U plitkom nitnom prikazu preusmjeri 1 i 2 izravno na 3. Zato se mijenjaju dva pokazivača.'
        ], { task: 'Spoji {1,2} s predstavnikom 1 i {3,4,5,6} s predstavnikom 3. Usporedi promjene u oba prikaza.' })}
        ${fast('Za zadatak s linijama roditelja razdvoji dvije izvedbe. U običnom stablu mijenjaš samo pokazivač korijena manjeg skupa. U plitkom nitnom mijenjaš sve predstavnike u manjem skupu. Kod jednakih veličina slijedi pravilo iz pseudokoda.')}`),
      topic('Unija po rangu i komprimiranje puta', 'Union by rank and path compression', '49–66',
        'Vodi dva retka, parent i rank. Kompresija preusmjerava roditelje. Rang povećaj samo kod unije dvaju različitih korijena istog ranga.', `
        <p>PC-Find-Set prati roditelje do predstavnika, a pri povratku svakom čvorištu na tom putu postavi roditelja na korijen. Kod PC-Union manji rang ide pod veći. Samo pri jednakim rangovima rang pobjedničkog korijena naraste za 1. Nakon kompresije rang se ne preračunava.</p>
        ${worked('Komprimiranje puta', [
          'PC-Find-Set(1) prvo utvrdi da je 4 predstavnik.',
          'Pri povratku postavi parent(2)=4 i parent(1)=4. Ostali pokazivači, izvan posjećenog puta, ostaju kakvi jesu.',
          'Sljedeći Find-Set(1) do 4 ide jednim pokazivačem. Rangove zadrži kakvi su bili.'
        ], { task: "Pozovi PC-Find-Set(1) za roditeljski put 1 → 2 → 4, gdje je parent(4) = 4." })}
        <p>Za predstavnika r vrijedi |skup| ≥ 2<sup>rank(r)</sup>. Svaki rang po putu prema korijenu strogo raste. Na predavanju je ukupna granica O(m log* n) za m operacija od kojih n stvara skupove. Račun log* 16 ide 16 → 4 → 2 → 1, dakle tri primjene log₂.</p>
        ${fast('Na papiru vodi dva retka parent i rank. Kod Find-Set prvo nađi korijen, zatim ispravi sve vrijednosti na putu. Pri jednakim rangovima, u pseudokodu PC-Union(x,y) korijen od y dobiva rang +1.')}`),
      topic('Graf, particija i siguran luk', 'Graphs, cuts and safe edges', '68–85, 112–116',
        'Označi obje strane reza. Najlakši prijelaz je siguran ako svi već odabrani lukovi ostaju unutar jedne ili druge strane.', `
        <p>Graf je G = (V,E). Matrica susjedstava daje Θ(1) provjeru luka uz Θ(|V|²) prostora. Lista susjedstava zauzima O(|V|+|E|) i omogućuje da čitaš samo stvarne susjede. U spojenom neusmjerenom težinskom grafu razapeto stablo spaja sva čvorišta s |V|−1 lukom i bez ciklusa.</p>
        <p>Particija (S,V−S) <em>uvažava</em> A ako nijedan već odabrani luk iz A ne prelazi rez. Najlakši luk preko takvog reza siguran je za A. Dodavanjem tog luka u MST koji ga još nema nastaje ciklus. Iz njega možeš ukloniti drugi luk preko istog reza, uz težinu koja ostaje jednaka ili pada.</p>
        ${worked('Najlakši luk preko reza', [
          'Za S = {A,B} oba kraja luka AB su u S. Rez stoga uvažava {AB}.',
          'Rez prelaze AC težine 5 i BC težine 3. Odaberi <strong>BC</strong>, najlakši luk preko reza.',
          'Rez uvažava postojeći skup, pa BC možeš dodati i još uvijek proširiti rezultat do minimalnog razapetog stabla.'
        ], { task: 'Za AB = 1, AC = 5 i BC = 3 već je odabran AB. Koji je luk siguran preko reza S = {A,B}?' })}`),
      topic('Kruskal i Prim na istom grafu', 'Minimum spanning trees · Kruskal and Prim', '86–111, 117',
        'Kruskal pregledava lukove po težini i spaja komponente. Prim za idući korak gleda granicu jednog stabla koje već gradi.', `
        <p>Kruskal čita sve lukove po rastućoj težini. Prihvati luk samo ako krajevi imaju različite predstavnike. Prim drži jedno rastuće stablo i prihvaća najlakši luk koji prelazi iz stabla u vanjsko čvorište.</p>
        ${worked('Kruskal i Prim', [
          'Kruskal uzima AB i BC. AC preskače jer su A i C već spojeni. Zatim uzima CD, pa MST ima 3 luka težine <strong>7</strong>.',
          'Prim iz D najprije uzima DC=4. Iz {D,C} bira CB=2, pa iz {D,C,B} bira BA=1. Tako dolazi do istoga stabla težine 7.',
          'Provjeri da su prisutna sva 4 čvorišta. Prim odabire težine 4,2,1 jer u svakom koraku gleda samo trenutačnu granicu stabla.'
        ], { lab: "spanning" })}
        ${fast('Ako metoda nije zadana, za mali graf s popisom težina najbrže je sortirati jednom i uz svaki luk zapisati uzmi ili preskoči. Kad se traži Prim, vodi key(v) kao težinu jednog najjeftinijeg spoja s trenutnim stablom. Ključ nije zbroj od početnog čvorišta.')}
        <p>Za spojeni jednostavni graf Kruskal sa sortiranjem traje O(|E| log |V|). Prim s binomnom hrpom ima istu granicu, a s Fibonaccijevom hrpom i listom susjedstava O(|E|+|V| log |V|). Tada su Insert i DecreaseKey amortizirano O(1), a ExtractMin amortizirano O(log |V|).</p>`)
    ]
  },
  P11: {
    englishTitle: 'Graphs II',
    intro: 'Prvo utvrdi što se traži. Obilazak koristi red ili stog. Za najkraće putove odluči traže li se udaljenosti iz jednog izvora ili za sve parove i provjeri ima li negativnih težina.',
    topics: [
      topic('Općeniti obilazak grafa, DFS i BFS', 'Graph traversal · depth-first and breadth-first search', '6–23',
        'U BFS-u zapamti prvog roditelja svakog čvora. Prati te roditelje od cilja do izvora i okreni popis za najkraći put po broju lukova.', `
        <p>Općeniti Traverse u torbu sprema (p,v). Kad prvi put izvadi još neoznačeno v, označi ga, postavi parent(v)=p i dodaj izlazne lukove. Stog daje DFS, a red daje BFS. Ako graf nije spojen, kreni opet iz svakog još neoznačenog čvorišta i dobiješ šumu obilaska. U usmjerenom grafu prati izlazne lukove.</p>
        ${worked('Obilasci BFS i DFS', [
          'BFS sprema B pa C u red. Iza B se u red dodaje D, pa redoslijed posjeta glasi A, B, C, D.',
          'Rekurzivni DFS po istom poretku susjeda ode A, B, D i tek se onda vrati po C.',
          'BFS daje najkraći put do D po broju lukova, A → B → D, duljine 2.'
        ], { task: "A ima susjede B i C, B ima susjeda D. Zapiši redoslijed BFS i DFS iz A, uz susjede po zadanom poretku." })}
        ${fast('Za BFS vodi red po razinama i dopiši prvog roditelja. Za iterativni DFS koji treba dati redoslijed rekurzivnog DFS-a stavljaj susjede na stog obrnutim redom. Ako zadatak daje konkretan pseudokod, slijedi njegov red Push operacija.')}
        <p>S listom susjedstava vrijeme je O(|V|+|E|). BFS daje najkraći put po broju lukova. DFS daje stablo obilaska, pa usput odabrani put može biti dulji.</p>`),
      topic('SSSP, napeti luk i stablo najkraćeg puta', 'Single-source shortest paths and edge relaxation', '25–44',
        'Izračunaj dist(u)+w(u,v). Ako je manji od dist(v), odmah promijeni i udaljenost i pred(v). Kasnije ti pred rekonstruira put.', `
        <p>InitSSSP postavlja dist(s)=0, druge udaljenosti na ∞ i sve pred na NULL. Opusti napeti luk tako da dist(v) postane novi zbroj, a pred(v)=u. Put pročitaš unatrag po pred do izvora s.</p>
        ${equation('dist(u) + w(u,v) < dist(v) ⇒ dist(v) ← dist(u) + w(u,v)')}
        <p>Stablo najkraćih putova SPT uzima najkraće putove iz zadanog izvora. Minimalno razapeto stablo MST minimizira zbroj težina svih svojih lukova.</p>
        ${worked('Najkraći putovi i minimalno razapeto stablo', [
          'MST uzima dva najlakša luka koja povezuju sva tri čvorišta. To su AB i BC, ukupne težine 2 + 2 = 4.',
          'Za SPT iz A put do B ima cijenu 2. Do C se izravno stiže uz cijenu 3, a preko B uz 2 + 2 = 4.',
          'SPT zato uzima AB i AC. Odabir ovisi o cilju koji optimiziraš.'
        ], { task: 'U grafu AB = 2, BC = 2 i AC = 3 odredi MST i SPT s izvorom A.' })}
        <p>Negativni ciklus kvari konačan najkraći put do t ako je dostupan iz s i iz tog ciklusa se može stići do t. Svaki obilazak ciklusa dodatno snizi cijenu. U SSSP-u iz s nedostižan negativni ciklus ne mijenja rezultat.</p>`),
      topic('Dijkstrin algoritam', 'Dijkstra’s algorithm', '45–60',
        'Uz nenegativne težine cilj je gotov kad ga izvadiš kao minimum. Tada možeš završiti ako se traži samo put do njega.', `
        <p>Za nenegativne težine izvadi još neobrađeno čvorište s najmanjim dist i opusti njegove izlazne lukove. Njegova je udaljenost konačna jer bi svaki put preko još neobrađenog čvorišta morao krenuti s jednako velikom ili većom udaljenošću i dodati nenegativnu težinu. Sa slajdovskom Fibonaccijevom hrpom vrijeme je O(|E|+|V| log |V|).</p>
        ${worked('Dijkstrin algoritam', [
          'Kreni iz A. Nakon opuštanja piši dist(B)=5 uz pred(B)=A i dist(C)=2 uz pred(C)=A.',
          'Najmanji dist ima C. Preko C je kandidat do B jednak 2+1=3, pa ispravi dist(B) na 3 i pred(B) na C.',
          'Izvadi B s 3. Najkraći put do B je A → C → B, cijene <strong>3</strong>.'
        ], { lab: "dijkstra" })}
        ${fast('Na malom grafu koristi tablicu dist i pred. Sa svakim izvađenim čvorištem promijeni samo pogođene retke. Ako traže samo put do t, možeš stati kad t izvadiš kao najmanji dist. Prvi pronalazak t nije dovoljan.')}`),
      topic('Bellman–Ford i negativni lukovi', 'Bellman–Ford and negative-weight edges', '61–80',
        'Za raniji kraj čekaj cijeli prolaz bez poboljšanja. Poboljšanje na dodatnom prolazu nakon |V|−1 prolaza otkriva dostižan negativni ciklus.', `
        <p>Na slajdovima su izvedba s redom podijeljenim u faze i izvedba s prolazima po lukovima. Za ručni zapis možeš proći sve lukove zadanim redoslijedom. U standardnoj izvedbi dovoljno je najviše |V|−1 prolaza pa dodatna provjera napetih lukova s dostižnim početkom. Pseudokod sa slajda koristi |V| prolaza pa provjeru. Ako se traži tablica po fazama točnog pseudokoda, prati navedeni broj, redoslijed i ažuriranje.</p>
        ${worked('Bellman–Ford', [
          'Prvi prolaz: B još ima ∞ pa se prvi luk ne opušta. Druga dva luka postave d(B)=4 i d(C)=5.',
          'Drugi prolaz: preko B kandidat do C je 4−2=2, pa upiši d(C)=2 i pred(C)=B. Ostalo se ne mijenja.',
          'U dodatnoj provjeri nema napetog luka. Do C ideš A → B → C uz cijenu <strong>2</strong>.'
        ], { task: "Odredi najkraći put iz A u C. Opuštaj lukove redom B→C(−2), A→B(4), A→C(5)." })}
        ${fast('Ako cijeli prolaz ne promijeni nijedan dist, već si gotov. Ne zaustavljaj se nakon jednog luka bez promjene. Ako i nakon |V|−1 prolaza možeš poboljšati dist preko dostižnog luka, postoji negativan ciklus dostupan iz izvora.')}`),
      topic('APSP i Floyd–Warshall', 'All-pairs shortest paths and Floyd–Warshall', '81–102',
        'Za fazu r usporedi staru udaljenost od u do v s putem preko r. Preskoči kandidate s beskonačnom udaljenošću do ili od r.', `
        <p>APSP traži udaljenosti za sve uređene parove. Ponavljanje SSSP-a iz svakog izvora je jedna metoda. U DP-u s brojem dopuštenih lukova k imaš |V|³ stanja i do |V| kandidata po stanju. Floyd–Warshall rabi korisniji treći indeks r: unutarnja čvorišta puta smiju biti samo 1, …, r.</p>
        ${equation('dist(u,v,r) = min{ dist(u,v,r−1), dist(u,r,r−1) + dist(r,v,r−1) }')}
        <p>U r=0 upiši 0 na dijagonali, težinu izravnog luka gdje postoji, inače ∞. U svakoj fazi koristi r kao posredničko čvorište. Vanjska petlja je po r. Vrijeme je Θ(|V|³), a zapis svih slojeva traži Θ(|V|³) prostora. Ako nema negativnog ciklusa i trebaju samo konačne udaljenosti, dovoljan je rad u istoj matrici, Θ(|V|²) prostora.</p>
        ${worked('Floyd–Warshall', [
          'Početno d(A,C)=8 i d(A,B)+d(B,C)=3+2=5.',
          'Kad dođe B kao posrednik, u d(A,C) upiši min(8,5)=5.',
          'Nema drugog poboljšanja. A → B → C ima konačnu duljinu <strong>5</strong>.'
        ], { lab: "floyd" })}
        ${fast('Na papiru u fazi r gledaj samo retke u za koje je d(u,r) konačan i stupce v za koje je d(r,v) konačan. Dopiši promjene u matricu ako se ne traže zasebni slojevi. Negativna vrijednost na konačnoj dijagonali pokazuje da graf sadrži negativni ciklus.')}`)
    ]
  },
  P12: {
    englishTitle: 'Introduction to Computational Complexity',
    intro: 'Za dokaz s klasama P i NP koristi da/ne pitanje. Za članstvo u NP napiši certifikat i provjeru. Za NP-težinu pokaži kako bi rješenje novog problema riješilo neki već poznati NP-težak problem.',
    topics: [
      topic('P, NP, co-NP i ispunjivost kruga', 'P, NP, co-NP and circuit satisfiability', '4–36',
        'Za članstvo u NP napiši kako izgleda certifikat za odgovor DA i objasni kako ga provjeravaš u polinomskom vremenu.', `
        <p>P sadrži da/ne probleme rješive u polinomskom vremenu u duljini zapisa ulaza. U NP odgovor DA ima certifikat polinomske duljine i provjeru u polinomskom vremenu. U co-NP takav certifikat postoji za odgovor NE. P je sadržan u oba. Je li P = NP ostaje otvoreno pitanje.</p>
        ${worked('P, NP i co-NP na primjeru kruga', [
          'Ako su zadani svi ulazni bitovi, obiđi krug od ulaza prema izlazu. Svaka vrata izračunaš jednom. Pitanje je u P.',
          'Za pitanje postoji li ulaz za koji je izlaz 1, certifikat su konkretne vrijednosti ulaza. Izračunaj izlaz i prihvati ako je 1. Tako se vidi pripadnost NP.',
          'Za pitanje je li izlaz 1 za svaki ulaz, certifikat odgovora NE je jedan protuprimjer, ulaz koji daje 0. To daje članstvo u co-NP.'
        ], { task: "Za Booleov krug bez povratnih veza razvrstaj pitanja o jednom ulazu, postojanju ulaza i svim ulazima." })}
        ${fast('Podcrtaj kvantifikator. „Za zadani ulaz” traži izračun, „postoji ulaz” traži jedan certifikat DA, a „za svaki ulaz” pobija jedan certifikat NE. Za kliku veličine k navedi k vrhova pa provjeri svaki njihov par. Za Hamiltonov put navedi redoslijed vrhova pa provjeri jedinstvenost i susjedne lukove.')}`),
      topic('NP-težak, NP-potpun i smjer redukcije', 'NP-hardness, NP-completeness and reduction direction', '37–47',
        'Za dokaz težine kreni od poznatog teškog problema prema novom. Pitaj se kako bi rješavačem novoga riješio stari.', `
        <p>NP-težak problem Π prima polinomske redukcije svih problema iz NP. Za NP-potpunost pokaži i pripadnost Π klasi NP. Na slajdovima se taj uvjet zove NP-jednostavnost.</p>
        ${equation('A', subscript('≤', 'p'), 'Π,   A(x) = DA ⇔ Π(f(x)) = DA')}
        <p>Transformacija f pretvara svaki ulaz x poznatog problema A. Mora biti polinomska i očuvati odgovor u oba smjera.</p>
        ${worked('Što napisati u dokazu NP-potpunosti', [
          'Za Π daj certifikat i opiši provjeru u polinomskom vremenu.',
          'Uzmi A za koji već znaš da je NP-težak. Pretvori njegov proizvoljan ulaz x u ulaz f(x) za Π.',
          'Dokaži oba smjera DA ⇔ DA i procijeni cijenu pretvorbe. Tada zamišljeni polinomski algoritam za Π preko f rješava i A. Zaključi NP-težinu i NP-potpunost.'
        ])}
        ${fast('Iznad dokaza odmah napiši „poznati težak A → novi Π”. Provjeri pitanje: kad bi mi netko dao rješavač za Π, bih li njime mogao riješiti A? Ako ne, promijeni konstrukciju ili provjeri smjer.')}`),
      topic('Redukcija ispunjivosti kruga na SAT', 'Reduction from Circuit SAT to SAT', '48–62',
        'Dodijeli jednu varijablu izlazu svakih vrata i ponovno je koristi na svim granama. Dodaj uvjet da je izlaz cijelog kruga 1.', `
        <p>Uvedi jednu međuvarijablu za izlaz svakih vrata. Svaka vrata daj kao uvjet ekvivalencije između te varijable i operacije nad ulazima vrata. Sve uvjete spoji konjunkcijom, a na kraju dodaj zahtjev da je izlaz kruga 1. Pri redoslijedu od ulaza prema izlazu svaki uvjet jednoznačno određuje izlaz pojedinih vrata.</p>
        ${worked('Redukcija kruga na SAT', [
          'Zapiši F = (y ⇔ (x₁ ∧ x₂)) ∧ (z ⇔ ¬y) ∧ z.',
          'Ako krug na nekom ulazu daje 1, postavi y i z na stvarne izlaze vrata. Svi dijelovi F su istiniti.',
          'Ako F ima ispunjavajuću dodjelu, prve dvije ekvivalencije prisile ispravne vrijednosti vrata, a z prisili izlaz 1. Isti x₁ i x₂ ispunjavaju krug.',
          'Konstrukcija daje jedan konstantno velik uvjet po vratima fiksne arnosti i provodi se u polinomskom vremenu. Zato je SAT NP-težak. Zadanu dodjelu za SAT možeš provjeriti evaluacijom formule, pa je SAT u NP i time NP-potpun.'
        ], { lab: "circuit" })}
        ${fast('Kad krug više puta koristi izlaz istih vrata, koristi istu međuvarijablu. Tako izbjegneš višestruko kopiranje podformule. Za ovaj SAT zadatak dovoljna je opća Booleova formula. Ako pitanje izričito traži 3-SAT ili CNF, treba isporučiti baš taj oblik.')}`)
    ]
  }
};

