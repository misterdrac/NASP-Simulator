import { equation as displayMath, fraction, notation, power, subscript } from './math-html.mjs';

const math = expression => '<span class="math">' + expression + '</span>';
const equation = expression => '<span class="proof-equation">' + math(expression) + '</span>';

function proof(id, lecture, title, reference, method, prompt, steps, criteria, mistake, supplement = false) {
  return { id, lecture, title, reference, method, prompt, steps, criteria, mistake, supplement,
    fields: [{ type: 'text', label: 'Dein Beweis' }], maxPoints: 2 };
}

export function proofWeights(maxPoints = 2) {
  const full = Math.round(maxPoints * 100);
  const first = Math.floor(full / 4);
  const second = Math.floor((full + 2) / 4);
  return [first / 100, second / 100, (full - first - second) / 100];
}
export const proofs = [
  proof('theta-constants', 'P01', 'Formaler Beweis der Θ-Notation', 'Sammlung, P01.1 · S. 21–39',
    'Definition und Wahl der Konstanten',
    'Beweise anhand der Definition, dass ' + math('f(n) = 3n² + 7n + 2 ∈ Θ(n²)') + '. Gib beide Konstanten und die Schwelle an.',
    [
      'Wir suchen ' + math('c₁, c₂ > 0') + ' und ' + math('n₀') + ', sodass ' + math('0 ≤ c₁n² ≤ f(n) ≤ c₂n²') + ' für jedes ' + math('n ≥ n₀') + ' gilt.',
      'Für jedes ' + math('n ≥ 1') + ' sind alle Terme nichtnegativ, also gilt ' + math('3n² ≤ f(n)') + '.',
      'Für ' + math('n ≥ 1') + ' gilt ' + math('n ≤ n²') + ' und ' + math('1 ≤ n²') + '. Daher ' + equation('3n² + 7n + 2 ≤ 3n² + 7n² + 2n² = 12n².'),
      'Wähle ' + math('c₁ = 3, c₂ = 12, n₀ = 1') + ' und wende die Definition der Θ-Notation an.'
    ], ['Die Bedingung mit beiden positiven Faktoren und der Schwelle ist aufgeschrieben.', 'Die untere Schranke ist begründet.', 'Die obere Schranke ist begründet, gültige Konstanten sind angegeben und der Schluss ist gezogen.'],
    'Für Θ braucht man beide Ungleichungen. Die Konstanten dürfen auch anders gewählt werden, wenn die Ungleichungen für jedes n ab der gewählten Schwelle gelten.'),
  proof('little-o-limit', 'P01', 'Strikte Schranke aus dem Grenzwert des Quotienten', 'Sammlung, P01.2 · S. 31–42',
    'Grenzwert und Definition von klein-o',
    'Beweise, dass ' + math('n log₂ n ∈ o(n²)') + '. Verknüpfe den erhaltenen Grenzwert mit der Definition von klein-o.',
    [
      'Für ' + math('n ≥ 2') + ' sind beide Funktionen nichtnegativ und der Nenner ist positiv.' + displayMath(
        fraction(['n·', subscript('log', 2), 'n'], power('n', 2)), '=', fraction([subscript('log', 2), 'n'], 'n')),
      'Betrachte die reelle Variable ' + math('x → ∞') + '. Zähler und Nenner streben gegen unendlich. Wende die Regel von L’Hôpital an.'
        + displayMath(subscript('lim', 'x→∞'), fraction('ln(x)', 'x·ln(2)'), '=', subscript('lim', 'x→∞'), fraction(1, 'x·ln(2)'), '= 0'),
      'Derselbe Grenzwert gilt daher auch über den natürlichen Zahlen. Für jedes ' + math('c > 0') + ' gibt es ein ' + math('n₀') + ', sodass der Quotient für ' + math('n ≥ n₀') + ' kleiner als c ist. Multipliziere mit ' + math('n²') + ' und schließe ' + math('n log₂ n ∈ o(n²)') + '.'
    ], ['Der Quotient ist auf log₂ n/n reduziert.', 'Der Grenzwert 0 ist mit einem gültigen Verfahren hergeleitet.', 'Der Grenzwert ist mit der Bedingung für jede positive Konstante c verknüpft.'],
    'Für O genügt eine einzige Wahl von c, aber der Beweis für o muss für jede positive Konstante c gelten.'),
  proof('recurrence-induction', 'P02', 'Exakte Rekursion durch vollständige Induktion', 'Sammlung, P02.1 · Beispiel P02/29',
    'IA, IV, IS über Zweierpotenzen',
    'Sei ' + math('f(1)=1') + ' und ' + math('f(n)=2f(n/2)+1') + ' für Zweierpotenzen ' + math('n ≥ 2') + '. Beweise, dass ' + math('f(n)=2n−1') + '.',
    [
      '<strong>IA.</strong> Für ' + math('n=1') + ' ist die rechte Seite ' + math('2·1−1=1=f(1)') + '.',
      '<strong>IV.</strong> Nimm an, die Aussage gilt für alle kleineren Zweierpotenzen. Für ' + math('n ≥ 2') + ' gehört das Argument ' + math('n/2') + ' zu diesem Bereich.',
      '<strong>IS.</strong> Verwende die Rekursion und die IV.' + displayMath('f(n) = 2[2·', fraction('n', 2), '−1] + 1 = 2(n−1) + 1 = 2n−1'),
      'Durch vollständige Induktion gilt die Aussage für jedes ' + math('n=2<sup>k</sup>, k≥0') + '.'
    ], ['Der Induktionsanfang n=1 ist geprüft.', 'Die IV wird auf das kleinere Argument n/2 aus demselben Bereich angewendet.', 'Einsetzen, Vereinfachen und der abschließende Schluss sind gezeigt.'],
    'Der Bereich „Zweierpotenzen“ stellt sicher, dass jedes rekursive Argument genau bis zum Anfang gelangt.'),
  proof('recurrence-log-bound', 'P02', 'Induktive obere Schranke O(log n)', 'Sammlung, P02.1 · S. 4–31',
    'Substitution mit expliziter Konstante',
    'Beweise für ' + math('T(1)=1') + ' und ' + math('T(n)=T(n/2)+1') + ' auf Zweierpotenzen, dass ' + math('T(n) ≤ 2 log₂ n') + ' für ' + math('n ≥ 2') + '.',
    [
      '<strong>IA.</strong> ' + math('T(2)=T(1)+1=2=2 log₂ 2') + '.',
      '<strong>IV.</strong> Nimm die Schranke für alle kleineren Zweierpotenzen von mindestens 2 an. Für ' + math('n≥4') + ' umfasst das ' + math('n/2') + '.',
      '<strong>IS.</strong> ' + equation('T(n) ≤ 2log₂(n/2)+1 = 2log₂ n−1 ≤ 2log₂ n.'),
      'Mit der Schwelle ' + math('n₀=2') + ' und der Konstanten ' + math('c=2') + ' erhalten wir ' + math('T(n)∈O(log₂ n)') + ' auf dem gegebenen Bereich.'
    ], ['Der Anfang ist n=2 und T(2)=2.', 'Die IV gilt bei n/2 für n≥4.', 'Der Logarithmus ist zerlegt und die gewählten c und n₀ sind begründet.'],
    'Der Anfang n=1 erfüllt diese Ungleichung nicht, da T(1)=1, aber log₂ 1=0.'),
  proof('annihilator', 'P03', 'Annihilator und Überprüfung einer inhomogenen Rekursion', 'Sammlung, P03.1–P03.2 · S. 8–25, 34–71',
    'Shift-Operator und doppelte Nullstelle',
    'Leite die geschlossene Form für ' + math('T(0)=1, T(n)=3T(n−1)+3<sup>n</sup>') + ' für ' + math('n≥1') + ' her und überprüfe sie.',
    [
      'Der Operator ' + math('L') + ' verschiebt die Folge nach vorn. Für den homogenen Teil gilt ' + math('Q(L)=L−3') + ', und der geometrische Term wird ebenfalls von ' + math('A(L)=L−3') + ' annulliert.',
      'Der Gesamtoperator ist ' + math('(L−3)²') + '. Die doppelte Nullstelle 3 liefert ' + math('T(n)=(c₁n+c₂)3<sup>n</sup>') + '.',
      'Aus ' + math('T(0)=1') + ' folgt ' + math('c₂=1') + '. Aus der gegebenen Rekursion ist ' + math('T(1)=3·1+3=6=3(c₁+1)') + ', also ' + math('c₁=1') + '.',
      'Überprüfe die ursprüngliche Relation für ' + math('n≥1') + '.' + equation('3·n·3<sup>n−1</sup>+3<sup>n</sup>=(n+1)3<sup>n</sup>.') + 'Anfang und Relation sind erfüllt, und die Relation bestimmt jedes folgende Glied eindeutig.'
    ], ['Beide Faktoren L−3 sind bestimmt.', 'Die Form für die doppelte Nullstelle und die Konstanten sind aus den Bedingungen hergeleitet.', 'Die ursprüngliche Relation und der Anfang sind durch Einsetzen überprüft.'],
    'T(1) muss aus der ursprünglichen Rekursion berechnet werden. Du kannst es nicht frei als neuen Anfang vorgeben.'),
  proof('lcs-correctness', 'P04', 'Korrektheit der Rekursion für die längste gemeinsame Teilfolge', 'Sammlung, P04.3 · S. 36–52',
    'Optimale Unterstruktur mit zwei Fällen',
    'Begründe die Formel für ' + math('c(i,j)') + ', die Länge der längsten gemeinsamen Teilfolge der Präfixe ' + math('Y[1..i]') + ' und ' + math('X[1..j]') + '.',
    [
      'Ist ein Präfix leer, hat die längste gemeinsame Teilfolge die Länge 0. Das ergibt den Anfang ' + math('c(0,j)=c(i,0)=0') + '.',
      'Sind die letzten Zeichen gleich, können wir eine optimale Teilfolge in beiden Präfixen mit diesem Zeichen enden lassen. Endet sie mit einem anderen Zeichen, können wir das gemeinsame Zeichen anhängen und erhalten eine längere Teilfolge. Endet sie bereits damit, können ihre letzten Vorkommen an den Enden der Präfixe zugeordnet werden.',
      'Das Entfernen dieses letzten Zeichens hinterlässt eine gemeinsame Teilfolge der kürzeren Präfixe. Umgekehrt lässt sich deren längste Teilfolge um das gemeinsame Zeichen verlängern.' + equation('c(i,j)=c(i−1,j−1)+1.'),
      'Sind die letzten Zeichen verschieden, bleibt mindestens ein Ende ungenutzt. Beide Teilprobleme liefern zulässige Teilfolgen, also nehmen wir die größere.' + equation('c(i,j)=max(c(i−1,j), c(i,j−1)).')
    ], ['Die Bedeutung einer Zelle und der Randwerte ist definiert.', 'Der Fall gleicher Zeichen ist in beiden Richtungen erklärt.', 'Es ist erklärt, warum wir bei verschiedenen Zeichen das Maximum nehmen.'],
    'Eine Teilfolge darf Zeichen überspringen. Bei verschiedenen Zeichen müssen beide kürzeren Präfixe betrachtet werden.'),
  proof('matrix-split', 'P04', 'Korrektheit der Rekursion für die Klammerung von Matrizenketten', 'Sammlung, P04.4 · S. 55–81',
    'Optimale Unterstruktur über die letzte Multiplikation',
    'Die Matrix ' + math('Aᵢ') + ' habe die Dimensionen ' + math('pᵢ₋₁ × pᵢ') + '. Leite die Rekursion für die minimale Anzahl skalarer Multiplikationen des Produkts ' + math('Aᵢ…Aⱼ') + ' her.',
    [
      'Sei ' + math('m(i,j)') + ' die minimale Anzahl skalarer Multiplikationen. Für eine einzelne Matrix ist ' + math('m(i,i)=0') + '.',
      'Die letzte Multiplikation teilt die Kette in die Teilketten ' + math('Aᵢ…Aₖ') + ' und ' + math('Aₖ₊₁…Aⱼ') + ' für ein ' + math('i≤k<j') + '. Ist eine Teilkette in der optimalen Lösung nicht mit minimalen Kosten berechnet, ersetze ihre Klammerung durch eine bessere. Die Enddimensionen bleiben gleich.',
      'Die Ergebnisse der Teilketten haben die Dimensionen ' + math('pᵢ₋₁×pₖ') + ' und ' + math('pₖ×pⱼ') + ', also kostet die letzte Multiplikation ' + math('pᵢ₋₁pₖpⱼ') + '.',
      'Jeder solche Schnitt liefert eine zulässige Klammerung, und eine davon ist optimal.' + equation('m(i,j)=min<sub>i≤k&lt;j</sub> {m(i,k)+m(k+1,j)+pᵢ₋₁pₖpⱼ}.')
    ], ['Der Zustand m(i,j) und der Anfang sind definiert.', 'Es ist gezeigt, warum beide Teilketten optimal gelöst werden müssen.', 'Die Kosten der letzten Multiplikation und der Bereich des Minimums sind korrekt hergeleitet.'],
    'Die letzte Multiplikation kostet pᵢ₋₁pₖpⱼ. Die innere Dimension hängt vom Schnitt k ab.'),
  proof('activity-exchange', 'P05', 'Optimalität der Aktivitätenwahl nach Endzeit', 'Sammlung, P05.1 · S. 5–17',
    'Austauschargument und dasselbe Teilproblem',
    'Beweise, dass die Wahl der kompatiblen Aktivität mit der frühesten Endzeit die größtmögliche Anzahl an Aktivitäten liefert. Es gilt ' + math('sⱼ≥fᵢ') + ' für benachbarte Aktivitäten im Plan.',
    [
      'Sei ' + math('a₁') + ' die Aktivität mit der kleinsten Endzeit und ' + math('aₖ') + ' die erste Aktivität in einem beliebigen optimalen Plan. Sind sie gleich, ist die erste Wahl bereits optimal.',
      'Unterscheiden sie sich, ersetze ' + math('aₖ') + ' durch ' + math('a₁') + '. Die nächste Aktivität beginnt bei ' + math('s≥fₖ≥f₁') + ', also bleibt der Plan kompatibel. Die Anzahl der Aktivitäten bleibt gleich.',
      'Die übrigen Aktivitäten mit ' + math('s≥f₁') + ' bilden dasselbe Problem. Lösen wir diesen Rest optimal, erhalten wir einen optimalen Gesamtplan. Wiederhole dasselbe Argument, bis der Rest leer ist.'
    ], ['Die gierige erste Wahl und die erste Wahl des optimalen Plans sind gewählt.', 'Der Austausch ist durch die Endzeit-Ungleichung begründet und erhält die Anzahl der Aktivitäten.', 'Die Wiederholung des Arguments auf dem kompatiblen Rest ist erklärt.'],
    'Die früheste Endzeit ist nicht die kürzeste Dauer. Ziel ist die größte Anzahl an Aktivitäten.'),
  proof('huffman-optimal', 'P05', 'Optimalität des Huffman-Verschmelzens', 'Sammlung, P05.2 · S. 19–30',
    'Blättertausch, Kontraktion und Induktion',
    'Beweise, dass in einem optimalen binären Präfixcode die beiden Zeichen mit den kleinsten Gewichten Geschwister in der größten Tiefe sein können. Erkläre, warum Huffman sie verschmelzen darf.',
    [
      'Nimm für mindestens zwei Zeichen einen optimalen vollen binären Codebaum. Innere Knoten mit einem Kind können ohne Kostenerhöhung entfernt werden. Das tiefste Blatt hat ein Geschwister in derselben Tiefe.',
      'Seien ' + math('x,y') + ' die beiden leichtesten Zeichen. Verschiebe sie durch Tausch mit schwereren oder gleich schweren Zeichen auf die tiefsten Geschwisterplätze. Für das leichtere Gewicht a, das schwerere b und die Tiefen ' + math('d≤D') + ' beträgt die Kostenänderung ' + math('(b−a)(d−D)≤0') + '. Daher kann der Baum auch nach den Tauschen optimal bleiben.',
      'Kontrahiere ' + math('x,y') + ' zu einem Blatt mit dem Gewicht ' + math('f(x)+f(y)') + '. Beim Wiederherstellen der Kinder steigen die Kosten genau um diese Summe. Ein besserer kontrahierter Baum ergäbe so einen besseren ursprünglichen Baum, was der Optimalität widerspricht.',
      'Induktion über die Anzahl der Zeichen mit einem Zeichen als Anfang rechtfertigt die Wiederholung des Verschmelzens.'
    ], ['Die tiefsten Geschwisterblätter sind begründet.', 'Der Tausch der leichtesten Blätter ist über gewichtete Tiefen begründet.', 'Die genaue Kostendifferenz bei der Kontraktion ist festgestellt und der Induktionsschluss ist hergeleitet.'],
    'Die bloße Beschreibung des Algorithmus ist kein Beweis. Zeige, warum Tausch und Problemverkleinerung die Optimalität erhalten.', true),
  proof('fractional-exchange', 'P05', 'Optimalität des gebrochenen Rucksacks', 'Sammlung, P05.4 · S. 48–57',
    'Austausch gleicher Masse',
    'Beweise, dass die Wahl der Gegenstände nach fallendem Verhältnis ' + math('rᵢ=vᵢ/wᵢ') + ' den Wert des gebrochenen Rucksacks maximiert. Nimm positive Gewichte und nichtnegative Werte an.',
    [
      'Sortiere die Gegenstände so, dass ' + math('r₁≥r₂≥…≥rₙ') + '. Nimm eine optimale Lösung, die am längsten mit der gierigen Reihenfolge übereinstimmt.',
      'Hat der erste abweichende Gegenstand i in der optimalen Lösung zu wenig Masse und nutzt sie einen Teil eines späteren Gegenstands j, verschiebe dieselbe Masse ' + math('Δ') + ' von j auf i. Der Wert ändert sich um ' + math('Δ(rᵢ−rⱼ)≥0') + ', und die Gesamtmasse bleibt gleich. Ist die Kapazität nicht ausgefüllt, kann die fehlende Masse zuerst direkt hinzugefügt werden.',
      'Wiederhole die Tausche, bis der Anteil von i der gierigen Wahl entspricht. Das ergibt eine optimale Lösung mit längerem gleichem Präfix, also war die Abweichung nicht nötig. Daher ist die gierige Reihenfolge optimal.'
    ], ['Die Verhältnisreihenfolge und der erste abweichende Gegenstand sind angegeben.', 'Der Austausch gleicher Masse erhält die Zulässigkeit und verringert den Wert nicht.', 'Der Schluss deckt weitere Gegenstände und nicht ausgefüllte Kapazität ab.'],
    'Das Argument tauscht einen beliebigen Teil der Masse aus. Deshalb lässt es sich nicht auf das 0–1-Problem übertragen.', true),
  proof('amortized-array', 'P06', 'Aggregatbeweis für die Verdopplung einer Tabelle', 'Sammlung, P06.5 · S. 37–48',
    'Geometrische Summe der Kopien',
    'Beweise, dass n aufeinanderfolgende Einfügungen in eine anfangs leere Tabelle insgesamt Θ(n) kosten. Die Anfangskapazität ist 1, eine volle Kapazität wird verdoppelt, und das Schreiben oder Kopieren eines Elements kostet 1.',
    [
      'Jede Einfügung schreibt ein neues Element. Die Grundkosten betragen n.',
      'Wenn die volle Kapazität ' + math('2ʲ') + ' wächst, kopieren wir ' + math('2ʲ') + ' alte Elemente. Die zuletzt kopierte Kapazität ' + math('2ᵏ') + ' ist echt kleiner als n, da das Wachstum erst bei einer weiteren Einfügung nötig wird.',
      'Gab es Kopiervorgänge, ist die Gesamtzahl der Kopien ' + math('1+2+…+2ᵏ=2<sup>k+1</sup>−1&lt;2n') + '. Gab es keine, ist die Summe 0.',
      'Daher gilt ' + math('n≤T(n)&lt;3n') + ' für ' + math('n≥1') + '. Insgesamt ist es Θ(n), also amortisiert Θ(1) pro Einfügung.'
    ], ['Die n neuen Schreibvorgänge sind eingerechnet.', 'Die Kopierkapazitäten sind mit Zweierpotenzen und einer Summe kleiner als 2n verknüpft.', 'Beide Schranken der Gesamtkosten und der amortisierte Schluss sind angegeben.'],
    'Bei der letzten Einfügung in eine Tabelle, die sich gerade füllt, gibt es noch kein Kopieren.'),
  proof('counter-potential', 'P06', 'Binärzähler mit der Potentialmethode', 'Sammlung, P06.2–P06.3 · S. 17–35',
    'Potentialänderung und Teleskopieren',
    'Beweise, dass bei einem Zähler, der bei null beginnt, ein Inkrement amortisiert höchstens 2 kostet, wenn jeder Bitwechsel einen Kostenpunkt kostet. Schließe den Überlauf ein.',
    [
      'Sei ' + math('Φ(Dᵢ)') + ' die Anzahl der Einsen nach dem i-ten Inkrement. Es gilt ' + math('Φ(D₀)=0') + ', und alle Potentiale sind nichtnegativ.',
      'Sei u die Anzahl der Wechsel 0→1 und v die Anzahl der Wechsel 1→0. Die tatsächlichen Kosten sind ' + math('cᵢ=u+v') + ' und ' + math('ΔΦ=u−v') + '.',
      'Die amortisierten Kosten sind ' + equation('aᵢ=cᵢ+ΔΦ=(u+v)+(u−v)=2u≤2.') + 'Ohne Überlauf ist u=1, bei Überlauf ist u=0.',
      'Durch Teleskopieren gilt ' + math('∑cᵢ=∑aᵢ−Φ(Dₙ)+Φ(D₀)≤2n') + '.'
    ], ['Ein nichtnegatives Potential und sein Anfangswert sind angegeben.', 'Die tatsächlichen Kosten und die Potentialänderung sind hergeleitet.', 'aᵢ≤2 ist gezeigt und das Teleskopieren angewendet.'],
    'Nimm immer „nachher − vorher“. Ein Inkrement kann viele Bits umkehren und trotzdem geringe amortisierte Kosten haben.'),
  proof('stack-accounting', 'P06', 'PUSH, POP und MULTIPOP mit der Buchungsmethode', 'Sammlung, P06.2 · S. 17–24',
    'Guthaben pro Element und Gültigkeit für jedes Präfix',
    'Beweise für einen anfangs leeren Stack, dass n Operationen PUSH, POP und MULTIPOP insgesamt O(n) kosten. Ein erfolgreiches Einfügen oder Entfernen eines Elements kostet 1.',
    [
      'Wir berechnen 2 für PUSH. Ein Punkt bezahlt sofort das Einfügen, einer bleibt als Guthaben auf diesem Element.',
      'Jedes POP verbraucht das Guthaben des entfernten Elements. Ein MULTIPOP, das r Elemente entfernt, verbraucht r ihrer Guthaben. Beide Operationen berechnen wir mit 0.',
      'Das Guthaben nach jedem Präfix entspricht der Anzahl der Elemente auf dem Stack und ist daher nichtnegativ. Die tatsächlichen Gesamtkosten betragen höchstens das insgesamt Berechnete, ' + math('2·#PUSH≤2n') + ', also O(n).'
    ], ['Die amortisierten Gebühren und der Ort des Guthabens sind angegeben.', 'Es ist erklärt, wie POP und MULTIPOP bezahlt werden.', 'Die Nichtnegativität für jedes Präfix ist mit der gesamten oberen Schranke verknüpft.'],
    'Es genügt nicht, das Guthaben nach der letzten Operation zu prüfen. Zeige, dass es nie negativ wird.'),
  proof('array-potential', 'P06', 'Kosten des Einfügens in eine Tabelle mit der Potentialmethode', 'Sammlung, P06.5 · S. 37–48',
    'Potential Φ = 2·num − size in drei Fällen',
    'Beweise, dass die amortisierten Kosten einer Einfügung höchstens 3 betragen, wenn eine volle Tabelle ihre Kapazität verdoppelt. Wir beginnen mit einer nicht allokierten Tabelle. Einfügen und Kopieren eines Elements kosten je 1.',
    [
      'Setze ' + math('Φ=2·num−size') + '. Für eine nicht allokierte Tabelle ist Φ=0. Zwischen den Erweiterungen ist die Füllung stets mindestens 1/2, also Φ≥0.',
      '<strong>Erste Einfügung.</strong> Aus (0,0) wird (1,1), also ' + math('a=1+(1−0)=2') + '. Ohne Erweiterung wächst nur num um 1, sodass ' + math('a=1+2=3') + '.',
      '<strong>Mit Erweiterung.</strong> Aus (s,s) wird (s+1,2s). Wir müssen s alte Elemente kopieren und das neue schreiben. Das Potential davor ist s und danach 2.' + equation('a=(s+1)+(2−s)=3.'),
      'Durch Teleskopieren garantiert ein nichtnegatives Endpotential, dass n Einfügungen tatsächlich höchstens 3n kosten.'
    ], ['Das Anfangspotential und die Nichtnegativität sind korrekt festgelegt.', 'Der erste Fall und das Einfügen ohne Erweiterung sind berechnet.', 'Es ist gezeigt, wie die Potentialabnahme das teure Kopieren deckt, und die Gesamtschranke ist hergeleitet.'],
    'Dieses Potential wird für eine Folge von Einfügungen verwendet. Für eine Folge mit Löschungen ist in der Sammlung eine andere, fallweise definierte Funktion angegeben.'),
  proof('hash-expectation', 'P07', 'Erwartete Suche in einer Hashtabelle mit Verkettung', 'Folien 14–17',
    'Erwartete Kettenlänge',
    'Beweise, dass eine erfolglose CH-Search bei gleichverteiltem, unabhängigem Hashing die erwartete Zeit O(1+α) hat, wobei ' + math('α=n/m') + '. Der gesuchte Schlüssel k ist nicht gespeichert.',
    [
      'Sind die Kettenlängen ' + math('n₀,…,nₘ₋₁') + ', so gilt ' + math('∑ᵢnᵢ=n') + '. Die Wahl des Fachs ' + math('h(k)') + ' ist gleichverteilt und unabhängig von den Ketten der bereits gespeicherten Schlüssel.',
      'Bei gegebenen Kettenlängen hat jedes der m Fächer die Wahrscheinlichkeit ' + notation(fraction(1, 'm')) + '.'
        + displayMath('E[', subscript('n', 'h(k)'), '] =', fraction(1, 'm'), '· ∑ᵢ nᵢ =', fraction('n', 'm'), '= α'),
      'Wir rechnen einen Zugriff auf das Fach und das Durchlaufen der Kette. Die erwarteten Kosten sind ' + math('O(1+α)') + '. Für beschränktes α ist das O(1).'
    ], ['Die gleichverteilte Wahl und der Füllgrad α sind angegeben.', 'Der Erwartungswert ist begründet und ergibt n/m.', 'Der Zugriff auf das Fach und die Bedingung für erwartetes O(1) sind enthalten.'],
    'Erwartetes O(1) bei beschränkter Füllung garantiert keine konstante Zeit im schlimmsten Fall.'),
  proof('skip-height', 'P07', 'Höhe einer Skip-Liste mit hoher Wahrscheinlichkeit', 'Folien 30–32',
    'Beförderungswahrscheinlichkeit und Union Bound',
    'Eine Skip-Liste enthalte n Schlüssel, und jede Beförderung gelinge mit Wahrscheinlichkeit 1/2. Beweise eine Schranke für die Höhe, die mit hoher Wahrscheinlichkeit gilt. Die Basisliste ist Ebene 0.',
    [
      'Damit ein bestimmter Schlüssel die Ebene h erreicht, müssen h aufeinanderfolgende Beförderungen gelingen. Bei unabhängigen Münzwürfen hat das die Wahrscheinlichkeit ' + math('2<sup>−h</sup>') + '.',
      'Sei H die höchste von irgendeinem Schlüssel erreichte Ebene. Es genügt, dass mindestens einer der n Schlüssel h erreicht. Nach dem Union Bound ' + equation('P(H≥h) ≤ ∑<sub>i=1</sub><sup>n</sup> 2<sup>−h</sup> = n·2<sup>−h</sup>.'),
      'Für ' + math('h=⌈2log₂ n⌉') + ' ist diese Wahrscheinlichkeit höchstens ' + math('1/n') + '. Also ist H=O(log n) mit Wahrscheinlichkeit mindestens ' + math('1−1/n') + '.'
    ], ['Die Wahrscheinlichkeit für einen einzelnen Schlüssel ist hergeleitet.', 'Der Union Bound ist auf alle n Schlüssel angewendet.', 'Die Schwelle ist gewählt und die abnehmende Überschreitungswahrscheinlichkeit hergeleitet.'],
    'n·2⁻ʰ ist eine obere Schranke der Wahrscheinlichkeit, nicht allgemein die genaue Wahrscheinlichkeit.'),
  proof('rb-black-height', 'P08', 'Untere Schranke für die Knotenzahl eines Rot-Schwarz-Baums', 'Folien 14–16',
    'Induktion über die Höhe des Teilbaums',
    'Beweise, dass der Teilbaum mit Wurzel x mindestens ' + math('2<sup>bh(x)</sup>−1') + ' innere Knoten hat. ' + math('bh(x)') + ' zählt die schwarzen Knoten nach x bis zu einem NULL-Blatt. Für NULL ist ' + math('bh(NULL)=0') + '.',
    [
      '<strong>IA.</strong> Für NULL hat der Teilbaum 0 innere Knoten und ' + math('2⁰−1=0') + '.',
      '<strong>IV und IS.</strong> Für jedes Kind c von x gilt ' + math('bh(c)≥bh(x)−1') + '. Ein Pfad über ein schwarzes Kind rechnet das Kind in bh(x) ein, ein Pfad über ein rotes nicht.',
      'Nach der IV hat jeder Kind-Teilbaum mindestens ' + math('2<sup>bh(x)−1</sup>−1') + ' innere Knoten. Füge x hinzu und addiere beide Teilbäume.' + equation('1+2(2<sup>bh(x)−1</sup>−1)=2<sup>bh(x)</sup>−1.'),
      'Damit gilt die Aussage für jede Teilbaumhöhe.'
    ], ['Der Anfang für NULL zählt korrekt null innere Knoten.', 'Der Unterschied der schwarzen Höhe je nach Farbe des Kindes ist begründet.', 'Beide Teilbäume und die Teilbaumwurzel sind addiert.'],
    'In bh(x) zählen wir x nicht mit. In die Anzahl der inneren Knoten zählen wir NULL-Blätter nicht mit.'),
  proof('rb-height', 'P08', 'Obere Schranke für die Höhe eines Rot-Schwarz-Baums', 'Folien 16–19',
    'Verknüpfung von schwarzer Höhe und Knotenzahl',
    'Leite aus ' + math('n≥2<sup>bh(x)</sup>−1') + ' und den Eigenschaften eines Rot-Schwarz-Baums ' + math('h≤2 log₂(n+1)') + ' für den Baum mit Wurzel x her.',
    [
      'Auf dem längsten Pfad von x zu einem NULL-Blatt können nicht zwei rote Knoten aufeinanderfolgen. NULL ist schwarz. Unter den h Knoten nach x sind daher mindestens ' + math('h/2') + ' schwarz.',
      'Wegen der Invariante der schwarzen Höhe gilt ' + math('bh(x)≥h/2') + '. Setze das in die Schranke der Knotenzahl ein.' + equation('n+1≥2<sup>bh(x)</sup>≥2<sup>h/2</sup>.'),
      'Bilde den Logarithmus zur Basis 2. Multipliziere das Ergebnis ' + math('log₂(n+1)≥h/2') + ' mit 2.'
    ], ['Die Farbinvariante und das schwarze NULL begründen bh(x)≥h/2.', 'Die beiden Ungleichungen sind über 2^(h/2) verbunden.', 'Der letzte logarithmische Schritt zur gesuchten Schranke ist gezeigt.'],
    'Behalte den Ausdruck n+1 nach dem Verschieben von −1 und den Faktor 2 nach dem Logarithmieren.'),
  proof('rotation-order', 'P09', 'Warum eine Rotation die Ordnung des Baums erhält', 'Folie 9 · Selbstanpassender Baum',
    'Ordnungsinvarianz bei einer Rechtsrotation',
    'Sei x das linke Kind von y. Beweise, dass eine Rechtsrotation um y die Eigenschaft des binären Suchbaums erhält. Die Schlüssel sind verschieden.',
    [
      'Bezeichne mit A den linken und mit B den rechten Teilbaum von x. Sei C der rechte Teilbaum von y. Vor der Rotation lautet die Schlüsselordnung ' + equation('A &lt; x &lt; B &lt; y &lt; C.') + 'Die Schreibweise bedeutet, dass jeder Schlüssel im bezeichneten Teilbaum im gezeigten Intervall liegt.',
      'Nach der Rotation ist x die lokale Wurzel, y ist sein rechtes Kind, und B wird zum linken Teilbaum von y. A bleibt links von x und C rechts von y.',
      'Jeder Schlüssel aus B liegt weiterhin zwischen x und y, also ist das Anhängen von B korrekt. Die Inorder-Traversierung liefert dieselbe Folge ' + math('A, x, B, y, C') + ', und die Schlüsselmenge relativ zum Rest des Baums ist dieselbe wie zuvor.'
    ], ['Alle drei Teilbäume und ihre Intervalle sind bezeichnet.', 'Der neue Platz des mittleren Teilbaums B ist beschrieben.', 'Es ist begründet, dass sowohl die lokale Ordnung als auch die Verbindung zum Rest des Baums erhalten bleiben.'],
    'Vergisst du, B umzuhängen, hast du nicht mehr alle Knoten erhalten.', true),
  proof('btree-capacity', 'P09', 'Maximale Kapazität eines B-Baums gegebener Höhe', 'Folien 50–51',
    'Zählen nach Ebenen und geometrische Summe',
    'Leite her, dass ein B-Baum der Ordnung m und der Höhe h höchstens ' + math('m<sup>h+1</sup>−1') + ' Schlüssel enthalten kann. Die Wurzel liegt auf Ebene 0.',
    [
      'Auf Ebene 0 gibt es einen Knoten. Jeder Knoten hat höchstens m Kinder, also hat Ebene i höchstens ' + math('mⁱ') + ' Knoten.',
      'Jeder Knoten trägt höchstens ' + math('m−1') + ' Schlüssel. Führe die Summe über alle Ebenen von 0 bis h aus.',
      'Das Gesamtmaximum ist ' + equation('(m−1)·∑<sub>i=0</sub><sup>h</sup> mⁱ = (m−1)·(m<sup>h+1</sup>−1)/(m−1)=m<sup>h+1</sup>−1.') + 'Ein vollständig gefüllter Baum gegebener Höhe erreicht die Schranke.'
    ], ['Das Maximum der Knoten pro Ebene ist bestimmt.', 'Der Faktor m−1 ergibt sich aus der Unterscheidung von Knoten und Schlüsseln.', 'Die geometrische Summe ist korrekt berechnet und die Gleichheit beschrieben.'],
    'Multipliziere mit der Anzahl der Schlüssel pro Knoten, m−1. Die Anzahl der Kinder kann m sein.'),
  proof('union-height', 'P10', 'Logarithmische Höhe eines Union-Find-Baums', 'Folien 19–21',
    'Vollständige Induktion bei Vereinigung nach Größe',
    'Beweise, dass die Höhe eines Baums mit n Knoten höchstens ' + math('log₂ n') + ' beträgt, wenn bei jeder Vereinigung die Wurzel des kleineren Baums unter die Wurzel des größeren gehängt wird.',
    [
      '<strong>IA.</strong> Für einen Knoten ist die Höhe ' + math('0=log₂ 1') + '. Für zwei Knoten ist die Höhe ' + math('1=log₂ 2') + '.',
      '<strong>IV.</strong> Nimm die Schranke für alle kleineren Bäume an. Sei ' + math('T=T₁∪T₂') + ', wobei ' + math('|T₂|≤|T₁|') + '. Die Wurzel von T₂ wird Kind der Wurzel von T₁.',
      '<strong>IS.</strong> Die Höhe ist ' + math('δₜ=max(δₜ₁,δₜ₂+1)') + '. Der erste Term ist höchstens ' + math('log₂|T₁|≤log₂ n') + '.',
      'Der zweite Term ist höchstens ' + math('log₂|T₂|+1≤log₂(n/2)+1=log₂ n') + '. Daher ist auch ihr Maximum höchstens ' + math('log₂ n') + '.'
    ], ['Der Anfang ist geprüft und die IV aufgestellt.', 'Das Maximum ist aufgeschrieben, wobei die Höhe nur beim kleineren Baum wächst.', '|T₂|≤n/2 ist verwendet und beide Terme sind beschränkt.'],
    'Wächst die Höhe im kleineren Baum um 1, verdoppelt sich gleichzeitig mindestens die Größe der Menge.'),
  proof('mst-cut', 'P10', 'Warum eine leichte Kante über den Schnitt sicher ist', 'Folien 56–57',
    'Austauschargument auf einem Kreis des minimalen Spannbaums',
    'Sei A in einem minimalen Spannbaum enthalten. Beweise, dass die leichteste Kante e über die Partition ' + math('(S,V−S)') + ' sicher für A ist, wenn keine Kante aus A die Partition überquert.',
    [
      'Nimm einen minimalen Spannbaum T, der A enthält. Ist e in T, gilt die Aussage. Sonst entsteht durch Hinzufügen von e zu T ein eindeutiger Kreis.',
      'Der übrige Pfad in diesem Kreis verbindet die Endpunkte von e, muss also ebenfalls die Partition überqueren. Wähle seine Kante f, die sie überquert. Da die Partition A respektiert, ist ' + math('f∉A') + '.',
      'Durch Entfernen von f erhalten wir den Spannbaum ' + math('T′=T+e−f') + ', der ' + math('A∪{e}') + ' enthält. Da ' + math('w(e)≤w(f)') + ', gilt ' + math('w(T′)≤w(T)') + '.',
      'Aus der Minimalität von T folgt, dass auch T′ ein minimaler Spannbaum ist. Nach Definition ist e sicher für A.'
    ], ['Ein minimaler Baum, der A enthält, ist genommen und der Kreis begründet.', 'Eine andere die Partition überquerende Kante f außerhalb von A ist gefunden.', 'Der Austausch hat Zusammenhang, die Menge A und das minimale Gesamtgewicht erhalten.'],
    'Die leichteste Kante kann dasselbe Gewicht haben wie die ersetzte Kante. Die Bedingung w(e)≤w(f) genügt.', true),
  proof('graph-traverse', 'P11', 'Korrektheit der Graphtraversierung und der Elternkanten', 'Folien 12–13',
    'Induktion über die Kantenzahl und die Verbindung zur Quelle',
    'Beweise, dass Traverse(s) jeden Knoten eines zusammenhängenden ungerichteten Graphen genau einmal markiert und dass die Elternkanten einen Spannbaum bilden.',
    [
      'Eine Markierung wird nur auf einen zuvor unmarkierten Knoten gesetzt, also ist jeder markierte Knoten höchstens einmal markiert. Die Quelle s wird am Anfang markiert.',
      'Nimm für v≠s einen kürzesten Pfad, gemessen an der Kantenzahl, und seinen Vorgänger u. Nach Induktion wird u markiert. Der Algorithmus legt dann (u,v) in den Beutel. Wird diese Kante entnommen, ist v entweder schon markiert oder wir markieren es jetzt.',
      'Jedes v≠s erhält genau einen Elternknoten, der vor ihm markiert wurde. Die Folge der Eltern führt zu früher markierten Knoten und endet in s. So erhalten wir einen zusammenhängenden Graphen mit genau ' + math('|V|−1') + ' Kanten, also einen Spannbaum.'
    ], ['Das höchstens einmalige Markieren ist begründet.', 'Die Induktion mit dem Vorgänger u garantiert, dass jeder erreichbare Knoten markiert wird.', 'Die Elternkanten erhalten den Zusammenhang zur Quelle, und es sind genau |V|−1.'],
    'In einem nicht zusammenhängenden Graphen deckt ein Aufruf nur die Komponente der Quelle s ab.'),
  proof('bellman-phases', 'P11', 'Phaseninvariante des Bellman-Ford-Algorithmus', 'Folien 44–48',
    'Induktion über die Anzahl der Durchläufe über die Kanten',
    'Beweise, dass nach i vollständigen Durchläufen über alle Kanten ' + math('dist(v)') + ' höchstens das Gewicht des kürzesten Pfads von s nach v mit höchstens i Kanten ist. Für den Schluss auf das Endergebnis nimm an, dass von s kein negativer Zyklus erreichbar ist.',
    [
      '<strong>IA.</strong> Vor den Durchläufen gilt ' + math('dist(s)=0') + ', und für alle anderen Knoten ' + math('dist(v)=∞') + '. Das sind die besten Entfernungen mit höchstens 0 Kanten.',
      '<strong>IV und IS.</strong> Ein Pfad mit höchstens i−1 Kanten ist bereits vom vorigen Durchlauf abgedeckt, und Entfernungen wachsen nie. Bei einem Pfad mit i Kanten ist die letzte Kante (u,v). Zu Beginn des Durchlaufs ist ' + math('dist(u)') + ' höchstens das Gewicht seines Präfixes aus i−1 Kanten.',
      'Im i-ten Durchlauf betrachten wir (u,v), und danach gilt ' + math('dist(v)≤dist(u)+w(u,v)') + ', was die gesuchte Schranke liefert. Jeder endliche Wert ist dabei das Gewicht eines tatsächlichen Pfads, also ist die untere Schranke dafür die wahre kürzeste Entfernung.',
      'Ohne erreichbaren negativen Zyklus gibt es einen optimalen einfachen Pfad mit höchstens ' + math('|V|−1') + ' Kanten. Beide Schranken stimmen dann überein.'
    ], ['Korrekte Initialisierung für den nullten Durchlauf.', 'Das Präfix mit i−1 Kanten und die Relaxierung der letzten Kante sind verwendet.', 'Der tatsächliche Pfad und das Ende nach |V|−1 Durchläufen sind begründet.'],
    'Bei einer Implementierung, die Entfernungen direkt aktualisiert, deckt ein Durchlauf manchmal auch einen längeren Pfad ab. Die Invariante verwendet daher ≤ und keine Gleichheit.'),
  proof('floyd-recursion', 'P11', 'Korrektheit der Floyd-Warshall-Rekursion', 'Folien 66–68',
    'Induktion über die Menge der erlaubten Zwischenknoten',
    'Leite die Rekursion ' + math('dist(u,v,r)') + ' für den kürzesten Pfad her, dessen Zwischenknoten aus ' + math('{1,…,r}') + ' stammen. Nimm an, dass es keine negativen Zyklen gibt.',
    [
      'Für r=0 gibt es keine Zwischenknoten. Die Entfernung ist das Gewicht der leichtesten direkten Kante, bzw. ∞, wenn es keine Kante gibt. Für u=v hat der leere Pfad das Gewicht 0.',
      'Wir können einen optimalen Pfad ohne Knotenwiederholung nehmen. Führt er nicht über r als Zwischenknoten, gehören alle seine Zwischenknoten zu ' + math('{1,…,r−1}') + '.',
      'Führt er über r, teile ihn in u→r und r→v. Beide Teilpfade haben nur zuvor erlaubte Zwischenknoten. Das Zusammenfügen ihrer optimalen Lösungen ergibt einen Kandidaten. Wähle den besseren der beiden Fälle.' + equation('dist(u,v,r) = min{dist(u,v,r−1), dist(u,r,r−1)+dist(r,v,r−1)}.'),
      'Durch Wiederholen für jedes r erhalten wir die kürzesten Entfernungen bei erlaubten allen Knoten.'
    ], ['Der Anfang mit der direkten Kante und dem leeren Pfad ist angegeben.', 'Beide Fälle für r sind erklärt.', 'Beide Teilprobleme und das Minimum sind korrekt aufgeschrieben.'],
    'Im Kandidaten über r verwenden beide Teilpfade r−1 als drittes Argument.'),
  proof('clique-in-np', 'P12', 'Beweis, dass das Cliquenproblem in NP liegt', 'Folien 12–15',
    'Zertifikat für JA und polynomielle Überprüfung',
    'Beweise für einen einfachen ungerichteten Graphen G, dass die Frage, ob es eine Clique aus k Knoten gibt, in NP liegt.',
    [
      'Das JA-Zertifikat ist eine Liste von k Knoten. Prüfe ' + math('k≤|V|') + ', die Zugehörigkeit zu V und die paarweise Verschiedenheit aller genannten Knoten.',
      'Prüfe, ob zwischen jedem ungeordneten Paar eine Kante existiert. Die Überprüfung akzeptiert genau die Listen, die eine Clique der gegebenen Größe bilden.',
      'Es gibt ' + notation(fraction('k(k−1)', 2)) + ' Paare. Mit einer Adjazenzmatrix dauert die Überprüfung polynomiell, und auch der Aufbau der Matrix aus der Standarddarstellung des Graphen ist polynomiell. Die Länge des Zertifikats ist polynomiell in der Eingabegröße, also liegt das Problem in NP.'
    ], ['Das Zertifikat und seine zulässige Größe sind beschrieben.', 'Zugehörigkeit, Verschiedenheit und alle paarweisen Verbindungen sind geprüft.', 'Die polynomielle Länge des Zertifikats und die polynomielle Prüfzeit sind begründet.'],
    'Für die Zugehörigkeit zu NP überprüfst du eine vorgeschlagene Clique. Du musst nicht zeigen, dass du eine Clique in polynomieller Zeit finden kannst.'),
  proof('sat-reduction', 'P12', 'Schaltkreis-Erfüllbarkeit ≤ₚ SAT', 'Folien 27–32',
    'Polynomielle Konstruktion und Äquivalenz der JA-Instanzen',
    'Zeige eine Reduktion vom Erfüllbarkeitsproblem Boolescher Schaltkreise auf die Erfüllbarkeit von Formeln (SAT). Erkläre dann, wie daraus die NP-Schwere von SAT folgt und was für die NP-Vollständigkeit noch nötig ist.',
    [
      'Behalte die Eingangsvariablen des Schaltkreises und ordne jedem Gatter eine Ausgangsvariable y zu. Füge eine Bedingung hinzu, die y mit seinen Eingängen verknüpft, z. B. ' + math('y ⇔ (a∧b)') + '. Verbinde alle Bedingungen durch eine Konjunktion und füge die Ausgangsvariable hinzu. So verlangst du, dass die Ausgabe 1 ist.',
      'Hat der Schaltkreis eine Eingabe, die 1 ergibt, fülle alle Zwischenwerte durch die tatsächliche Berechnung des Schaltkreises aus. Damit sind alle Bedingungen der Formel wahr.',
      'Hat die Formel eine erfüllende Belegung, zwingen die Gatterbedingungen die Zwischenwerte, der Berechnung des Schaltkreises zu entsprechen, der Reihe nach von den Eingängen zum Ausgang. Die Schlussbedingung garantiert die Ausgabe 1.',
      'Die Konstruktion ist polynomiell, da es pro Gatter eine lokale Bedingung gibt. Ein bekanntes NP-schweres Problem wurde auf SAT reduziert, also ist SAT NP-schwer. Eine gegebene Belegung können wir durch Auswerten der Formel in polynomieller Zeit überprüfen, also liegt SAT auch in NP. Somit ist SAT NP-vollständig.'
    ], ['Eine Formel mit Zwischenwerten und Ausgabebedingung ist aufgebaut.', 'Beide Richtungen der Äquivalenz sind bewiesen.', 'Polynomialität, die richtige Richtung der NP-Schwere und die Zugehörigkeit von SAT zu NP sind gezeigt.'],
    'Für die NP-Schwere von SAT reduzieren wir ein bekanntes schweres Problem auf SAT. Die umgekehrte Richtung liefert nicht den gesuchten Schluss.')
];

export const proofsById = new Map(proofs.map(item => [item.id, item]));
