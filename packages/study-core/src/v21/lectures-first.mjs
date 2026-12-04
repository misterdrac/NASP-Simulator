import { table } from './problem-format.mjs';
import { topic, worked, fast } from './lecture-format.mjs';
import { equation, fraction, notation, power, root, subscript, sum } from './math-html.mjs';

export const firstLectures = {
  P01: {
    englishTitle: 'Asymptotic Analysis',
    intro: 'Kad dobiješ izraz ili pseudokod, prvo odredi što brojiš. Zatim usporedi rast s funkcijom iz pitanja. Za provjeru tvrdnje obično je dovoljan jedan omjer. Za dokaz s konstantama napiši nejednadžbu.',
    topics: [
      topic('Analiza koda i redundantni broj', 'Code analysis and finding a duplicate', '4–24',
        'Kod ugniježđenih petlji prebroji unutarnje korake za svaki i, pa ih zbroji. Ako ih je redom 1, 2, …, n, odmah koristi n(n+1)/2.', `
        <p>U RAM modelu osnovna aritmetika, usporedba i pristup elementu koštaju konstantno. Troškove uzastopnih petlji zbroji. U ugniježđenoj petlji za svaku vanjsku iteraciju prebroji unutarnje. Ako ih je redom od 1 do n, dobiješ aritmetički zbroj.</p>
        ${equation(sum('i=1', 'n'), 'i =', fraction('n(n+1)', '2'))}
        <p>Isti zbroj očekuješ u nizu brojeva od 1 do n. Ako je svaki broj prisutan, a jedan se pojavljuje dvaput, zbroj ulaza veći je točno za ponovljeni broj.</p>
        ${worked('Redundantni broj', [
          'U ulazu [1, 2, 3, 3, 4] svaki broj od 1 do 4 postoji, a samo se jedan pojavljuje dvaput.',
          'Zbroj ulaza je 13. Bez duplikata očekujem 4·5/2 = 10.',
          'Duplikat je 13 − 10 = <strong>3</strong>. Jedan prolaz daje Θ(n) vremena i Θ(1) dodatnog prostora.'
        ], { lab: "duplicate" })}
        ${fast('Kad zadatak jamči točno jedan višak i nijedan broj ne nedostaje, oduzmi očekivanu sumu. Frekvencijska tablica ima smisla kada takvo jamstvo izostaje.')}`),
      topic('Asimptotske oznake O, Ω, Θ, o i ω', 'Big O, big omega, theta, little o and little omega', '21–39',
        'Za Θ traži obje ograde istog omjera. Dovoljno je da f(n)/g(n) za velike n ostane između dviju pozitivnih konstanti.', `
        <p>Za dovoljno velike n, uz nenegativne funkcije, O je gornja, Ω je donja, a Θ je obje granice za istu funkciju. Velike oznake traže da postoje odgovarajuće pozitivne konstante. Male traže strogu nejednakost za <strong>svaki</strong> c &gt; 0 uz prag n₀ koji smije ovisiti o c.</p>
        ${table(['Oznaka', 'Što pokažeš za n ≥ n₀'], [
          ['O(g)', '0 ≤ f(n) ≤ c·g(n)'], ['Ω(g)', '0 ≤ c·g(n) ≤ f(n)'],
          ['Θ(g)', '0 ≤ c₁·g(n) ≤ f(n) ≤ c₂·g(n)'],
          ['o(g)', '0 ≤ f(n) &lt; c·g(n) za svaki c &gt; 0'],
          ['ω(g)', '0 ≤ c·g(n) &lt; f(n) za svaki c &gt; 0']
        ], 'Definicije asimptotskih oznaka')}
        ${worked('Konstante za dokaz oznake Θ', [
          'Za n ≥ 1 vrijedi n ≤ n² i 1 ≤ n².',
          'Zato 3n² ≤ 3n² + 5n + 7 ≤ (3 + 5 + 7)n² = 15n².',
          'Uzmi c₁ = 3, c₂ = 15, n₀ = 1. Time dobiješ Θ(n²).'
        ], { lab: "polynomial" })}
        ${fast('Kad su svi članovi nenegativni, za gornju granicu polinoma zbroji koeficijente i uzmi n₀ = 1. Za donju granicu ostavi vodeći član. S negativnim članovima prvo provjeri donju granicu za dovoljno velik n. Najmanje moguće konstante nisu potrebne.')}`),
      topic('Omjer i pravila za logaritme', 'Comparing growth rates and logarithm rules', '31–50',
        'Prebaci logaritme na istu bazu i skrati zajedničke faktore prije limesa. Promjena baze uvodi samo konstantni faktor.', `
        <p>Podijeli funkciju f argumentom oznake g, gdje je g(n) pozitivan za dovoljno velik n. Najprije skrati zajedničke faktore. Ako omjer nema limit, za granicu upotrijebi definiciju s konstantama.</p>
        ${table(['Limes omjera ' + notation(fraction('f(n)', 'g(n)')), 'Oznake za f prema g'], [
          ['0', 'o i O'], ['Pozitivan i konačan', 'Θ, O i Ω'], ['+∞', 'ω i Ω']
        ], 'Zaključak za dovoljno velike pozitivne f i g')}
        ${equation(subscript('log', 'a'), '(', power('n', 'k'), ') = k ·', subscript('log', 'a'), 'n')}
        <p>Uspoređuj najprije eksponente od n, zatim eksponente logaritma. Svaki fiksni pozitivan stupanj od n prerasta svaku fiksnu potenciju logaritma. Kod eksponencijalnih funkcija veća fiksna baza daje brži rast.</p>
        ${worked('Uspoređivanje rasta omjerom', [
          'Skrati zajednički faktor n. Dobiveni omjer teži nuli, pa vrijede o i O.'
            + equation(fraction(['n·', subscript('log', 2), 'n'], power('n', 2)), '=', fraction([subscript('log', 2), 'n'], 'n'), '→ 0'),
          'Omjer je pozitivna konstanta, pa vrijede Θ, O i Ω.' + equation(fraction([5, power('n', 2)], power('n', 2)), '= 5'),
          'Treći omjer recipročan je prvome. Teži u +∞, pa vrijede ω i Ω.' + equation(fraction('n', [subscript('log', 2), 'n']), '→ +∞')
        ], { task: "Usporedi n·log₂ n s n², zatim 5n² s n² i n s log₂ n. Odaberi sve točne asimptotske oznake." })}
        ${fast('Prije deriviranja skrati zajedničke faktore i prebaci baze logaritma. Primjerice, 2<sup>log₄ n</sup> = 2<sup>(log₂ n)/2</sup> = √n. Pri višestrukom odabiru za svaki red prvo zapiši 0, konačan pozitivan broj ili ∞.')}`)
    ]
  },
  P02: {
    englishTitle: 'Recurrences I',
    intro: 'Kod rekurzije prvo pogledaj traži li se točna vrijednost funkcije ili red rasta vremena. Zapiši bazu, broj poziva, veličinu svakog podproblema i trošak izvan poziva.',
    topics: [
      topic('Postavljanje rekurzije i indukcija', 'Recurrence relations and induction', '4–31',
        'Odvoji tri podatka. Broj poziva ide ispred T, veličina podproblema u zagradu, a rad izvan poziva dodaj na kraju.', `
        <p>Binarno pretraživanje ima jedan podproblem veličine n/2 i konstantan rad po pozivu. Kod popločavanja ploče 2 × n prvi stupac zatvara jedna okomita domina ili dvije vodoravne, pa f(n) = f(n−1) + f(n−2), uz f(1) = 1 i f(2) = 2.</p>
        ${worked('Dokaz indukcijom', [
          'Za n = 2<sup>k</sup> cilj je f(n) = 2n − 1. Baza f(1) = 1 = 2·1 − 1 vrijedi.',
          'Pretpostavi tvrdnju za manji argument n/2, pa je f(n/2) = n − 1.',
          'Uvrsti f(n) = 2(n − 1) + 1 = 2n − 1. Dobivena je točna funkcija, a njezin red rasta je Θ(n).'
        ], { task: "Za f(n) = 2f(n/2) + 1 i f(1) = 1 dokaži f(n) = 2n − 1, uz n potenciju broja 2." })}
        <p>U dokazu označi bazu (BI), pretpostavku (PI) i korak (KI). Ako rekurzija zove dva manja indeksa, provjeri sve potrebne baze. Pri kandidatu c·log n baza n = 1 zaslužuje provjeru jer je log 1 = 0.</p>`),
      topic('Rekurzivno stablo i cijena razine', 'Recursion trees and cost per level', '33–41, 45–49',
        'Cijena razine je broj čvorova puta cijena po čvoru. Kad su cijene razina jednake, dovoljni su taj iznos i broj razina.', `
        <p>U rekurziji ${notation('T(n) = aT(', fraction('n', 'b'), ') + f(n)')} broj a kaže koliko podproblema nastaje. Dijeljenje s b daje veličinu svakog podproblema. Na razini i pomnoži broj poziva s njihovom pojedinačnom cijenom.</p>
        ${equation(subscript('C', 'i'), '=', power('a', 'i'), '· f(', fraction('n', power('b', 'i')), ')')}
        <p>Za n kao potenciju baze b dubina do T(1) je ${notation('L =', subscript('log', 'b'), 'n')}. Dodaj trošak ${notation(power('a', 'L'))} listova.</p>
        ${worked('Rekurzivno stablo', [
          'C<sub>i</sub> = 3<sup>i</sup>·(n/4<sup>i</sup>)² = n²·(3/16)<sup>i</sup>.',
          'Unutarnje razine čine padajući geometrijski red s ukupnim troškom najviše n²/(1 − 3/16). Broj listova je n<sup>log₄ 3</sup>, nižeg reda od n².',
          'Korijen sam košta n². Gornja i donja granica daju <strong>Θ(n²)</strong>.'
        ], { lab: "recursionTree" })}
        <p>Za T(n/3) + T(2n/3) + n potpuno aktivne razine koštaju n. Najkraći put do baze ima oko log₃ n razina, najdulji oko log<sub>3/2</sub> n. Zato je ukupno Θ(n log n) uz konstantnu bazu i uobičajeno zaokruživanje.</p>`),
      topic('Temeljni teorem u obliku iz predavanja', 'Master theorem', '43–60',
        'Kad je f(n) = nᵈ, omjer rada djece i roditelja odmah je a/bᵈ. Usporedi ga s 1 i znaš koji slučaj koristiš.', `
        <p>Za a jednakih podproblema usporedi zbroj njihova rada s radom u roditeljskom pozivu. Omjer R govori mijenja li se cijena pri silasku za jednu razinu.</p>
        ${equation('R =', fraction(['a·f(', fraction('n', 'b'), ')'], 'f(n)'))}
        <p>Za ${notation('f(n) =', power('n', 'd'))} faktor n<sup>d</sup> se skrati i ostaje ${notation('R =', fraction('a', power('b', 'd')))}.</p>
        ${table(['Uvjet', 'T(n)'], [
          ['R ≤ K &lt; 1', 'Θ(f(n))'], ['R ≥ K &gt; 1', 'Θ(n<sup>log<sub>b</sub>a</sup>)'],
          ['a·f(n/b) = f(n)', 'Θ(f(n)·log<sub>b</sub> n)']
        ], 'Tri slučaja temeljnog teorema')}
        ${worked('Temeljni teorem', [
          'Očitaj a = 3, b = 2 i f(n) = n².',
          'Izračunaj R = 3(n/2)²/n² = 3/4. Uz K = 3/4 vrijedi prvi uvjet.',
          'Zato je <strong>T(n) = Θ(n²)</strong>. Za rješenje ovoga tipa dovoljni su omjer, uvjet i zaključak.'
        ], { lab: "master" })}
        ${fast('Za f(n) = n<sup>d</sup> napiši R = a/b<sup>d</sup> izravno. Kad f(n) uključuje log n, uvrsti f(n/b) u cijelosti. Ako R samo teži prema 1 ili su podproblemi različitih veličina, koristi stablo ili supstituciju.')}`)
    ]
  },
  P03: {
    englishTitle: 'Recurrences II',
    intro: 'Kod T(n−1), T(n−2) i konstantnih koeficijenata koristi pomak L i uništavač. Ako se uz T(n−1) samo dodaje poznati pribrojnik, odmah razmotri razvijanje u sumu.',
    topics: [
      topic('Pomak L i homogeni dio', 'Shift operator and homogeneous recurrences', '8–33',
        'Za provjeru korijena 1 samo zbroji koeficijente karakterističnog polinoma. Ako je zbroj 0, polinom ima faktor L−1.', `
        <p>L pomiče niz za jedan član, pa vrijedi ${notation(subscript('(LT)', 'n'), '=', subscript('T', 'n+1'))}. Za rekurziju ${notation('T(n) =', subscript('a', 1), 'T(n−1) +', subscript('a', 2), 'T(n−2)')} prebaci članove na istu stranu i očitaj karakteristični polinom.</p>
        ${equation('Q(L) =', power('L', 2), '−', subscript('a', 1), 'L −', subscript('a', 2))}
        <p>Korijen r ≠ 0 višestrukosti m daje član ${notation('(', subscript('c', 0), '+', subscript('c', 1), 'n + … +', subscript('c', 'm−1'), power('n', 'm−1'), ')', power('r', 'n'))}. Početni uvjeti određuju konstante.</p>
        ${worked('Dvostruki korijen', [
          'Iz T(n) = 2T(n−1) − T(n−2) dobiješ Q(L) = L² − 2L + 1 = (L−1)².',
          'Zato T(n) = (A + Bn)·1<sup>n</sup> = A + Bn. T(0) = 0 daje A = 0.',
          'T(1) = 1 daje B = 1. Dakle T(n) = n, što u rekurziji provjeriš kao 2(n−1) − (n−2) = n.'
        ], { task: "Riješi T(n) = 2T(n−1) − T(n−2), uz T(0) = 0 i T(1) = 1." })}
        ${fast('Kod moničnog kvadratnog polinoma prvo probaj cijele korijene čiji su umnožak konstantni član i zbroj suprotni koeficijentu uz L. Probaj L = 1 zbrajanjem koeficijenata. Ako korijen ispadne nula, provjeri početne indekse zasebno.')}`),
      topic('Nehomogeni dio i ponovljeni faktori', 'Nonhomogeneous recurrences and repeated roots', '34–71',
        'Kad se isti faktor pojavi još jednom, uz istu potenciju dodaj član s još jednom potencijom n. Za (L−r)² piši (A+Bn)rⁿ.', `
        <p>Član p<sub>d</sub>(n)·a<sup>n</sup> s polinomom stupnja d uništava (L−a)<sup>d+1</sup>, za a ≠ 0. Tako konstanta daje L−1, član n daje (L−1)², a n·2<sup>n</sup> daje (L−2)². Za zbroj najprije objedini članove iste baze. Uništavač desne strane pomnoži s homogenim Q(L). Za dodatne početne vrijednosti upotrijebi izvornu rekurziju.</p>
        ${worked('Metoda uništavača', [
          'Neka je T(n) = 4T(n−1) − 3T(n−2) + 2, T(0) = 0, T(1) = 1. Homogeni Q(L) = L² − 4L + 3 = (L−1)(L−3).',
          'Konstanta 2 daje još jedan L−1. Opći oblik je T(n) = A + Bn + C·3<sup>n</sup>.',
          'Iz rekurzije je T(2) = 4·1 − 3·0 + 2 = 6. Tri jednadžbe su A+C=0, A+B+3C=1 i A+2B+9C=6.',
          'Uzastopne razlike daju B+2C=1 i B+6C=5. Oduzmi ih: 4C=4, pa C=1, B=−1 i A=−1. Dakle <strong>T(n) = 3<sup>n</sup> − n − 1</strong>.'
        ], { lab: "annihilator" })}
        ${fast('Za oblik A + Bn + C·r<sup>n</sup> oduzmi susjedne jednadžbe. A odmah nestaje, a drugo oduzimanje uklanja B. Tako izbjegneš veći sustav.')}`),
      topic('Suma ili transformacija varijable', 'Summation and change of variables', '72–85',
        'Možeš li do baze doći oduzimanjem 1? Razvij nekoliko prvih koraka, pronađi obrazac i zbroji dodane članove.', `
        <p>Za T(n) = T(n−1) + g(n) razvij do baze. Ako je baza T(0), prva dodana vrijednost je g(1). Ako je baza T(1), zbroj počinje s g(2). Za ${notation('g(i) =', fraction(1, 'i'))} dobiješ harmonijski zbroj Θ(log n), a za g(i) = log i dobiješ log(n!) = Θ(n log n).</p>
        ${worked('Transformacija varijable sa √n', [
          'Zadaj novu varijablu i tako da logaritam početnog argumenta postane i.'
            + equation('n =', power(2, 'i'), ' , t(i) = T(', power(2, 'i'), ')'),
          'Korjenovanje prepolovi eksponent. Uvrsti novu veličinu argumenta i cijenu obrade.'
            + equation(root('n'), '=', power(2, fraction('i', 2)), ' ⇒ t(i) = 2t(', fraction('i', 2), ') + i'),
          'Na svakoj razini cijena je istog reda.' + equation('R =', fraction([2, '·', fraction('i', 2)], 'i'), '= 1')
            + 'Zato je t(i) ∈ Θ(i log i). Uz i = log₂ n dobiješ <strong>Θ(log n · log log n)</strong>.'
        ], { task: "Odredi red rasta za T(n) = 2T(√n) + log₂ n." })}
        ${fast('Za T(n/b) transformacija n = b<sup>i</sup> daje t(i−1). Ako se traži samo Θ i vrijede uvjeti P02, primijeni temeljni teorem izravno. Za točan oblik ili traženi uništavač prikaži transformaciju i vrati rezultat u n.')}`)
    ]
  },
  P04: {
    englishTitle: 'Dynamic Programming',
    intro: 'Kod dinamičkog programiranja prvo reci što predstavlja ćelija. Zatim zapiši bazu i zadnji mogući izbor. Konačna ćelija daje vrijednost, a put do nje pokazuje kako dobiješ konkretno rješenje.',
    topics: [
      topic('Stanje, rubovi i memoizacija', 'States, base cases and memoization', '4–13',
        'Prije tablice u jednoj rečenici reci što znači ćelija. Iz te rečenice obično odmah možeš iščitati bazne vrijednosti.', `
        <p>Stanje je manji podproblem čiji rezultat možeš ponovno iskoristiti. Memoizacija sprema rezultat nakon prvog rekurzivnog izračuna. Iterativni DP popunjava ista stanja od poznatih baza prema složenijima.</p>
        ${equation(subscript('F', 0), '= 0,', subscript('F', 1), '= 1,', subscript('F', 'i'), '=', subscript('F', 'i−1'), '+', subscript('F', 'i−2'))}
        ${worked('Fibonacci od baze do rezultata', [
          'Počni s F₀ = 0 i F₁ = 1. Prva nepoznata vrijednost je F₂ = 1 + 0 = 1.',
          'U sljedeća dva stanja uvrsti već izračunate brojeve. F₃ = 1 + 1 = 2 i F₄ = 2 + 1 = 3.',
          'Zadnja dva broja daju F₅ = 3 + 2 = <strong>5</strong>.'
        ], { task: 'Koristeći baze i rekurzivnu formulu odredi F₅.' })}
        ${fast('Ako te zanima samo Fₙ, dovoljna su zadnja dva broja. Računaš istih Θ(n) koraka uz Θ(1) dodatnog prostora. Kod zadataka koji traže rekonstrukciju zadrži odluke ili tablicu za povratak.')}`),
      topic('Udaljenost uređivanja i duljina poravnanja', 'Edit distance and string alignment', '15–34',
        'Pri povratku zbroji vrijednost prethodnika i cijenu poteza. Ako dobiješ trenutačnu ćeliju, taj je korak dio optimalnog poravnanja.', `
        <p>E(i,j) je udaljenost prefiksa A i B duljina i i j. U red za prazan A upiši E(0,j) = j. U stupac za prazan B upiši E(i,0) = i. Svaka radnja stoji 1, a podudaranje 0.</p>
        ${equation('E(i,j) = min{ E(i−1,j)+1, E(i,j−1)+1, E(i−1,j−1)+[', subscript('a', 'i'), '≠', subscript('b', 'j'), '] }')}
        ${worked('Udaljenost uređivanja', [
          'U E(1,1) uzmi dijagonalu bez troška jer A = A. Zato je vrijednost 0. U E(1,2) i E(2,1) dodavanje ili brisanje košta 1.',
          'E(2,2) = min{1+1, 1+1, 0+1} = 1. Dijagonalni korak zamjenjuje B slovom C.',
          'Put (2,2) → (1,1) → (0,0) ima 2 koraka. Udaljenost je <strong>1</strong>, a poravnanje AB / AC ima <strong>2 stupca</strong>.'
        ], { lab: "edit" })}
        <p>Pri povratku smiješ ići samo prema prethodniku koji s cijenom poteza daje trenutačni minimum. Ako postoji izjednačenje, slijedi prioritet iz pitanja. Ako se traži broj optimalnih poravnanja, zbroji brojeve načina samo iz svih optimalnih prethodnika, uz 1 na rubovima. Vrijeme je Θ(mn), odnosno Θ(n²) kad oba stringa imaju duljine Θ(n).</p>
        ${fast('Kad traže samo duljinu poravnanja, broji povratne korake bez ispisivanja stringova. Svaki korak daje stupac, uključujući dijagonalu bez troška. Za samu udaljenost u implementaciji dovoljna su dva retka.')}`),
      topic('Najdulji zajednički podniz (NZP)', 'Longest common subsequence (LCS)', '36–52',
        'U tablici broji znakove, a pri povratku ih zapisuj samo kad se poklapaju. Na kraju okreni zapis da dobiješ podniz.', `
        <p>Podniz zadržava redoslijed, pa se znakovi smiju preskakati. U c(i,j) spremi duljinu NZP-a prefiksa. Rubovi su 0. Za jednake završne znakove uzmi dijagonalu + 1. Za različite uzmi veći od rezultata gore i lijevo.</p>
        ${worked('Najdulji zajednički podniz', [
          'Oba stringa počinju s A, pa prvi jednaki par daje c(1,1) = 1.',
          'Zajednički A pa C daje 2 kod odgovarajućih prefiksa. A pa B također daje 2.',
          'Zadnji znakovi C i B su različiti, pa u završnoj ćeliji uzmeš max(2,2) = 2. Povrat kroz prvu mogućnost daje AC, kroz drugu AB.'
        ], { lab: "lcs" })}
        <p>Pri povratku zapiši znak samo pri poklapanju pa okreni dobiveni redoslijed. Broj putova kroz tablicu ne mora biti broj različitih NZP-ova. Vrijeme je Θ(mn).</p>
        ${fast('Ako se u uređivanju smije samo dodavati i brisati, zadrži NZP duljine c i upotrijebi m+n−2c. Kad zamjena košta 1, izračunaj E tablicu.')}`),
      topic('Optimalno zagrađivanje produkta matrica', 'Matrix chain multiplication', '55–81',
        'Za tri matrice napiši samo dvije pozicije zagrade. U drugom množenju koristi dimenzije dobivenog produkta.', `
        <p>A<sub>i</sub> ima dimenzije p<sub>i−1</sub> × p<sub>i</sub>. U m[i,j] ide najmanja cijena, u s[i,j] vrijedi spremiti mjesto podjele k. Kreni od m[i,i] = 0 i puni lance rastuće duljine.</p>
        ${equation('m[i,j] =', subscript('min', 'i≤k<j'), '{ m[i,k] + m[k+1,j] +', subscript('p', 'i−1'), '·', subscript('p', 'k'), '·', subscript('p', 'j'), ' }')}
        ${worked('Zagrađivanje produkta matrica', [
          'm[1,2] = 3·1·2 = 6 i m[2,3] = 1·2·1 = 2.',
          'Za k = 1 cijena je 0 + 2 + 3·1·1 = 5. Za k = 2 je 6 + 0 + 3·2·1 = 12.',
          'Minimum je <strong>5</strong>, s[1,3] = 1, pa je rješenje <strong>A₁(A₂A₃)</strong>.'
        ], { task: "Odredi optimalno zagrađivanje i broj skalarnih množenja za p = [3, 1, 2, 1]." })}
        ${fast('Za tri matrice napiši samo dvije moguće podjele. Za četiri ili više popuni trokut m po dijagonalama i uz svaku vrijednost dopiši k. Pretraživanje svih zagrada brzo raste, a tablični postupak traje Θ(n³) uz Θ(n²) prostora.')}`),
      topic('Dodatni zadaci · rešetka, uzastopni zbroj i rastući podniz', 'Grid paths, maximum subarray and longest increasing subsequence (LIS)', '83–85',
        'Za uzastopni zbroj na svakom mjestu usporedi nastavak starog intervala s novim početkom. Zatim uzmi najveću vrijednost među svim završecima.', `
        <ul>
          <li><strong>Rešetka.</strong> Počni s D(0,0) = 1 i u svako polje upiši zbroj stanja iznad i lijevo.</li>
          <li><strong>Uzastopni zbroj.</strong> Za neprazan interval koji završava na i usporedi novi početak A<sub>i</sub> s nastavkom M(i−1)+A<sub>i</sub>.</li>
          <li><strong>Strogo rastući podniz.</strong> Za L(i) dodaj 1 najboljem prethodnom L(j) za koji je j &lt; i i A<sub>j</sub> &lt; A<sub>i</sub>. Ako ga nema, L(i) = 1.</li>
        </ul>
        ${worked('Broj putova kroz rešetku', [
          'Mreža 3 × 3 čvorišta traži točno 2 koraka desno i 2 dolje.',
          'Odaberi položaje dvaju koraka dolje među četirima koracima.' + equation('C(4,2) =', fraction('4·3', '2·1'), '= 6')
        ], { task: 'Koliko je najkraćih putova od gornjeg lijevog do donjeg desnog čvorišta u mreži 3 × 3 bez prepreka?' })}
        ${worked('Najveći uzastopni zbroj', [
          'Počni s M(1) = −2. Na 3 započni novi interval, jer je 3 &gt; −2 + 3.',
          'Nastavi do −1, pa do 4. Stanja su 2 i 6. Zadnji −5 spušta zadnje stanje na 1.',
          'Najveće stanje je <strong>6</strong>, na intervalu [3, −1, 4].'
        ], { task: 'Nađi neprazan uzastopni interval najvećeg zbroja u [−2, 3, −1, 4, −5].' })}
        ${worked('Strogo rastući podniz', [
          'Za prva dva člana 3 i 1 vrijedi L(1) = L(2) = 1. Član 2 može nastaviti samo podniz koji završava na 1, pa je L(3) = 2.',
          'I 5 i 4 mogu nastaviti podniz [1, 2], pa su L(4) = L(5) = 3.',
          'Maksimum je <strong>3</strong>. Jedan najdulji podniz je [1, 2, 4].'
        ], { task: 'Odredi duljinu najduljeg strogo rastućeg podniza u [3, 1, 2, 5, 4].' })}
        ${fast('Za rešetku bez prepreka i sa samo dva smjera koristi kombinacije. Za duljinu strogo rastućeg podniza, kad način nije zadan, vodi najmanji završetak za svaku duljinu. U [3, 1, 2, 5, 4] polje se mijenja [3] → [1] → [1,2] → [1,2,5] → [1,2,4]. Zamijeni prvi završetak ≥ novom broju ili ga dodaj na kraj. Binarno traženje daje O(n log n). Za konkretan niz spremi prethodnike ili koristi DP.')}`)
    ]
  },
  P05: {
    englishTitle: 'Greedy Algorithms',
    intro: 'Pohlepni algoritam radi jedan lokalni izbor po koraku. U zadatku prvo prepoznaj koji se cilj optimizira i smiješ li dijeliti predmete. Pravilo koje radi za jednu varijantu lako pogriješi u drugoj.',
    topics: [
      topic('Izbor aktivnosti', 'Activity selection', '5–17',
        'Sortiraj po završetku. Poslije svakog odabira zapamti samo njegov završetak i usporedi s početkom sljedeće aktivnosti.', `
        <p>Za najveći broj aktivnosti bez preklapanja sortiraj po završetku f<sub>i</sub>. Odaberi najranije završenu kompatibilnu aktivnost, uz s<sub>i</sub> ≥ f<sub>zadnje</sub> ako je dodir granica dopušten. Za dokaz zamijeni prvu aktivnost u optimalnom rasporedu ranijim završetkom. Ostatak rasporeda i dalje stane.</p>
        ${worked('Izbor aktivnosti', [
          'Po završetku ide A, C, B, D. Uzmi A s f = 3.',
          'C počinje u 3 pa je uzmi. B počinje u 2 pa je preskoči.',
          'D počinje u 4, kad C završava. Raspored <strong>A, C, D</strong> ima 3 aktivnosti.'
        ], { task: "Odaberi najviše aktivnosti bez preklapanja. A = (1,3), B = (2,5), C = (3,4), D = (4,6)." })}
        ${fast('Na papiru vodi jedan broj, završetak zadnje uzete aktivnosti. Ako je ulaz već sortiran po završetku, dovoljan je jedan prolaz. Za zadatak s profitom po aktivnosti ovo pravilo samo po sebi ne dokazuje optimalnost.')}`),
      topic('Huffmanov kod i postotak kompresije', 'Huffman coding and compression savings', '19–30',
        'Za ukupan broj bitova zbroji težine svih spajanja. Svako spajanje produljuje kod svih listova ispod njega za jedan bit.', `
        <p>Dva čvora najmanjih frekvencija spoji u roditelja, a zbroj vrati među preostale težine. Ponavljaj do jednog korijena. Kod čitaš od korijena prema listu, primjerice lijevo 0 i desno 1. Duljina koda δ<sub>i</sub> jednaka je dubini lista.</p>
        ${equation('C =', sum('i=1', 'n'), subscript('f', 'i'), '·', subscript('δ', 'i'))}
        <p>Za apsolutne frekvencije C je ukupan broj bitova. Za vjerojatnosti C je prosječan broj bitova po znaku. Udio izvorne veličine dobiješ kad podijeliš kodiranu veličinu s izvornom.</p>
        ${worked('Huffmanov kod', [
          'Spoji 5+7 = 12. Ostaju 10 i 12, pa ih spoji u 22.',
          'Zbroj težina spajanja je 12+22 = <strong>34 bita</strong>.',
          'Provjera po kodovima C=0, A=10, B=11 daje 10·1 + 5·2 + 7·2 = 34 bita.'
        ], { lab: "huffman" })}
        ${fast('Ako traže samo cijenu, zbrajaj težine spajanja. Svako spajanje produljuje kod svih listova ispod njega za jedan bit. Izjednačenja mogu promijeniti kodove, dok optimalna cijena ostaje ista.')}
        ${worked('Huffman · jednako česti znakovi', [
          'Stavi 10 jedinica. Dobiješ pet spajanja težine 2, zatim dva težine 4, jedno 6 i na kraju 10.',
          'Zbroj je 5·2 + 2·4 + 6 + 10 = 34, dakle 3,4 bita po znaku.',
          'Kodirani sadržaj zauzima 3,4/8 = <strong>42,5 %</strong> izvorne veličine. Smanjenje iznosi <strong>57,5 %</strong> ako zanemarimo zaglavlje i dopunu do bajta.'
        ], { lab: "huffmanEqual" })}`),
      topic('Ruksak 0–1 i razlomački ruksak', '0–1 knapsack and fractional knapsack', '32–57',
        'Smiješ li uzeti pola predmeta? Tada poredaj omjere vrijednost/masa. Ako moraš uzeti cijeli predmet, usporedi ga s preskakanjem u DP tablici.', `
        <p>Za cijele predmete V(i,j) znači najbolju vrijednost iz prvih i predmeta uz kapacitet j. Rubovi su 0. Ako je j &lt; w<sub>i</sub>, prepiši V(i−1,j). Inače usporedi V(i−1,j) i V(i−1,j−w<sub>i</sub>)+v<sub>i</sub>. U oba slučaja koristi prethodni redak kako bi predmet mogao ući najviše jednom.</p>
        ${worked('Ruksak 0–1', [
          'Uz prva dva predmeta V(2,6) = 8. Uz kapacitet 2 možeš uzeti samo prvi, pa V(2,2) = 1.',
          'Za treći usporedi preskok 8 i uzimanje 8+V(2,2) = 9.',
          'Uzmi predmete 1 i 3. Masa je 6, a vrijednost <strong>9</strong>.'
        ], { task: "Za W = 6 i predmete (masa, vrijednost) (2,1), (3,7), (4,8) odredi najveću vrijednost ruksaka 0–1." })}
        <p>U razlomačkom ruksaku možeš uzeti dio predmeta. Sortiraj predmete po vrijednosti po jedinici mase. Zamjena iste mase u korist većeg omjera čuva kapacitet i povećava vrijednost.</p>
        ${equation(subscript('r', 'i'), '=', fraction(subscript('v', 'i'), subscript('w', 'i')))}
        ${worked('Razlomački ruksak', [
          'Poredaj predmete po vrijednosti po jedinici mase.' + equation(fraction(10, 2), '= 5,', fraction(9, 3), '= 3,', fraction(8, 4), '= 2'),
          'Prva dva predmeta zauzmu 2 + 3 = 5 jedinica mase. Ostaje 1 jedinica kapaciteta, što je četvrtina trećeg predmeta.',
          'Zbroji vrijednosti cijelih predmeta i odabranog udjela.' + equation('10 + 9 +', fraction(1, 4), '· 8 = 21')
        ], { task: 'Za W = 6 i parove (masa, vrijednost) (2,10), (3,9), (4,8) odredi optimalnu vrijednost razlomačkog ruksaka.' })}
        ${fast('Za 0–1 s dva ili tri predmeta možeš usporediti sve skupove koji stanu ako zadatak traži samo optimum. Kad traži tablicu, koristi V(i,j). Ako u implementaciji traži samo vrijednost, jednodimenzionalni DP prolazi kapacitetom od W prema w<sub>i</sub>.')}`),
      topic('Problem restorana', 'Restaurant placement problem', '58–60',
        'Kad odabereš lokaciju i, susjedna i−1 otpada. Zato zaradu dodaj najboljem rješenju do i−2, pa usporedi s preskakanjem lokacije i.', `
        <p>Ako su lokacije udaljene 1 km, a dva restorana moraju biti razmaknuta barem 2 km, susjedne lokacije su nespojive. U M(i) spremi najbolji profit do i. Usporedi M(i−1) pri preskoku i p<sub>i</sub>+M(i−2) pri odabiru, s M(0)=0 i M(1)=p₁ za pozitivne profite.</p>
        ${worked('Problem restorana', [
          'M(1)=4 i M(2)=max(4,5)=5.',
          'M(3)=max(5,4+4)=8. M(4)=max(8,5+7)=12.',
          'Na 4 je pobijedilo uzimanje, pa se vrati na 2. I ondje pobjeđuje uzimanje. Lokacije 2 i 4 daju <strong>12</strong>.'
        ], { task: "Za profite [4, 5, 4, 7] odaberi lokacije najvećeg ukupnog profita uz najmanje 2 km između restorana. Lokacije su udaljene po 1 km." })}`)
    ]
  },
  P06: {
    englishTitle: 'Amortized Analysis',
    intro: 'Amortizirana analiza ograničava cijenu cijelog slijeda operacija. Pojedina operacija može biti skupa, ali moraš objasniti koliko se puta takav trošak zaista pojavi.',
    topics: [
      topic('Agregatno brojanje · stog, brojač i STACKCOPY', 'Aggregate analysis of stacks and binary counters', '4–16, 24',
        'Pri brojanju od nule, bit s indeksom i mijenja se jednom po svakih 2ⁱ inkremenata. Za n koraka prebroji pune blokove veličine 2ⁱ.', `
        <p>Na praznom stogu svaki se element jednom doda i najviše jednom ukloni. Ako ima p operacija PUSH i q stvarnih uklanjanja, q ≤ p pa je trošak p+q ≤ 2p ≤ 2n. MULTIPOP(k) iz stoga visine s radi min(k,s) uklanjanja. Ako se radi kopija stoga kapaciteta k svakih k operacija, dodatni rad je najviše k⌊n/k⌋ ≤ n.</p>
        ${worked('Inkrementi binarnog brojača', [
          '000 → 001 → 010 → 011 → 100. Po inkrementima to je 1, 2, 1 i 3 inverzije.',
          'Po bitovima računaj ⌊4/1⌋ + ⌊4/2⌋ + ⌊4/4⌋ = 4+2+1 = <strong>7</strong>.',
          'Općenito je bit i promijenjen ⌊n/2<sup>i</sup>⌋ puta od početnih nula. Geometrijski zbroj daje ukupno manje od 2n, odnosno O(1) amortizirano.'
        ], { lab: "counter" })}
        ${fast('Za zbroj inverzija kroz n inkremenata od 0 broji po bitovima ako ti n prelazi nekoliko koraka. Za jednu konkretnu promjenu pročitaj koliko završnih jedinica prelazi u nule i provjeri ima li bit koji prelazi u jedinicu.')}`),
      topic('Računovodstvena metoda i metoda potencijala', 'Accounting and potential methods', '17–35',
        'Uvijek napiši potencijal poslije minus potencijal prije. Pad potencijala pokriva dio stvarnog troška, baš kao trošenje spremljenog kredita.', `
        <p>Računovodstveno unaprijed naplati višak i pokaži da kredit nije negativan ni u jednom trenutku. Kod stoga naplati PUSH = 2, POP i MULTIPOP = 0. Jedna jedinica ostaje na elementu za njegovo uklanjanje. Kod brojača naplati 2 za prijelaz 0→1 i potroši kredit pri 1→0.</p>
        ${equation(subscript('a', 'i'), '=', subscript('c', 'i'), '+ Φ(', subscript('D', 'i'), ') − Φ(', subscript('D', 'i−1'), ')')}
        <p>U zbroju se unutarnje razlike ponište, pa ostaje Σa = Σc + Φ<sub>n</sub> − Φ₀. Za prazan početak uzmi Φ₀ = 0 i dokaži Φ ≥ 0. Za stog koristi Φ = broj elemenata, za brojač Φ = broj jedinica.</p>
        ${worked('Potencijal binarnog brojača', [
          'Stvarna cijena je c = 3. Dvije jedinice postanu nule, jedna nula postane jedinica.',
          'Potencijal se mijenja s 2 na 1, pa je ΔΦ = −1.',
          'Amortizirana cijena je a = 3 − 1 = <strong>2</strong>.'
        ], { task: "Za inkrement 011 → 100 izračunaj stvarni i amortizirani trošak, uz Φ = broj jedinica." })}
        ${fast('Za brojač se 1→0 poništava između stvarnog troška i pada potencijala. Preostaje a = 2·broj prijelaza 0→1. Ako brojač prelije, taj broj iznosi 0.')}`),
      topic('Dinamička tablica sa širenjem i skupljanjem', 'Dynamic table expansion and contraction', '37–63',
        'Kad tablicu tek popuniš, zapisuješ jedan element. Kopiranje nastaje pri prvom sljedećem umetanju u već punu tablicu.', `
        <p>Broj elemenata je num, kapacitet je size. Faktor popunjenosti prikazuje koji je dio kapaciteta zauzet. Širiš kad je tablica puna prije INSERT-a. Pri širenju kopiraš stare elemente i dodaješ novi.</p>
        ${equation('α =', fraction('num', 'size'))}
        <p>Kod samih umetanja zbroji n osnovnih upisa i geometrijski zbroj kopiranja. Ukupni trošak je manji od 3n.</p>
        <p>Kod brisanja prag skupljanja ${notation(fraction(1, 4))} ostavlja razmak do praga širenja. U primjeru sa slajdova provjeri ga prije DELETE-a. Pri skupljanju kopiraš preostale elemente. Potencijal provjeri za stanje prije i poslije operacije.</p>
        ${table(['Popunjenost', 'Potencijal Φ'], [
          [notation('α ≥', fraction(1, 2)), notation('2·num − size')],
          [notation('α <', fraction(1, 2)), notation(fraction('size', 2), '− num')]
        ], 'Potencijal tablice s umetanjem i brisanjem')}
        ${worked('Proširenje i skupljanje tablice', [
          'INSERT iz (8,8) u (9,16): c = 8+1, Φ prije = 8, Φ poslije = 2. Dakle a = 9+2−8 = <strong>3</strong>.',
          'DELETE iz (4,16), uz prag 1/4 prije brisanja: poslije je (3,8), c = 1+3. Φ prije = 8−4 = 4, Φ poslije = 4−3 = 1. Dakle a = 4+1−4 = <strong>1</strong>.',
          'Ako je u zadatku prag 1/4 poslije brisanja, primjer je (5,16) → (4,8). Tada su c=5, Φ prije=3, Φ poslije=0, pa a=<strong>2</strong>.'
        ], { task: "Izračunaj amortizirani trošak INSERT-a iz (8,8) i DELETE-a iz (4,16). Par označava (num,size). Za DELETE provjeri prag 1/4 prije brisanja." })}
        ${fast('Za složenost slijeda samih INSERT-a dovoljno je napisati n osnovnih umetanja plus geometrijski zbroj kopiranja. Za konkretnu amortiziranu cijenu napravi tablicu sa stanjem prije i poslije, stvarnim troškom i razlikom potencijala.')}`),
      topic('Dodatni zadatak · DODAJ i UMANJI', 'Amortized cost of add and decrement operations', '64–67',
        'Pri UMANJI pogledaj koliko je zapisa posjećeno. Vrijednost svakog padne za 1, pa pad potencijala pokriva trošak obilaska.', `
        <p>DODAJ stvara čvor vrijednosti 2. UMANJI prolazi listom, umanjuje svaki čvor i briše nule. Svaki umetnuti čvor obrađuješ najviše dvaput, pa svih n poziva ukupno košta O(n).</p>
        ${worked('Potencijal operacija DODAJ i UMANJI', [
          'Dva dodavanja daju stanja [] → [2] → [2,2]. Potencijali su 0, 2 i 4. Svako dodavanje ima a = 1+2 = 3.',
          'Dva umanjenja daju [2,2] → [1,1] → []. Svako posjeti dva čvora i smanji Φ za 2, pa je a = 2−2 = 0 ako brisanje ulazi u cijenu posjeta.',
          'Ukupno c = 1+1+2+2 = 6 i a = 3+3+0+0 = 6. Ako pitanje naplaćuje i zasebno brisanje, uračunaj ga u c i ne prenosi vrijednost a = 0 bez provjere.'
        ], { task: "Od prazne liste izvrši DODAJ, DODAJ, UMANJI, UMANJI. Koristi Φ jednako zbroju vrijednosti u listi." })}`)
    ]
  }
};

