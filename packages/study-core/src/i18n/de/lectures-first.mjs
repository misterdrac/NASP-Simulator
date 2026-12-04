import { table } from './problem-format.mjs';
import { topic, worked, fast } from './lecture-format.mjs';
import { equation, fraction, notation, power, root, subscript, sum } from './math-html.mjs';

export const firstLectures = {
  P01: {
    englishTitle: 'Asymptotic Analysis',
    intro: 'Wenn du einen Ausdruck oder Pseudocode bekommst, bestimme zuerst, was du zählst. Vergleiche dann sein Wachstum mit der Funktion aus der Aufgabe. Zur Überprüfung einer Behauptung genügt meist ein einziger Quotient. Für einen Beweis mit Konstanten schreibe die Ungleichung auf.',
    topics: [
      topic('Codeanalyse und überzählige Zahl', 'Code analysis and finding a duplicate', '4–24',
        'Zähle bei verschachtelten Schleifen die inneren Schritte für jedes i und addiere sie. Sind es der Reihe nach 1, 2, …, n, verwende sofort n(n+1)/2.', `
        <p>Im RAM-Modell kosten Grundrechenarten, Vergleiche und der Zugriff auf ein Element konstante Zeit. Addiere die Kosten aufeinanderfolgender Schleifen. Zähle in einer verschachtelten Schleife für jede äußere Iteration die inneren. Sind es der Reihe nach 1 bis n, erhältst du eine arithmetische Summe.</p>
        ${equation(sum('i=1', 'n'), 'i =', fraction('n(n+1)', '2'))}
        <p>Dieselbe Summe erwartest du in einem Array der Zahlen von 1 bis n. Kommt jede Zahl vor und eine davon doppelt, ist die Summe der Eingabe genau um die wiederholte Zahl größer.</p>
        ${worked('Überzählige Zahl', [
          'In der Eingabe [1, 2, 3, 3, 4] kommt jede Zahl von 1 bis 4 vor, und nur eine erscheint doppelt.',
          'Die Summe der Eingabe ist 13. Ohne das Duplikat erwarte ich 4·5/2 = 10.',
          'Das Duplikat ist 13 − 10 = <strong>3</strong>. Ein einziger Durchlauf ergibt Θ(n) Zeit und Θ(1) zusätzlichen Speicher.'
        ], { lab: "duplicate" })}
        ${fast('Garantiert die Aufgabe genau einen überzähligen Wert und dass keine Zahl fehlt, ziehe die erwartete Summe ab. Eine Häufigkeitstabelle ist sinnvoll, wenn eine solche Garantie fehlt.')}`),
      topic('Asymptotische Notationen O, Ω, Θ, o und ω', 'Big O, big omega, theta, little o and little omega', '21–39',
        'Suche bei Θ beide Schranken desselben Quotienten. Es genügt, dass f(n)/g(n) für große n zwischen zwei positiven Konstanten bleibt.', `
        <p>Für hinreichend große n und nichtnegative Funktionen ist O die obere Schranke, Ω die untere und Θ beide Schranken für dieselbe Funktion. Die großen Notationen verlangen, dass passende positive Konstanten existieren. Die kleinen verlangen eine strikte Ungleichung für <strong>jedes</strong> c &gt; 0 mit einer Schwelle n₀, die von c abhängen darf.</p>
        ${table(['Notation', 'Was du für n ≥ n₀ zeigst'], [
          ['O(g)', '0 ≤ f(n) ≤ c·g(n)'], ['Ω(g)', '0 ≤ c·g(n) ≤ f(n)'],
          ['Θ(g)', '0 ≤ c₁·g(n) ≤ f(n) ≤ c₂·g(n)'],
          ['o(g)', '0 ≤ f(n) &lt; c·g(n) für jedes c &gt; 0'],
          ['ω(g)', '0 ≤ c·g(n) &lt; f(n) für jedes c &gt; 0']
        ], 'Definitionen der asymptotischen Notationen')}
        ${worked('Konstanten für den Beweis von Θ', [
          'Für n ≥ 1 gilt n ≤ n² und 1 ≤ n².',
          'Daher gilt 3n² ≤ 3n² + 5n + 7 ≤ (3 + 5 + 7)n² = 15n².',
          'Wähle c₁ = 3, c₂ = 15, n₀ = 1. Damit erhältst du Θ(n²).'
        ], { lab: "polynomial" })}
        ${fast('Sind alle Terme nichtnegativ, addiere für die obere Schranke eines Polynoms die Koeffizienten und wähle n₀ = 1. Für die untere Schranke behalte den führenden Term. Prüfe bei negativen Termen zuerst die untere Schranke für hinreichend großes n. Die kleinstmöglichen Konstanten sind nicht nötig.')}`),
      topic('Wachstumsvergleich und Logarithmenregeln', 'Comparing growth rates and logarithm rules', '31–50',
        'Bringe die Logarithmen auf dieselbe Basis und kürze gemeinsame Faktoren vor dem Grenzwert. Ein Basiswechsel führt nur einen konstanten Faktor ein.', `
        <p>Teile die Funktion f durch das Argument der Notation g, wobei g(n) für hinreichend großes n positiv ist. Kürze zuerst gemeinsame Faktoren. Hat der Quotient keinen Grenzwert, verwende für die Schranke die Definition mit Konstanten.</p>
        ${table(['Grenzwert des Quotienten ' + notation(fraction('f(n)', 'g(n)')), 'Notationen für f bezüglich g'], [
          ['0', 'o und O'], ['Positiv und endlich', 'Θ, O und Ω'], ['+∞', 'ω und Ω']
        ], 'Schlussfolgerung für hinreichend große positive f und g')}
        ${equation(subscript('log', 'a'), '(', power('n', 'k'), ') = k ·', subscript('log', 'a'), 'n')}
        <p>Vergleiche zuerst die Exponenten von n, dann die Exponenten des Logarithmus. Jede feste positive Potenz von n wächst schneller als jede feste Potenz eines Logarithmus. Bei Exponentialfunktionen wächst die Funktion mit der größeren festen Basis schneller.</p>
        ${worked('Wachstumsvergleich mit einem Quotienten', [
          'Kürze den gemeinsamen Faktor n. Der entstehende Quotient strebt gegen null, also gelten o und O.'
            + equation(fraction(['n·', subscript('log', 2), 'n'], power('n', 2)), '=', fraction([subscript('log', 2), 'n'], 'n'), '→ 0'),
          'Der Quotient ist eine positive Konstante, also gelten Θ, O und Ω.' + equation(fraction([5, power('n', 2)], power('n', 2)), '= 5'),
          'Der dritte Quotient ist der Kehrwert des ersten. Er strebt gegen +∞, also gelten ω und Ω.' + equation(fraction('n', [subscript('log', 2), 'n']), '→ +∞')
        ], { task: "Vergleiche n·log₂ n mit n², dann 5n² mit n² und n mit log₂ n. Wähle alle korrekten asymptotischen Notationen aus." })}
        ${fast('Kürze vor dem Ableiten gemeinsame Faktoren und wechsle die Logarithmenbasen. Zum Beispiel 2<sup>log₄ n</sup> = 2<sup>(log₂ n)/2</sup> = √n. Notiere bei Mehrfachauswahl für jede Zeile zuerst 0, eine endliche positive Zahl oder ∞.')}`)
    ]
  },
  P02: {
    englishTitle: 'Recurrences I',
    intro: 'Prüfe bei Rekurrenzen zuerst, ob der exakte Funktionswert oder die Wachstumsordnung der Laufzeit gefragt ist. Notiere den Basisfall, die Anzahl der Aufrufe, die Größe jedes Teilproblems und die Kosten außerhalb der Aufrufe.',
    topics: [
      topic('Aufstellen einer Rekurrenz und Induktion', 'Recurrence relations and induction', '4–31',
        'Trenne drei Angaben. Die Anzahl der Aufrufe steht vor T, die Teilproblemgröße in der Klammer, und die Arbeit außerhalb der Aufrufe kommt am Ende dazu.', `
        <p>Die binäre Suche hat ein Teilproblem der Größe n/2 und konstante Arbeit pro Aufruf. Beim Parkettieren eines 2 × n-Brettes wird die erste Spalte durch einen senkrechten Dominostein oder zwei waagerechte abgeschlossen, also f(n) = f(n−1) + f(n−2) mit f(1) = 1 und f(2) = 2.</p>
        ${worked('Beweis durch Induktion', [
          'Für n = 2<sup>k</sup> lautet das Ziel f(n) = 2n − 1. Der Induktionsanfang f(1) = 1 = 2·1 − 1 gilt.',
          'Nimm die Behauptung für das kleinere Argument n/2 an, also f(n/2) = n − 1.',
          'Setze ein: f(n) = 2(n − 1) + 1 = 2n − 1. Man erhält die exakte Funktion, und ihre Wachstumsordnung ist Θ(n).'
        ], { task: "Beweise für f(n) = 2f(n/2) + 1 und f(1) = 1, dass f(n) = 2n − 1 gilt, wobei n eine Zweierpotenz ist." })}
        <p>Kennzeichne im Beweis den Induktionsanfang (IA), die Induktionsannahme (IV) und den Induktionsschritt (IS). Ruft die Rekurrenz zwei kleinere Indizes auf, prüfe alle nötigen Basisfälle. Beim Kandidaten c·log n verdient der Basisfall n = 1 eine Prüfung, da log 1 = 0 ist.</p>`),
      topic('Rekursionsbaum und Kosten pro Ebene', 'Recursion trees and cost per level', '33–41, 45–49',
        'Die Kosten einer Ebene sind die Anzahl der Knoten mal die Kosten pro Knoten. Sind die Ebenenkosten gleich, genügen dieser Betrag und die Anzahl der Ebenen.', `
        <p>In der Rekurrenz ${notation('T(n) = aT(', fraction('n', 'b'), ') + f(n)')} gibt die Zahl a an, wie viele Teilprobleme entstehen. Die Division durch b liefert die Größe jedes Teilproblems. Multipliziere auf Ebene i die Anzahl der Aufrufe mit ihren Einzelkosten.</p>
        ${equation(subscript('C', 'i'), '=', power('a', 'i'), '· f(', fraction('n', power('b', 'i')), ')')}
        <p>Für n als Potenz der Basis b ist die Tiefe bis T(1) gleich ${notation('L =', subscript('log', 'b'), 'n')}. Addiere die Kosten der ${notation(power('a', 'L'))} Blätter.</p>
        ${worked('Rekursionsbaum', [
          'C<sub>i</sub> = 3<sup>i</sup>·(n/4<sup>i</sup>)² = n²·(3/16)<sup>i</sup>.',
          'Die inneren Ebenen bilden eine fallende geometrische Reihe mit Gesamtkosten von höchstens n²/(1 − 3/16). Die Anzahl der Blätter ist n<sup>log₄ 3</sup>, von niedrigerer Ordnung als n².',
          'Die Wurzel allein kostet n². Obere und untere Schranke ergeben <strong>Θ(n²)</strong>.'
        ], { lab: "recursionTree" })}
        <p>Bei T(n/3) + T(2n/3) + n kosten die vollständig aktiven Ebenen jeweils n. Der kürzeste Pfad bis zur Basis hat etwa log₃ n Ebenen, der längste etwa log<sub>3/2</sub> n. Daher ist die Gesamtlaufzeit Θ(n log n) bei konstanter Basis und üblicher Rundung.</p>`),
      topic('Mastertheorem in der Form aus der Vorlesung', 'Master theorem', '43–60',
        'Ist f(n) = nᵈ, so ist das Verhältnis der Arbeit der Kinder zu der des Elternknotens sofort a/bᵈ. Vergleiche es mit 1, und du weißt, welcher Fall gilt.', `
        <p>Vergleiche bei a gleichen Teilproblemen die Summe ihrer Arbeit mit der Arbeit im Elternaufruf. Das Verhältnis R sagt, ob sich die Kosten beim Abstieg um eine Ebene ändern.</p>
        ${equation('R =', fraction(['a·f(', fraction('n', 'b'), ')'], 'f(n)'))}
        <p>Für ${notation('f(n) =', power('n', 'd'))} kürzt sich der Faktor n<sup>d</sup>, und es bleibt ${notation('R =', fraction('a', power('b', 'd')))}.</p>
        ${table(['Bedingung', 'T(n)'], [
          ['R ≤ K &lt; 1', 'Θ(f(n))'], ['R ≥ K &gt; 1', 'Θ(n<sup>log<sub>b</sub>a</sup>)'],
          ['a·f(n/b) = f(n)', 'Θ(f(n)·log<sub>b</sub> n)']
        ], 'Die drei Fälle des Mastertheorems')}
        ${worked('Mastertheorem', [
          'Lies a = 3, b = 2 und f(n) = n² ab.',
          'Berechne R = 3(n/2)²/n² = 3/4. Mit K = 3/4 gilt die erste Bedingung.',
          'Daher ist <strong>T(n) = Θ(n²)</strong>. Für eine Lösung dieser Art genügen das Verhältnis, die Bedingung und die Schlussfolgerung.'
        ], { lab: "master" })}
        ${fast('Schreibe für f(n) = n<sup>d</sup> direkt R = a/b<sup>d</sup>. Enthält f(n) log n, setze f(n/b) vollständig ein. Strebt R nur gegen 1 oder haben die Teilprobleme unterschiedliche Größen, verwende einen Baum oder die Substitution.')}`)
    ]
  },
  P03: {
    englishTitle: 'Recurrences II',
    intro: 'Verwende bei T(n−1), T(n−2) und konstanten Koeffizienten den Shift-Operator L und den Annihilator. Kommt zu T(n−1) nur ein bekannter Summand hinzu, ziehe sofort das Abrollen zu einer Summe in Betracht.',
    topics: [
      topic('Shift-Operator L und der homogene Teil', 'Shift operator and homogeneous recurrences', '8–33',
        'Um die Wurzel 1 zu prüfen, addiere einfach die Koeffizienten des charakteristischen Polynoms. Ist die Summe 0, hat das Polynom den Faktor L−1.', `
        <p>L verschiebt die Folge um ein Glied, also gilt ${notation(subscript('(LT)', 'n'), '=', subscript('T', 'n+1'))}. Bringe bei der Rekurrenz ${notation('T(n) =', subscript('a', 1), 'T(n−1) +', subscript('a', 2), 'T(n−2)')} die Terme auf dieselbe Seite und lies das charakteristische Polynom ab.</p>
        ${equation('Q(L) =', power('L', 2), '−', subscript('a', 1), 'L −', subscript('a', 2))}
        <p>Eine Wurzel r ≠ 0 der Vielfachheit m liefert den Term ${notation('(', subscript('c', 0), '+', subscript('c', 1), 'n + … +', subscript('c', 'm−1'), power('n', 'm−1'), ')', power('r', 'n'))}. Die Anfangsbedingungen bestimmen die Konstanten.</p>
        ${worked('Doppelte Wurzel', [
          'Aus T(n) = 2T(n−1) − T(n−2) erhältst du Q(L) = L² − 2L + 1 = (L−1)².',
          'Daher T(n) = (A + Bn)·1<sup>n</sup> = A + Bn. T(0) = 0 liefert A = 0.',
          'T(1) = 1 liefert B = 1. Also T(n) = n, was du in der Rekurrenz als 2(n−1) − (n−2) = n überprüfst.'
        ], { task: "Löse T(n) = 2T(n−1) − T(n−2) mit T(0) = 0 und T(1) = 1." })}
        ${fast('Probiere bei einem normierten quadratischen Polynom zuerst ganzzahlige Wurzeln, deren Produkt das konstante Glied und deren Summe der Gegenwert des Koeffizienten von L ist. Probiere L = 1, indem du die Koeffizienten addierst. Ist eine Wurzel null, prüfe die Anfangsindizes gesondert.')}`),
      topic('Inhomogener Teil und wiederholte Faktoren', 'Nonhomogeneous recurrences and repeated roots', '34–71',
        'Erscheint derselbe Faktor noch einmal, füge neben derselben Potenz einen Term mit einer weiteren Potenz von n hinzu. Für (L−r)² schreibe (A+Bn)rⁿ.', `
        <p>Ein Term p<sub>d</sub>(n)·a<sup>n</sup> mit einem Polynom vom Grad d wird für a ≠ 0 durch (L−a)<sup>d+1</sup> annihiliert. So liefert eine Konstante L−1, der Term n liefert (L−1)², und n·2<sup>n</sup> liefert (L−2)². Fasse bei einer Summe zuerst die Terme mit derselben Basis zusammen. Multipliziere den Annihilator der rechten Seite mit dem homogenen Q(L). Für zusätzliche Anfangswerte verwende die ursprüngliche Rekurrenz.</p>
        ${worked('Annihilator-Methode', [
          'Sei T(n) = 4T(n−1) − 3T(n−2) + 2, T(0) = 0, T(1) = 1. Das homogene Q(L) = L² − 4L + 3 = (L−1)(L−3).',
          'Die Konstante 2 fügt ein weiteres L−1 hinzu. Die allgemeine Form ist T(n) = A + Bn + C·3<sup>n</sup>.',
          'Aus der Rekurrenz folgt T(2) = 4·1 − 3·0 + 2 = 6. Die drei Gleichungen lauten A+C=0, A+B+3C=1 und A+2B+9C=6.',
          'Aufeinanderfolgende Differenzen liefern B+2C=1 und B+6C=5. Subtrahiere sie: 4C=4, also C=1, B=−1 und A=−1. Daher ist <strong>T(n) = 3<sup>n</sup> − n − 1</strong>.'
        ], { lab: "annihilator" })}
        ${fast('Subtrahiere für die Form A + Bn + C·r<sup>n</sup> benachbarte Gleichungen. A verschwindet sofort, und die zweite Subtraktion entfernt B. So vermeidest du ein größeres Gleichungssystem.')}`),
      topic('Summation oder Variablentransformation', 'Summation and change of variables', '72–85',
        'Kommst du durch Subtrahieren von 1 zur Basis? Rolle die ersten Schritte ab, erkenne das Muster und addiere die hinzugekommenen Terme.', `
        <p>Rolle T(n) = T(n−1) + g(n) bis zur Basis ab. Ist die Basis T(0), ist der erste hinzugekommene Wert g(1). Ist die Basis T(1), beginnt die Summe mit g(2). Für ${notation('g(i) =', fraction(1, 'i'))} erhältst du eine harmonische Summe Θ(log n), und für g(i) = log i erhältst du log(n!) = Θ(n log n).</p>
        ${worked('Variablentransformation mit √n', [
          'Führe eine neue Variable i ein, sodass der Logarithmus des ursprünglichen Arguments zu i wird.'
            + equation('n =', power(2, 'i'), ' , t(i) = T(', power(2, 'i'), ')'),
          'Das Wurzelziehen halbiert den Exponenten. Setze die neue Argumentgröße und die Bearbeitungskosten ein.'
            + equation(root('n'), '=', power(2, fraction('i', 2)), ' ⇒ t(i) = 2t(', fraction('i', 2), ') + i'),
          'Auf jeder Ebene haben die Kosten dieselbe Ordnung.' + equation('R =', fraction([2, '·', fraction('i', 2)], 'i'), '= 1')
            + 'Daher gilt t(i) ∈ Θ(i log i). Mit i = log₂ n erhältst du <strong>Θ(log n · log log n)</strong>.'
        ], { task: "Bestimme die Wachstumsordnung von T(n) = 2T(√n) + log₂ n." })}
        ${fast('Bei T(n/b) liefert die Transformation n = b<sup>i</sup> den Ausdruck t(i−1). Wird nur Θ verlangt und gelten die Bedingungen aus P02, wende das Mastertheorem direkt an. Zeige für eine exakte Form oder einen verlangten Annihilator die Transformation und rechne das Ergebnis zurück auf n.')}`)
    ]
  },
  P04: {
    englishTitle: 'Dynamic Programming',
    intro: 'Sage bei der dynamischen Programmierung zuerst, was eine Zelle darstellt. Notiere dann den Basisfall und die letzte mögliche Wahl. Die letzte Zelle liefert den Wert, und der Pfad dorthin zeigt, wie du eine konkrete Lösung erhältst.',
    topics: [
      topic('Zustände, Basisfälle und Memoisierung', 'States, base cases and memoization', '4–13',
        'Sage vor der Tabelle in einem Satz, was eine Zelle bedeutet. Aus diesem Satz kannst du meist sofort die Basiswerte ablesen.', `
        <p>Ein Zustand ist ein kleineres Teilproblem, dessen Ergebnis du wiederverwenden kannst. Die Memoisierung speichert das Ergebnis nach der ersten rekursiven Berechnung. Iterative DP füllt dieselben Zustände von bekannten Basen aus zu den komplexeren hin.</p>
        ${equation(subscript('F', 0), '= 0,', subscript('F', 1), '= 1,', subscript('F', 'i'), '=', subscript('F', 'i−1'), '+', subscript('F', 'i−2'))}
        ${worked('Fibonacci von der Basis zum Ergebnis', [
          'Beginne mit F₀ = 0 und F₁ = 1. Der erste unbekannte Wert ist F₂ = 1 + 0 = 1.',
          'Setze in den nächsten beiden Zuständen die bereits berechneten Zahlen ein. F₃ = 1 + 1 = 2 und F₄ = 2 + 1 = 3.',
          'Die letzten beiden Zahlen ergeben F₅ = 3 + 2 = <strong>5</strong>.'
        ], { task: 'Bestimme F₅ mithilfe der Basisfälle und der rekursiven Formel.' })}
        ${fast('Interessiert dich nur Fₙ, genügen die letzten beiden Zahlen. Du führst dieselben Θ(n) Schritte mit Θ(1) zusätzlichem Speicher aus. Behalte bei Aufgaben, die eine Rekonstruktion verlangen, die Entscheidungen oder die Tabelle für die Rückverfolgung.')}`),
      topic('Editierdistanz und Länge der Anordnung', 'Edit distance and string alignment', '15–34',
        'Addiere bei der Rückverfolgung den Wert des Vorgängers und die Kosten des Zuges. Erhältst du die aktuelle Zelle, gehört dieser Schritt zu einer optimalen Anordnung.', `
        <p>E(i,j) ist die Distanz der Präfixe von A und B der Längen i und j. Schreibe in die Zeile für leeres A E(0,j) = j. Schreibe in die Spalte für leeres B E(i,0) = i. Jede Operation kostet 1, eine Übereinstimmung 0.</p>
        ${equation('E(i,j) = min{ E(i−1,j)+1, E(i,j−1)+1, E(i−1,j−1)+[', subscript('a', 'i'), '≠', subscript('b', 'j'), '] }')}
        ${worked('Editierdistanz', [
          'Nimm in E(1,1) die Diagonale ohne Kosten, da A = A. Der Wert ist also 0. In E(1,2) und E(2,1) kostet ein Einfügen oder Löschen 1.',
          'E(2,2) = min{1+1, 1+1, 0+1} = 1. Der diagonale Schritt ersetzt B durch den Buchstaben C.',
          'Der Pfad (2,2) → (1,1) → (0,0) hat 2 Schritte. Die Distanz ist <strong>1</strong>, und die Anordnung AB / AC hat <strong>2 Spalten</strong>.'
        ], { lab: "edit" })}
        <p>Bei der Rückverfolgung darfst du nur zu einem Vorgänger gehen, der zusammen mit den Zugkosten das aktuelle Minimum ergibt. Bei Gleichstand folge der Priorität aus der Aufgabe. Wird die Anzahl der optimalen Anordnungen verlangt, addiere die Anzahlen der Wege nur über alle optimalen Vorgänger, mit 1 an den Rändern. Die Zeit ist Θ(mn), bzw. Θ(n²), wenn beide Zeichenketten die Länge Θ(n) haben.</p>
        ${fast('Wird nur die Länge der Anordnung verlangt, zähle die Rückverfolgungsschritte, ohne die Zeichenketten auszugeben. Jeder Schritt ergibt eine Spalte, auch eine Diagonale ohne Kosten. Für die Distanz allein genügen in einer Implementierung zwei Zeilen.')}`),
      topic('Längste gemeinsame Teilfolge (LGT)', 'Longest common subsequence (LCS)', '36–52',
        'Zähle in der Tabelle Zeichen, und notiere sie bei der Rückverfolgung nur bei Übereinstimmung. Kehre die Aufzeichnung am Ende um, um die Teilfolge zu erhalten.', `
        <p>Eine Teilfolge behält die Reihenfolge, daher dürfen Zeichen übersprungen werden. Speichere in c(i,j) die Länge der LGT der Präfixe. Die Ränder sind 0. Nimm bei gleichen letzten Zeichen die Diagonale + 1. Nimm bei verschiedenen das Größere der Ergebnisse oben und links.</p>
        ${worked('Längste gemeinsame Teilfolge', [
          'Beide Zeichenketten beginnen mit A, also liefert das erste gleiche Paar c(1,1) = 1.',
          'Ein gemeinsames A und dann C ergibt 2 bei den entsprechenden Präfixen. A und dann B ergibt ebenfalls 2.',
          'Die letzten Zeichen C und B sind verschieden, also nimmst du in der letzten Zelle max(2,2) = 2. Die Rückverfolgung über die erste Möglichkeit ergibt AC, über die zweite AB.'
        ], { lab: "lcs" })}
        <p>Notiere bei der Rückverfolgung ein Zeichen nur bei einer Übereinstimmung und kehre dann die entstandene Reihenfolge um. Die Anzahl der Pfade durch die Tabelle muss nicht die Anzahl der verschiedenen LGTs sein. Die Zeit ist Θ(mn).</p>
        ${fast('Erlaubt das Editieren nur Einfügen und Löschen, behalte die LGT der Länge c und verwende m+n−2c. Kostet eine Ersetzung 1, berechne die E-Tabelle.')}`),
      topic('Optimale Klammerung eines Matrizenprodukts', 'Matrix chain multiplication', '55–81',
        'Schreibe bei drei Matrizen nur die beiden Klammerpositionen auf. Verwende bei der zweiten Multiplikation die Dimensionen des entstandenen Produkts.', `
        <p>A<sub>i</sub> hat die Dimensionen p<sub>i−1</sub> × p<sub>i</sub>. In m[i,j] steht der kleinste Aufwand, und in s[i,j] lohnt es sich, die Trennstelle k zu speichern. Beginne bei m[i,i] = 0 und fülle Ketten aufsteigender Länge.</p>
        ${equation('m[i,j] =', subscript('min', 'i≤k<j'), '{ m[i,k] + m[k+1,j] +', subscript('p', 'i−1'), '·', subscript('p', 'k'), '·', subscript('p', 'j'), ' }')}
        ${worked('Klammerung eines Matrizenprodukts', [
          'm[1,2] = 3·1·2 = 6 und m[2,3] = 1·2·1 = 2.',
          'Für k = 1 betragen die Kosten 0 + 2 + 3·1·1 = 5. Für k = 2 sind es 6 + 0 + 3·2·1 = 12.',
          'Das Minimum ist <strong>5</strong>, s[1,3] = 1, also lautet die Lösung <strong>A₁(A₂A₃)</strong>.'
        ], { task: "Bestimme die optimale Klammerung und die Anzahl der skalaren Multiplikationen für p = [3, 1, 2, 1]." })}
        ${fast('Schreibe bei drei Matrizen nur die beiden möglichen Trennungen auf. Fülle bei vier oder mehr das Dreieck m entlang der Diagonalen und notiere zu jedem Wert k. Das Durchsuchen aller Klammerungen wächst schnell an, während das Tabellenverfahren Θ(n³) Zeit mit Θ(n²) Speicher benötigt.')}`),
      topic('Zusatzaufgaben · Gitter, zusammenhängende Summe und aufsteigende Teilfolge', 'Grid paths, maximum subarray and longest increasing subsequence (LIS)', '83–85',
        'Vergleiche bei der zusammenhängenden Summe an jeder Stelle die Fortsetzung des alten Intervalls mit einem Neubeginn. Nimm dann den größten Wert unter allen Endpunkten.', `
        <ul>
          <li><strong>Gitter.</strong> Beginne mit D(0,0) = 1 und schreibe in jedes Feld die Summe der Zustände oben und links.</li>
          <li><strong>Zusammenhängende Summe.</strong> Vergleiche für ein nichtleeres Intervall, das bei i endet, den Neubeginn A<sub>i</sub> mit der Fortsetzung M(i−1)+A<sub>i</sub>.</li>
          <li><strong>Streng aufsteigende Teilfolge.</strong> Addiere für L(i) 1 zum besten Vorgänger L(j) mit j &lt; i und A<sub>j</sub> &lt; A<sub>i</sub>. Gibt es keinen, ist L(i) = 1.</li>
        </ul>
        ${worked('Anzahl der Pfade durch ein Gitter', [
          'Ein 3 × 3-Gitter aus Knoten erfordert genau 2 Schritte nach rechts und 2 nach unten.',
          'Wähle die Positionen der beiden Schritte nach unten unter den vier Schritten.' + equation('C(4,2) =', fraction('4·3', '2·1'), '= 6')
        ], { task: 'Wie viele kürzeste Pfade gibt es vom oberen linken zum unteren rechten Knoten in einem 3 × 3-Gitter ohne Hindernisse?' })}
        ${worked('Maximale zusammenhängende Summe', [
          'Beginne mit M(1) = −2. Beginne bei 3 ein neues Intervall, da 3 &gt; −2 + 3.',
          'Mache weiter bis −1 und dann bis 4. Die Zustände sind 2 und 6. Die letzte −5 senkt den letzten Zustand auf 1.',
          'Der größte Zustand ist <strong>6</strong>, auf dem Intervall [3, −1, 4].'
        ], { task: 'Finde ein nichtleeres zusammenhängendes Intervall mit maximaler Summe in [−2, 3, −1, 4, −5].' })}
        ${worked('Streng aufsteigende Teilfolge', [
          'Für die ersten beiden Glieder 3 und 1 gilt L(1) = L(2) = 1. Das Glied 2 kann nur die bei 1 endende Teilfolge fortsetzen, also L(3) = 2.',
          'Sowohl 5 als auch 4 können die Teilfolge [1, 2] fortsetzen, also L(4) = L(5) = 3.',
          'Das Maximum ist <strong>3</strong>. Eine längste Teilfolge ist [1, 2, 4].'
        ], { task: 'Bestimme die Länge der längsten streng aufsteigenden Teilfolge in [3, 1, 2, 5, 4].' })}
        ${fast('Verwende bei einem Gitter ohne Hindernisse und mit nur zwei Richtungen Kombinationen. Führe für die Länge einer streng aufsteigenden Teilfolge, wenn das Verfahren nicht vorgegeben ist, das kleinste Ende für jede Länge. In [3, 1, 2, 5, 4] ändert sich das Feld [3] → [1] → [1,2] → [1,2,5] → [1,2,4]. Ersetze das erste Ende ≥ der neuen Zahl oder hänge sie hinten an. Die binäre Suche ergibt O(n log n). Speichere für eine konkrete Folge die Vorgänger oder verwende DP.')}`)
    ]
  },
  P05: {
    englishTitle: 'Greedy Algorithms',
    intro: 'Ein Greedy-Algorithmus trifft pro Schritt eine lokale Wahl. Erkenne in einer Aufgabe zuerst, welches Ziel optimiert wird und ob du Gegenstände teilen darfst. Eine Regel, die für eine Variante funktioniert, scheitert leicht bei einer anderen.',
    topics: [
      topic('Aktivitätenauswahl', 'Activity selection', '5–17',
        'Sortiere nach Endzeit. Merke dir nach jeder Auswahl nur ihre Endzeit und vergleiche sie mit dem Beginn der nächsten Aktivität.', `
        <p>Sortiere für die größte Anzahl überlappungsfreier Aktivitäten nach der Endzeit f<sub>i</sub>. Wähle die am frühesten endende kompatible Aktivität, mit s<sub>i</sub> ≥ f<sub>letzte</sub>, falls Berührung an der Grenze erlaubt ist. Ersetze für den Beweis die erste Aktivität in einem optimalen Plan durch die mit der früheren Endzeit. Der Rest des Plans passt weiterhin.</p>
        ${worked('Aktivitätenauswahl', [
          'Nach Endzeit lautet die Reihenfolge A, C, B, D. Nimm A mit f = 3.',
          'C beginnt bei 3, also nimm sie. B beginnt bei 2, also überspringe sie.',
          'D beginnt bei 4, wenn C endet. Der Plan <strong>A, C, D</strong> hat 3 Aktivitäten.'
        ], { task: "Wähle die maximale Anzahl überlappungsfreier Aktivitäten aus. A = (1,3), B = (2,5), C = (3,4), D = (4,6)." })}
        ${fast('Verfolge auf Papier eine einzige Zahl, die Endzeit der zuletzt gewählten Aktivität. Ist die Eingabe bereits nach Endzeit sortiert, genügt ein einziger Durchlauf. Bei einer Aufgabe mit Gewinn pro Aktivität beweist diese Regel allein die Optimalität nicht.')}`),
      topic('Huffman-Code und Kompressionsanteil', 'Huffman coding and compression savings', '19–30',
        'Addiere für die Gesamtzahl der Bits die Gewichte aller Verschmelzungen. Jede Verschmelzung verlängert den Code aller darunterliegenden Blätter um ein Bit.', `
        <p>Verschmelze die beiden Knoten mit den kleinsten Häufigkeiten zu einem Elternknoten und lege die Summe zurück unter die übrigen Gewichte. Wiederhole dies, bis eine einzige Wurzel bleibt. Den Code liest du von der Wurzel zu einem Blatt, etwa links 0 und rechts 1. Die Codelänge δ<sub>i</sub> ist gleich der Tiefe des Blattes.</p>
        ${equation('C =', sum('i=1', 'n'), subscript('f', 'i'), '·', subscript('δ', 'i'))}
        <p>Bei absoluten Häufigkeiten ist C die Gesamtzahl der Bits. Bei Wahrscheinlichkeiten ist C die durchschnittliche Anzahl der Bits pro Zeichen. Den Anteil an der ursprünglichen Größe erhältst du, indem du die kodierte Größe durch die ursprüngliche teilst.</p>
        ${worked('Huffman-Code', [
          'Verschmelze 5+7 = 12. Es bleiben 10 und 12, verschmelze sie also zu 22.',
          'Die Summe der Verschmelzungsgewichte ist 12+22 = <strong>34 Bit</strong>.',
          'Die Probe mit den Codes C=0, A=10, B=11 ergibt 10·1 + 5·2 + 7·2 = 34 Bit.'
        ], { lab: "huffman" })}
        ${fast('Wird nur der Aufwand verlangt, addiere die Verschmelzungsgewichte. Jede Verschmelzung verlängert den Code aller darunterliegenden Blätter um ein Bit. Gleichstände können die Codes verändern, während die optimalen Kosten gleich bleiben.')}
        ${worked('Huffman · gleich häufige Zeichen', [
          'Lege 10 Einsen an. Du erhältst fünf Verschmelzungen vom Gewicht 2, dann zwei vom Gewicht 4, eine vom Gewicht 6 und zuletzt 10.',
          'Die Summe ist 5·2 + 2·4 + 6 + 10 = 34, also 3,4 Bit pro Zeichen.',
          'Der kodierte Inhalt belegt 3,4/8 = <strong>42,5 %</strong> der ursprünglichen Größe. Die Einsparung beträgt <strong>57,5 %</strong>, wenn wir den Header und das Auffüllen auf ein Byte vernachlässigen.'
        ], { lab: "huffmanEqual" })}`),
      topic('0–1-Rucksack und fraktionaler Rucksack', '0–1 knapsack and fractional knapsack', '32–57',
        'Darfst du einen halben Gegenstand nehmen? Dann sortiere die Verhältnisse Wert/Gewicht. Musst du den ganzen Gegenstand nehmen, vergleiche in der DP-Tabelle das Mitnehmen mit dem Auslassen.', `
        <p>Bei ganzen Gegenständen bedeutet V(i,j) den besten Wert aus den ersten i Gegenständen bei Kapazität j. Die Ränder sind 0. Ist j &lt; w<sub>i</sub>, übernimm V(i−1,j). Andernfalls vergleiche V(i−1,j) und V(i−1,j−w<sub>i</sub>)+v<sub>i</sub>. Verwende in beiden Fällen die vorherige Zeile, damit ein Gegenstand höchstens einmal hineinkommt.</p>
        ${worked('0–1-Rucksack', [
          'Mit den ersten beiden Gegenständen ist V(2,6) = 8. Bei Kapazität 2 kannst du nur den ersten nehmen, also V(2,2) = 1.',
          'Vergleiche beim dritten das Auslassen, 8, mit dem Mitnehmen, 8+V(2,2) = 9.',
          'Nimm die Gegenstände 1 und 3. Das Gewicht ist 6 und der Wert <strong>9</strong>.'
        ], { task: "Bestimme für W = 6 und die Gegenstände (Gewicht, Wert) (2,1), (3,7), (4,8) den maximalen Wert des 0–1-Rucksacks." })}
        <p>Beim fraktionalen Rucksack darfst du einen Teil eines Gegenstands nehmen. Sortiere die Gegenstände nach Wert pro Gewichtseinheit. Der Tausch gleichen Gewichts zugunsten eines größeren Verhältnisses erhält die Kapazität und erhöht den Wert.</p>
        ${equation(subscript('r', 'i'), '=', fraction(subscript('v', 'i'), subscript('w', 'i')))}
        ${worked('Fraktionaler Rucksack', [
          'Sortiere die Gegenstände nach Wert pro Gewichtseinheit.' + equation(fraction(10, 2), '= 5,', fraction(9, 3), '= 3,', fraction(8, 4), '= 2'),
          'Die ersten beiden Gegenstände belegen 2 + 3 = 5 Gewichtseinheiten. Es bleibt 1 Kapazitätseinheit, das ist ein Viertel des dritten Gegenstands.',
          'Addiere die Werte der ganzen Gegenstände und des gewählten Anteils.' + equation('10 + 9 +', fraction(1, 4), '· 8 = 21')
        ], { task: 'Bestimme für W = 6 und die Paare (Gewicht, Wert) (2,10), (3,9), (4,8) den optimalen Wert des fraktionalen Rucksacks.' })}
        ${fast('Bei 0–1 mit zwei oder drei Gegenständen kannst du alle passenden Mengen vergleichen, wenn die Aufgabe nur das Optimum verlangt. Verlangt sie die Tabelle, verwende V(i,j). Braucht eine Implementierung nur den Wert, durchläuft die eindimensionale DP die Kapazität von W abwärts bis w<sub>i</sub>.')}`),
      topic('Restaurantproblem', 'Restaurant placement problem', '58–60',
        'Wählst du den Standort i, fällt der benachbarte i−1 weg. Addiere also den Gewinn zur besten Lösung bis i−2 und vergleiche mit dem Auslassen von Standort i.', `
        <p>Sind die Standorte 1 km voneinander entfernt und müssen zwei Restaurants mindestens 2 km Abstand haben, sind benachbarte Standorte unvereinbar. Speichere in M(i) den besten Gewinn bis i. Vergleiche M(i−1) beim Auslassen und p<sub>i</sub>+M(i−2) beim Wählen, mit M(0)=0 und M(1)=p₁ für positive Gewinne.</p>
        ${worked('Restaurantproblem', [
          'M(1)=4 i M(2)=max(4,5)=5.',
          'M(3)=max(5,4+4)=8. M(4)=max(8,5+7)=12.',
          'Bei 4 hat das Wählen gewonnen, also gehe zurück zu 2. Auch dort gewinnt das Wählen. Die Standorte 2 und 4 ergeben <strong>12</strong>.'
        ], { task: "Wähle für die Gewinne [4, 5, 4, 7] die Standorte mit dem größten Gesamtgewinn bei mindestens 2 km Abstand zwischen den Restaurants. Die Standorte liegen je 1 km auseinander." })}`)
    ]
  },
  P06: {
    englishTitle: 'Amortized Analysis',
    intro: 'Die amortisierte Analyse beschränkt die Kosten einer ganzen Folge von Operationen. Eine einzelne Operation kann teuer sein, aber du musst erklären, wie oft ein solcher Aufwand tatsächlich auftritt.',
    topics: [
      topic('Aggregatmethode · Stapel, Zähler und STACKCOPY', 'Aggregate analysis of stacks and binary counters', '4–16, 24',
        'Beim Zählen ab null wechselt das Bit mit Index i einmal pro 2ⁱ Inkremente. Zähle für n Schritte die vollen Blöcke der Größe 2ⁱ.', `
        <p>Auf einem leeren Stapel wird jedes Element einmal hinzugefügt und höchstens einmal entfernt. Gibt es p PUSH-Operationen und q tatsächliche Entfernungen, gilt q ≤ p, also sind die Kosten p+q ≤ 2p ≤ 2n. MULTIPOP(k) auf einem Stapel der Höhe s führt min(k,s) Entfernungen aus. Wird alle k Operationen eine Kopie eines Stapels der Kapazität k angefertigt, beträgt die zusätzliche Arbeit höchstens k⌊n/k⌋ ≤ n.</p>
        ${worked('Inkremente eines Binärzählers', [
          '000 → 001 → 010 → 011 → 100. Nach Inkrementen sind das 1, 2, 1 und 3 Bitwechsel.',
          'Rechne bitweise ⌊4/1⌋ + ⌊4/2⌋ + ⌊4/4⌋ = 4+2+1 = <strong>7</strong>.',
          'Allgemein wechselt Bit i ausgehend von lauter Nullen ⌊n/2<sup>i</sup>⌋-mal. Die geometrische Summe ergibt insgesamt weniger als 2n, also O(1) amortisiert.'
        ], { lab: "counter" })}
        ${fast('Zähle für die Summe der Bitwechsel über n Inkremente ab 0 bitweise, wenn n mehr als einige Schritte beträgt. Lies für eine konkrete Änderung ab, wie viele abschließende Einsen zu Nullen werden, und prüfe, ob ein Bit zu einer Eins wird.')}`),
      topic('Buchungsmethode und Potentialmethode', 'Accounting and potential methods', '17–35',
        'Schreibe immer Potential danach minus Potential davor. Ein Absinken des Potentials deckt einen Teil der tatsächlichen Kosten, genau wie das Aufbrauchen gespeicherten Guthabens.', `
        <p>Berechne bei der Buchungsmethode den Überschuss im Voraus und zeige, dass das Guthaben zu keinem Zeitpunkt negativ ist. Berechne für den Stapel PUSH = 2, POP und MULTIPOP = 0. Eine Einheit bleibt am Element für dessen Entfernung. Berechne für den Zähler 2 für einen Übergang 0→1 und verbrauche das Guthaben bei 1→0.</p>
        ${equation(subscript('a', 'i'), '=', subscript('c', 'i'), '+ Φ(', subscript('D', 'i'), ') − Φ(', subscript('D', 'i−1'), ')')}
        <p>In der Summe heben sich die inneren Differenzen auf, und es bleibt Σa = Σc + Φ<sub>n</sub> − Φ₀. Wähle bei leerem Start Φ₀ = 0 und beweise Φ ≥ 0. Verwende für den Stapel Φ = Anzahl der Elemente, für den Zähler Φ = Anzahl der Einsen.</p>
        ${worked('Potential eines Binärzählers', [
          'Die tatsächlichen Kosten sind c = 3. Zwei Einsen werden zu Nullen, eine Null wird zu einer Eins.',
          'Das Potential ändert sich von 2 auf 1, also ΔΦ = −1.',
          'Die amortisierten Kosten sind a = 3 − 1 = <strong>2</strong>.'
        ], { task: "Berechne für das Inkrement 011 → 100 die tatsächlichen und die amortisierten Kosten mit Φ = Anzahl der Einsen." })}
        ${fast('Beim Zähler heben sich die Übergänge 1→0 zwischen den tatsächlichen Kosten und dem Absinken des Potentials auf. Es bleibt a = 2·Anzahl der Übergänge 0→1. Läuft der Zähler über, ist diese Anzahl 0.')}`),
      topic('Dynamische Tabelle mit Erweiterung und Verkleinerung', 'Dynamic table expansion and contraction', '37–63',
        'Wenn du die Tabelle gerade gefüllt hast, schreibst du ein einzelnes Element. Das Kopieren erfolgt beim nächsten Einfügen in eine bereits volle Tabelle.', `
        <p>Die Anzahl der Elemente ist num, die Kapazität ist size. Der Lastfaktor zeigt, welcher Teil der Kapazität belegt ist. Du erweiterst, wenn die Tabelle vor INSERT voll ist. Beim Erweitern kopierst du die alten Elemente und fügst das neue hinzu.</p>
        ${equation('α =', fraction('num', 'size'))}
        <p>Addiere bei reinen Einfügungen n Grundschreibvorgänge und die geometrische Summe des Kopierens. Die Gesamtkosten sind kleiner als 3n.</p>
        <p>Bei Löschungen lässt die Verkleinerungsschwelle ${notation(fraction(1, 4))} einen Abstand zur Erweiterungsschwelle. Prüfe sie im Beispiel aus den Folien vor DELETE. Beim Verkleinern kopierst du die verbleibenden Elemente. Prüfe das Potential für den Zustand vor und nach der Operation.</p>
        ${table(['Auslastung', 'Potential Φ'], [
          [notation('α ≥', fraction(1, 2)), notation('2·num − size')],
          [notation('α <', fraction(1, 2)), notation(fraction('size', 2), '− num')]
        ], 'Potential einer Tabelle mit Einfügen und Löschen')}
        ${worked('Erweiterung und Verkleinerung einer Tabelle', [
          'INSERT von (8,8) nach (9,16): c = 8+1, Φ davor = 8, Φ danach = 2. Also a = 9+2−8 = <strong>3</strong>.',
          'DELETE von (4,16), mit Schwelle 1/4 vor dem Löschen: danach ist es (3,8), c = 1+3. Φ davor = 8−4 = 4, Φ danach = 4−3 = 1. Also a = 4+1−4 = <strong>1</strong>.',
          'Verwendet die Aufgabe die Schwelle 1/4 nach dem Löschen, lautet das Beispiel (5,16) → (4,8). Dann sind c=5, Φ davor=3, Φ danach=0, also a=<strong>2</strong>.'
        ], { task: "Berechne die amortisierten Kosten von INSERT ab (8,8) und DELETE ab (4,16). Das Paar bezeichnet (num,size). Prüfe bei DELETE die Schwelle 1/4 vor dem Löschen." })}
        ${fast('Für die Komplexität einer Folge reiner INSERTs genügt es, n Grundeinfügungen plus die geometrische Summe des Kopierens zu notieren. Erstelle für konkrete amortisierte Kosten eine Tabelle mit dem Zustand davor und danach, den tatsächlichen Kosten und der Potentialdifferenz.')}`),
      topic('Zusatzaufgabe · ADD und DECREMENT', 'Amortized cost of add and decrement operations', '64–67',
        'Sieh dir bei DECREMENT an, wie viele Einträge besucht wurden. Der Wert jedes Eintrags sinkt um 1, daher deckt das Absinken des Potentials die Kosten des Durchlaufs.', `
        <p>ADD erzeugt einen Knoten mit dem Wert 2. DECREMENT durchläuft die Liste, vermindert jeden Knoten und löscht Nullen. Jeder eingefügte Knoten wird höchstens zweimal bearbeitet, daher kosten alle n Aufrufe insgesamt O(n).</p>
        ${worked('Potential der Operationen ADD und DECREMENT', [
          'Zwei Additionen ergeben die Zustände [] → [2] → [2,2]. Die Potentiale sind 0, 2 und 4. Jede Addition hat a = 1+2 = 3.',
          'Zwei Verminderungen ergeben [2,2] → [1,1] → []. Jede besucht zwei Knoten und senkt Φ um 2, also a = 2−2 = 0, wenn das Löschen in den Besuchskosten enthalten ist.',
          'Insgesamt c = 1+1+2+2 = 6 und a = 3+3+0+0 = 6. Berechnet die Aufgabe das Löschen zusätzlich gesondert, rechne es in c ein und übernimm den Wert a = 0 nicht ungeprüft.'
        ], { task: "Führe ausgehend von einer leeren Liste ADD, ADD, DECREMENT, DECREMENT aus. Verwende Φ gleich der Summe der Werte in der Liste." })}`)
    ]
  }
};

