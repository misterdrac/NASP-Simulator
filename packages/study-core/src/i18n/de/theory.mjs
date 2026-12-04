import { seeded, single } from './problem-format.mjs';
import { extraTheory } from './theory-extra.mjs';
import { theoryScenarios } from './theory-scenarios.mjs';

// Jeder Eintrag enthält ein Thema, eine Referenz, die Frage, die richtige Antwort, drei Distraktoren, einen Hinweis und eine Erklärung.
const byLecture = {
  P01: [
    ['Asymptotische Notation', '§ P01.1', 'Was muss für f(n) ∈ O(g(n)) gezeigt werden?', 'Es gibt c > 0 und n₀, sodass 0 ≤ f(n) ≤ c·g(n) für jedes n ≥ n₀ gilt.', [
      'Für jedes c > 0 gilt mit demselben n₀ f(n) < c·g(n).',
      'Es gibt c > 0 und n₀, sodass c·g(n) ≤ f(n) für jedes n ≥ n₀ gilt.',
      'Das Verhältnis f(n)/g(n) muss gegen null streben.'
    ], 'Verlangt wird eine einzige obere Schranke ab einer gewissen Schwelle.', 'Wähle eine positive Konstante c und eine Schwelle n₀. Ab der Schwelle liegt f unterhalb von c·g.'],
    ['Asymptotische Notation', '§ P01.1', 'Welche Kombination ergibt Θ(g(n))?', 'Gleichzeitig O(g(n)) und Ω(g(n)).', ['Gleichzeitig o(g(n)) und Ω(g(n)).', 'O(g(n)) allein genügt.', 'Ω(g(n)) allein genügt.'],
      'Eine scharfe Schranke begrenzt das Wachstum von beiden Seiten.', 'Θ bedeutet, dass dieselbe Funktion sowohl eine obere als auch eine untere asymptotische Schranke der Ordnung g hat.'],
    ['Asymptotisches Verhältnis', '§ P01.2', 'Wenn f und g für großes n positiv sind und f(n)/g(n) → +∞, welche strikte Schranke folgt?', 'f(n) ∈ ω(g(n)).', ['f(n) ∈ o(g(n)).', 'f(n) ∈ Θ(g(n)).', 'f(n) ∈ O(g(n)).'],
      'Das Verhältnis übersteigt mit der Zeit jede feste positive Konstante.', 'Für jedes c > 0 gilt ab einer Schwelle f/g > c. Das ist die Bedingung für ω.'],
    ['Asymptotische Notation', '§ P01.1–2', 'Welches Beispiel zeigt, dass f ∈ O(g) nicht f ∈ o(g) impliziert?', 'f(n) = n, g(n) = n.', ['f(n) = 1, g(n) = n.', 'f(n) = n, g(n) = n².', 'f(n) = log₂ n, g(n) = n.'],
      'Suche ein nach oben beschränktes Verhältnis, das nicht gegen null strebt.', 'Für f(n) = g(n) = n ist das Verhältnis 1. Das ergibt O, während klein-o ein gegen null strebendes Verhältnis verlangt.'],
    ['Logarithmen', '§ P01.3', 'Was bedeutet die Schreibweise log²n in der Aufgabensammlung?', '(log₂ n)²', ['log₂ n', 'log₄ n', 'log₂(n²)'],
      'Unterscheide den Exponenten über log von der Basis darunter.', 'In den Vorlesungen bezeichnet log den log₂. Die hochgestellte Zwei quadriert das gesamte Ergebnis des Logarithmus.'],
    ['Code-Analyse', '§ P01.4', 'Welche Berechnung deckt die redundante Zahl auf, wenn jede Zahl 1,…,n einmal und eine zweimal vorkommt?', 'Summe der Eingabe − n(n+1)/2', ['Summe der Eingabe − n', 'Summe der Eingabe / n', 'n(n+1)/2 − Summe der Eingabe'],
      'Vergleiche die tatsächliche Summe mit der Summe, wenn jede Zahl nur einmal vorkäme.', 'Die reguläre Summe ist n(n+1)/2. Der verbleibende Überschuss entspricht dem zweiten Auftreten der redundanten Zahl.']
  ],
  P02: [
    ['Master-Theorem', '§ P02.3', 'Welche zwei Ausdrücke werden in der Form des Master-Theorems für T(n) = aT(n/b) + f(n) aus den Vorlesungen verglichen?', 'a·f(n/b) und f(n).', ['a·f(n) und f(n/b).', 'T(n) und f(n/b).', 'a·T(n/b) und T(n).'],
      'Vergleiche die nichtrekursive Arbeit der Wurzel mit der aller Knoten der nächsten Ebene.', 'An der Wurzel betragen die Kosten f(n). Die nächste Ebene hat a Teilprobleme, jedes mit den Kosten f(n/b).'],
    ['Master-Theorem', '§ P02.3', 'Was bedeutet der mittlere Fall in der Form des Master-Theorems von den Folien?', 'a·f(n/b) = f(n) für hinreichend großes n.', ['Das Verhältnis a·f(n/b)/f(n) überschreitet irgendwann 1.', 'Das Verhältnis a·f(n/b)/f(n) strebt gegen 0.', 'Es genügt, dass das Verhältnis a·f(n/b)/f(n) gegen 1 strebt.'],
      'Prüfe, ob die Bedingung eine exakte Gleichheit oder nur ein Grenzwert ist.', 'Der mittlere Fall verwendet in dieser Form Gleichheit. Allein der Grenzwert 1 kann einen Baum oder eine Substitution erfordern.'],
    ['Rekursionsbaum', '§ P02.2', 'Wie viele Teilprobleme gibt es auf der i-ten vollen Ebene des Baums für T(n) = aT(n/b) + f(n)?', 'aⁱ', ['bⁱ', 'a·i', 'n/bⁱ'],
      'Jeder Knoten erzeugt a Kinder. Die Wurzel liegt auf Ebene null.', 'Man beginnt mit einem Knoten. Jede volle Ebene multipliziert die Knotenzahl mit a, also sind es aⁱ.'],
    ['Vollständige Induktion', '§ P02.1', 'Welche Reihenfolge ist richtig, wenn man eine Formel für eine Rekursion durch starke Induktion beweist?', 'Basisfälle prüfen, die Aussage für kleinere Indizes annehmen, sie im Schritt für n einsetzen.', [
      'Die Aussage für n in sich selbst einsetzen und dann nur die Schlussfolgerung prüfen.',
      'Einige aufeinanderfolgende Werte prüfen und auf alle größeren Indizes schließen.',
      'Die Aussage für größere Indizes annehmen und die Basisfälle weglassen.'
    ], 'Kürzere rekursive Aufrufe stützen sich auf bereits bewiesene Fälle.', 'Die Basisfälle starten den Beweis. Im Schritt werden kleinere Argumente durch einen Ausdruck ersetzt, der durch die Induktionsannahme gerechtfertigt ist.'],
    ['Rekursionsbaum', '§ P02.2', 'Wenn die Kosten jeder vollen Ebene Θ(n) betragen und es Θ(log n) Ebenen gibt, wie groß ist die Summe dieser Kosten?', 'Θ(n log n)', ['Θ(n)', 'Θ(log n)', 'Θ(n²)'],
      'Addiere alle Ebenen mit gleicher Kostenordnung.', 'Θ(log n) Ebenen mit jeweils Kosten der Ordnung n ergeben Gesamtkosten der Ordnung n log n.'],
    ['Master-Theorem', '§ P02.2–3', 'Welche Rekursion hat direkt die Form aT(n/b) + f(n)?', '3T(n/2) + n²', ['T(n/3) + T(2n/3) + n', 'T(n−1) + T(n−2) + 1', '2T(√n) + n'],
      'Alle rekursiven Aufrufe müssen dieselbe Größe n/b mit festem b haben.', 'Nur 3T(n/2) + n² hat drei gleiche Aufrufe der Größe n/2 und f(n) = n².']
  ],
  P03: [
    ['Verschiebungsoperator', '§ P03.1', 'Wenn T = ⟨T₀,T₁,T₂,…⟩, was ergibt LT?', '⟨T₁,T₂,T₃,…⟩', ['⟨0,T₀,T₁,…⟩', '⟨2T₀,2T₁,2T₂,…⟩', '⟨T₂,T₃,T₄,…⟩'],
      'Die Verschiebung L nimmt den nächsten Wert der Folge.', 'LT enthält am Index n den Wert Tₙ₊₁. Zwei aufeinanderfolgende Verschiebungen ergäben L²T.'],
    ['Annihilatoren', '§ P03.1', 'Welche Lösungsform entspricht dem Faktor (L−3)² ohne weitere Faktoren?', '(c₁n + c₂)·3ⁿ', ['c₁·3ⁿ + c₂·2ⁿ', '(c₁n² + c₂)·3ⁿ', 'c₁·6ⁿ + c₂'],
      'Eine doppelte Wurzel erlaubt ein Polynom vom Grad 1 vor der Potenz.', 'Die Wurzel 3 ergibt 3ⁿ. Die Vielfachheit 2 ergibt zwei Terme c₁n·3ⁿ und c₂·3ⁿ.'],
    ['Annihilatoren', '§ P03.2', 'Welcher Operator vernichtet den inhomogenen Term n·2ⁿ?', '(L−2)²', ['L−2', '(L−1)²', 'L²−2'],
      'Die Basis der Potenz liefert die Wurzel. Der Polynomgrad bestimmt die Vielfachheit.', 'Ein Faktor L−2 senkt den Grad von 1 auf 0. Der zweite vernichtet das verbleibende konstante Vielfache von 2ⁿ.'],
    ['Anfangsbedingungen', '§ P03.2', 'Was ist zu tun, wenn die Anwendung des Annihilators die Ordnung der Rekursion erhöht und weitere Anfangswerte benötigt werden?', 'Sie aus der ursprünglichen Rekursion berechnen.', ['Alle zusätzlichen Werte auf 0 setzen.', 'Den zuletzt gegebenen Wert abschreiben.', 'Sie beliebig zuweisen und dann den führenden Term prüfen.'],
      'Der vergrößerte Operator liefert mehr Kandidaten als die ursprüngliche Rekursion.', 'Die ursprüngliche Rekursion und die gegebenen Anfangswerte bestimmen alle weiteren für die Konstanten benötigten Werte.'],
    ['Entwicklung zu einer Summe', '§ P03.3', 'Welche Entwicklung gilt für T(n) = T(n−1) + 1/n mit T(0) = 1?', '1 + Σ von j=1 bis n (1/j)', ['Σ von j=1 bis n (1/j)', '1 + Σ von j=2 bis n (1/j)', '1 + n·(1/n)'],
      'Jede Verkleinerung des Arguments liefert einen neuen Summanden. Behalte T(0).', 'Zuerst wird 1/n addiert, dann 1/(n−1) bis 1/1, und es bleibt T(0) = 1.'],
    ['Variablentransformation', '§ P03.4', 'Wenn wir n = 2ⁱ und t(i) = T(2ⁱ) einführen, wie schreibt man T(√n)?', 't(i/2)', ['t(i−1)', 't(√i)', 't(i) / 2'],
      'Die Wurzel halbiert den Exponenten in der Zweierpotenz.', '√(2ⁱ) = 2^(i/2). Das Argument der transformierten Funktion ist daher i/2.']
  ],
  P04: [
    ['String-Alignment', '§ P04.2', 'Was bezeichnet E(i,j) beim Alignment?', 'Den Editierabstand zwischen den Präfixen der Längen i und j.', [
      'Die Spaltenanzahl jedes optimalen Alignments.',
      'Die Anzahl nicht übereinstimmender Zeichen nur auf der Diagonale.',
      'Die Länge der gemeinsamen Teilfolge der Präfixe.'
    ], 'Die Indizes bestimmen, wie viele Anfangszeichen beider Strings wir betrachten.', 'E(i,j) speichert die kleinsten Gesamtkosten der Änderungen zwischen diesen beiden Präfixen.'],
    ['String-Alignment', '§ P04.2', 'Wie viel addiert in der Formel für E(i,j) die Diagonale bei zwei gleichen Zeichen?', 'Kosten 0 und eine Alignment-Spalte.', ['Kosten 0 und null Alignment-Spalten.', 'Kosten 1 und eine Alignment-Spalte.', 'Kosten 1 und zwei Alignment-Spalten.'],
      'Unterscheide die Kosten eines Zuges von der Anzahl der Positionen in den ausgerichteten Strings.', 'Eine Übereinstimmung ist kostenlos. Sie richtet dennoch diese beiden Zeichen in einer Spalte aus.'],
    ['String-Alignment', '§ P04.2', 'Wie viel kostet der tabellarische Algorithmus für das optimale Alignment von Strings der Längen m und n?', 'Θ(mn) Zeit.', ['Θ(m+n) Zeit.', 'Θ(min(m,n)) Zeit.', 'Θ(log m + log n) Zeit.'],
      'Zähle die inneren Zellen und die Arbeit pro Zelle.', 'Die Tabelle hat m·n innere Zellen. In jeder wird in konstanter Zeit der kleinste von drei Kandidaten gewählt.'],
    ['Längste gemeinsame Teilfolge', '§ P04.3', 'Was bedeutet es, dass eine Folge eine gemeinsame Teilfolge zweier Strings ist?', 'Sie kommt in beiden in derselben Reihenfolge vor, gegebenenfalls mit Lücken.', ['Sie muss in beiden zusammenhängend vorkommen.', 'Es genügt, dass die Zeichen in beliebiger Reihenfolge vorkommen.', 'Sie muss immer mit dem ersten Zeichen beider Strings beginnen.'],
      'Zeichenreihenfolge und Zusammenhang sind zwei verschiedene Bedingungen.', 'Eine Teilfolge bewahrt die relative Reihenfolge und erlaubt, Zeichen zwischen den gewählten auszulassen.'],
    ['Längste gemeinsame Teilfolge', '§ P04.3', 'Wie erhält man bei der LGT c(i,j), wenn sich die letzten Zeichen zweier Präfixe unterscheiden?', 'max{c(i−1,j), c(i,j−1)}', ['min{c(i−1,j), c(i,j−1)}', 'c(i−1,j−1) + 1', 'c(i−1,j) + c(i,j−1)'],
      'Behalte den besseren der beiden Versuche, die jeweils ein Präfix um eins verkürzen.', 'Zwei verschiedene letzte Zeichen fügen kein gemeinsames Zeichen hinzu. Wähle das größere Ergebnis nach dem Auslassen eines von ihnen.'],
    ['Optimale Klammerung', '§ P04.4', 'Was versuchen wir durch die Klammerung eines Matrixprodukts zu minimieren?', 'Die Anzahl der Skalarmultiplikationen.', ['Die Anzahl der Matrizen im Ergebnis.', 'Die Anzahl der Elemente der Endmatrix.', 'Die größte Dimension einer gegebenen Matrix.'],
      'Die Berechnungsreihenfolge verändert die Dimensionen der Zwischenergebnisse.', 'Produkte sind assoziativ. Klammern können die Kosten des Zwischenschritts p·q·r ändern, ohne die Endmatrix zu verändern.']
  ],
  P05: [
    ['Aktivitätenauswahl', '§ P05.1', 'Welches Kriterium liefert die optimale Anzahl kompatibler Aktivitäten?', 'Frühestes Ende unter den aktuell kompatiblen.', ['Frühester Beginn unter den aktuell kompatiblen.', 'Kürzeste Dauer unter den aktuell kompatiblen.', 'Spätestes Ende unter den aktuell kompatiblen.'],
      'Versuche, möglichst viel Zeit für alles Folgende zu lassen.', 'Das früheste Ende kann die erste Aktivität eines optimalen Plans ersetzen, ohne spätere Aktivitäten zu verlieren.'],
    ['Huffman-Code', '§ P05.2', 'Welche Knoten verbindet ein Schritt des Huffman-Verfahrens?', 'Die zwei aktuell mit dem kleinsten Gewicht.', ['Die zwei aktuell mit dem größten Gewicht.', 'Nur zwei ursprüngliche Blätter.', 'Den leichtesten und den schwersten Knoten.'],
      'Die Prioritätswarteschlange entnimmt jedes Mal das Minimum.', 'Entnimm zwei Minima, erzeuge einen Elternknoten mit der Summe ihrer Gewichte und lege ihn zurück in die Warteschlange.'],
    ['Huffman-Code', '§ P05.2', 'Was stellt δᵢ in den Kosten C = Σ fᵢδᵢ dar?', 'Die Tiefe des Blattes von Zeichen i, also die Länge seines Codes.', ['Die Häufigkeit von Zeichen i.', 'Das Gewicht des Elternknotens von Zeichen i.', 'Die Anzahl verschiedener Codes der Länge i.'],
      'Der Code eines Blattes wird als Pfad von der Wurzel gelesen.', 'Jede Kante auf dem Pfad fügt ein Bit hinzu. Die Anzahl der Kanten bis zum Blatt ist δᵢ.'],
    ['Huffman-Code', '§ P05.2', 'Was bleibt gleich, wenn gleiche Gewichte im Huffman-Algorithmus unterschiedlich aufgelöst werden?', 'Die minimalen Gesamtkosten C.', ['Der Code jedes einzelnen Zeichens.', 'Die genaue Reihenfolge der Blätter.', 'Die Tiefe jedes einzelnen Zeichens.'],
      'Zwei verschiedene optimale Bäume können unterschiedliche Codezuordnungen haben.', 'Die Wahl zwischen gleichen Gewichten ändert die minimale Summe Σ fᵢδᵢ nicht. Einzelne Codes können sich unterscheiden.'],
    ['0–1-Rucksack', '§ P05.3', 'In welche Zeile der DP-Tabelle gehen wir beim 0–1-Rucksack, nachdem Gegenstand i genommen wurde?', 'In Zeile i−1 mit der Restkapazität j−wᵢ.', ['In Zeile i mit der Kapazität j−wᵢ.', 'In Zeile i−1 mit der Kapazität j+wᵢ.', 'In dieselbe Zeile i mit derselben Kapazität j.'],
      'Jeden Gegenstand kann man höchstens einmal nehmen.', 'Nach dem Nehmen bleiben nur die ersten i−1 Gegenstände und die um das Gewicht wᵢ verringerte Kapazität.'],
    ['Bruchrucksack', '§ P05.4', 'Welches Greedy-Kriterium wird für den Bruchrucksack verwendet?', 'Absteigendes Verhältnis von Wert zu Gewicht vᵢ/wᵢ.', ['Absteigende Reihenfolge der Werte vᵢ.', 'Aufsteigende Reihenfolge der Gewichte wᵢ.', 'Aufsteigendes Verhältnis von Wert zu Gewicht vᵢ/wᵢ.'],
      'Ein Gegenstand kann auch teilweise genommen werden. Man betrachtet den Wert pro Kapazitätseinheit.', 'Nimm den größten Wert pro Gewichtseinheit. Vom letzten Gegenstand nimm den Anteil, der hineinpasst.']
  ],
  P06: [
    ['Amortisierte Analyse', '§ P06.1', 'Was liefert die Aggregatmethode, wenn die Gesamtkosten von n Operationen höchstens T(n) betragen?', 'Eine amortisierte obere Schranke T(n)/n pro Operation in der Folge.', ['Die tatsächlichen Kosten T(n)/n für jede einzelne Operation.', 'Die erwarteten Kosten für eine zufällig gewählte Eingabe.', 'Die Worst-Case-Kosten einer einzelnen Operation gleich T(n)/n.'],
      'Verteile die Gesamtkosten der Folge auf ihre Operationen.', 'Das Aggregat liefert eine obere Schranke pro Operation im amortisierten Sinn. Eine einzelne teure Operation darf mehr kosten.'],
    ['Buchungsmethode', '§ P06.2', 'Welche Bedingung müssen die Guthaben in der Buchungsmethode erfüllen?', 'Das Gesamtguthaben ist nach jedem Präfix der Operationen nichtnegativ.', ['Das Gesamtguthaben muss nur am Ende nichtnegativ sein.', 'Jede Operation hat gleiche tatsächliche und berechnete Kosten.', 'Die Berechnung jeder Operation muss größer sein als ihre tatsächlichen Kosten.'],
      'Das angesparte Guthaben muss im Moment der Zahlung bereits verfügbar sein.', 'Die Nichtnegativität des Guthabens in jedem Präfix garantiert, dass die bisherigen Berechnungen alle tatsächlichen Kosten decken.'],
    ['Potenzialmethode', '§ P06.3', 'Welche Formel liefert die amortisierten Kosten aᵢ?', 'cᵢ + Φᵢ − Φᵢ₋₁', ['cᵢ − Φᵢ + Φᵢ₋₁', 'cᵢ + Φᵢ + Φᵢ₋₁', 'Φᵢ − cᵢ'],
      'Zu den tatsächlichen Kosten wird die Potenzialänderung von vorher nach nachher addiert.', 'Das neue Potenzial ist Φᵢ, das alte Φᵢ₋₁. Sinkt das Potenzial, verringert das freigesetzte Potenzial die amortisierten Kosten.'],
    ['Potenzialmethode', '§ P06.3', 'Warum hat bei einem Stack mit Φ(S) = |S| MULTIPOP, das r Elemente entfernt, amortisierte Kosten 0?', 'Die tatsächlichen Kosten sind r, und das Potenzial sinkt um r.', ['Die tatsächlichen Kosten sind 0, weil es ein einziger Befehl ist.', 'Das Potenzial steigt um r, und die tatsächlichen Kosten sind r.', 'Das Potenzial bleibt gleich, weil es dieselbe Struktur ist.'],
      'Das Potenzial ist die Anzahl der Elemente vorher beziehungsweise nachher.', 'Das Entfernen von r Elementen kostet r. Die Potenzialänderung ist −r, also r + (−r) = 0.'],
    ['Dynamische Tabelle', '§ P06.5', 'Warum betragen die Gesamtkosten von n Einfügungen in eine sich verdoppelnde dynamische Tabelle Θ(n)?', 'Bei n Schreibvorgängen ist die geometrische Summe der Kopien kleiner als 2n.', ['Weil keine Einfügung mehr als eine Operation kostet.', 'Bei jeder Einfügung wird dieselbe Anzahl Elemente kopiert.', 'Die Anzahl der Kopien ist Θ(n log n), also dominiert das Schreiben.'],
      'Die Kapazitäten 1, 2, 4, … werden nur beim Erweitern kopiert.', 'Es braucht n Schreibvorgänge, und alle alten Kapazitäten von 1 bis zur letzten kleineren als n summieren sich zu weniger als 2n.'],
    ['Dynamische Tabelle', '§ P06.6', 'Was ist der Grund für die Schrumpfschwelle bei etwa 1/4 Füllgrad?', 'Der Abstand zur Erweiterungsschwelle verringert häufiges abwechselndes Kopieren.', ['Dann können alle Elemente ohne jedes Kopieren behalten werden.', 'Die tatsächlichen Kosten jedes Löschens werden dadurch 1.', 'Die Tabelle bleibt dann immer genau halb voll.'],
      'Überlege, was geschähe, wenn wenige Einfügungen und Löschungen ständig dieselbe Schwelle überschritten.', 'Bei getrennten Schwellen müssen zwischen den Kapazitätsänderungen genug Operationen liegen, um das nächste Kopieren zu bezahlen.']
  ],
  P07: [
    ['Verkettetes Hashing', 'Folie 13–14', 'Wohin fügt CH-Insert(T,x) bei einer Kollision x ein?', 'An den Anfang der verketteten Liste T[h(key(x))].', ['An das Ende der verketteten Liste T[h(key(x))].', 'In den ersten freien Platz nach T[h(key(x))].', 'In den vorherigen Platz T[h(key(x))−1].'],
      'Eine Kollision wird durch eine Liste innerhalb desselben Faches gelöst.', 'Alle auf dasselbe Fach abgebildeten Elemente teilen sich eine Liste. CH-Insert fügt x an deren Anfang ein.'],
    ['Belegungsfaktor', 'Folie 14–17', 'Was bedeutet α = n/m beim verketteten Hashing?', 'Die durchschnittliche Anzahl Elemente pro Fach.', ['Der Prozentsatz belegter Fächer.', 'Die längste Liste in der Tabelle.', 'Die maximale Anzahl Fächer für einen einzelnen Wert.'],
      'n ist die Anzahl der Schlüssel und m die Anzahl der Fächer.', 'Die Anzahl aller Elemente geteilt durch die Anzahl der Fächer ergibt die durchschnittliche Listenlänge. α kann größer als 1 sein.'],
    ['Verkettetes Hashing', 'Folie 15–17', 'Was ist der schlechteste Fall für CH-Search?', 'Alle Schlüssel werden auf ein Fach abgebildet, sodass die Suche Θ(n) dauern kann.', [
      'Jeder Schlüssel liegt in einem eigenen Fach, sodass die Suche Θ(n) dauert.',
      'Die Fächer sind gleichmäßig gefüllt, sodass jede Suche Θ(log n) dauert.',
      'Ein leeres Fach bedeutet, dass alle Listen untersucht werden müssen.'
    ], 'CH-Search untersucht nur die Liste h(k). Wie kann sie die längste sein?', 'Landen alle n Schlüssel in derselben Liste, kann der gesuchte Schlüssel der letzte sein oder fehlen.'],
    ['Hashfunktion', 'Folie 18–19', 'Wie lautet das Hashing mit dem Divisionsrest?', 'h(k) = k mod m', ['h(k) = m mod k', 'h(k) = k/m', 'h(k) = (k + m) / 2'],
      'Die Indizes laufen von 0 bis m−1.', 'Der Rest der Division des Schlüssels k durch die Fächerzahl m ergibt einen gültigen Index.'],
    ['Skip-Liste', 'Folie 22, 27', 'Was gilt für jeden Schlüssel in einer Skip-Liste?', 'Der Schlüssel ist in L₁, und Kopien auf höheren Listen hängen von den Ergebnissen ab.', ['Der Schlüssel ist nur in einer zufällig gewählten Liste.', 'Der Schlüssel muss immer in L₁ und L₂ sein.', 'Der Schlüssel existiert nur auf der höchsten Liste, die er erreicht hat.'],
      'Das Einfügen beginnt vor dem ersten Aufruf von rand().', 'Die untere Liste L₁ enthält alle Schlüssel. Jeder weitere Erfolg fügt eine Kopie eine Ebene höher hinzu.'],
    ['Skip-Liste', 'Folie 24–25, 35', 'Wo beginnt die Suche in einer Skip-Liste?', 'Am Kopf der höchsten Liste.', ['Am Ende der niedrigsten Liste.', 'Am Kopf der niedrigsten Liste.', 'Am letzten Schlüssel der höchsten Liste.'],
      'Die Suche nutzt zuerst die längsten Sprünge.', 'Sie beginnt auf der höchsten Liste. Die Suche steigt ab, wenn ein Schritt nach rechts den gesuchten Schlüssel überschreiten würde.']
  ],
  P08: [
    ['Durchlauf eines geordneten Baums', 'Folie 6–8', 'Was gibt INORDER() nach dem Durchlauf des ersten Teilbaums eines geordneten Baums aus?', 'Die Wurzel, dann die übrigen Teilbäume der Reihe nach.', ['Alle übrigen Teilbäume, die Wurzel am Ende.', 'Die Wurzel, dann die übrigen Teilbäume in umgekehrter Reihenfolge.', 'Nur den ersten Knoten jedes folgenden Teilbaums.'],
      'Für einen geordneten Baum gilt die Definition auf der Folie auch, wenn die Wurzel mehr als zwei Kinder hat.', 'INORDER durchläuft T₁, gibt die Wurzel aus und durchläuft dann der Reihe nach T₂,…,Tₖ.'],
    ['Ebene und Höhe', 'Folie 6–7', 'Wie ist die Ebene eines Knotens definiert?', 'Durch die Anzahl der Kanten von der Wurzel zum Knoten.', ['Durch die Anzahl der Kanten vom Knoten zu seinem tiefsten Blatt.', 'Durch die Anzahl seiner Kinder.', 'Durch die Anzahl der Knoten auf seiner Ebene.'],
      'Die Ebene der Wurzel ist 0.', 'Die Ebene misst den Weg von der Wurzel nach unten. Die Höhe betrachtet den entgegengesetzten Teil, vom Knoten zum am weitesten entfernten Blatt.'],
    ['Rot-Schwarz-Invarianten', 'Folie 14–15', 'Was gilt für einen roten Knoten in einem Rot-Schwarz-Baum?', 'Beide Kinder sind schwarz, einschließlich der NULL-Blätter.', ['Beide Kinder sind rot.', 'Mindestens ein Kind muss rot sein.', 'Jeder seiner Nachkommen muss schwarz sein.'],
      'Die RI verbietet eine Verbindung zwischen zwei roten Knoten.', 'Das unmittelbare Kind eines roten Knotens muss schwarz sein. In größerem Abstand dürfen wieder rote Nachkommen auftreten.'],
    ['Rot-Schwarz-Invarianten', 'Folie 14–16', 'Was verlangt die SHI?', 'Von einem gegebenen Knoten zu jedem seiner Blätter ist die Anzahl schwarzer Knoten gleich.', [
      'Jeder Pfad von der Wurzel zu einem Blatt hat dieselbe Länge.',
      'Jede Ebene hat gleich viele rote und schwarze Knoten.',
      'Linker und rechter Teilbaum haben immer gleich viele Knoten.'
    ], 'Die SHI bezieht sich auf eine Farbe und auf Pfade von einem gegebenen Knoten.', 'Die schwarze Höhe ist auf allen Pfaden vom selben Knoten zu den NULL-Nachkommen gleich. Die Gesamtlängen können sich unterscheiden.'],
    ['Rot-Schwarz-Einfügen', 'Folie 22–24', 'Was wird beim Einfügen von unten nach oben sofort getan, wenn V und O rot sind?', 'V und O schwarz färben, G rot.', ['V schwarz färben, O und G unverändert lassen.', 'x schwarz färben und sofort mit V rotieren.', 'G schwarz färben, V und O rot.'],
      'V ist der Vater, O der Onkel, G der Großvater. Du befindest dich in Fall 2.', 'Fall 2 löst den Konflikt durch Umfärben. Nachdem V und O schwarz sind, wird die Korrektur bei Bedarf bei G in Richtung Wurzel fortgesetzt.'],
    ['Höhe des Rot-Schwarz-Baums', 'Folie 16–19', 'Welche obere Schranke für die Höhe h bei n Knoten liefert der Satz von der Folie?', 'h ≤ 2 log(n + 1)', ['h ≤ log(n + 1) für jeden solchen Baum', 'h ≥ 2 log(n + 1)', 'h ≤ log log(n + 1)'],
      'Mindestens etwa die Hälfte der Knoten auf einem Pfad ist schwarz.', 'Aus bh(x) ≥ h/2 und n ≥ 2^bh(x) − 1 folgt n + 1 ≥ 2^(h/2), also h ≤ 2 log(n + 1).']
  ],
  P09: [
    ['Selbstanpassung', 'Folie 13, 18', 'Was geschieht nach einem erfolgreichen SPLAY(K,T)?', 'Der Knoten mit Schlüssel K wird zur Wurzel, und der Baum bleibt ein BST.', [
      'K wird zur Wurzel, und die BST-Ordnung darf verletzt werden.',
      'K bleibt an seinem Platz, und alle Knoten auf dem Pfad tauschen die Farbe.',
      'Der Elternknoten von K wird zur Wurzel, und K bleibt sein Kind.'
    ], 'SPLAY verwendet Rotationen, die die Schlüsselreihenfolge bewahren.', 'Der gefundene Schlüssel wird durch Selbstanpassungsoperationen zur Wurzel gehoben. Rotationen ändern die Schlüsselreihenfolge nicht.'],
    ['Selbstanpassung', 'Folie 15–17', 'Welche Rotationen sind nötig, wenn x das rechte Kind eines Vaters ist, der das linke Kind des Großvaters ist?', 'Links um den Vater, dann rechts um den Großvater.', ['Rechts um den Vater, dann links um den Großvater.', 'Zwei Rechtsrotationen in dieselbe Richtung.', 'Eine einzige Linksrotation um den Großvater.'],
      'Die Richtungen der Verbindungen zwischen x, Vater und Großvater sind verschieden.', 'Zuerst hebt eine Linksrotation x über den Vater. Dann hebt eine Rechtsrotation x über den Großvater.'],
    ['Selbstanpassung', 'Folie 20–21', 'Wie lautet das Verfahren zum Einfügen eines neuen Schlüssels in einen selbstanpassenden Baum?', 'Ihn nach den BST-Regeln einfügen und dann SPLAY ausführen.', ['Ihn vor jedem Schlüsselvergleich als Wurzel setzen.', 'Ihn unten einfügen und nur eine Umfärbung durchführen.', 'SPLAY auf der Wurzel ausführen und dann den Schlüssel ohne Rotationen einfügen.'],
      'Der erste Schritt bewahrt die Ordnung, der zweite passt die Form an.', 'Ein gewöhnliches BST-Einfügen liefert eine gültige Position. SPLAY bringt danach den neuen Schlüssel zur Wurzel.'],
    ['B-Baum', 'Folie 34', 'Was gilt für die Blätter des B-Baums von den Folien?', 'Alle Blätter haben dieselbe Tiefe.', ['Blätter dürfen in allen Tiefen liegen.', 'Jedes Blatt hat genau m−1 Schlüssel.', 'Alle Blätter müssen Kinder der Wurzel sein.'],
      'Suche die Bedingung, die sicherstellt, dass alle Pfade von der Wurzel zu den Blättern gleich lang sind.', 'Die gleiche Tiefe aller Blätter ermöglicht eine vorhersehbare Anzahl von Ebenen bei der Suche.'],
    ['B-Baum', 'Folie 34', 'Was ist die größte zulässige Schlüsselanzahl in einem Blatt eines B-Baums der Ordnung m?', 'm−1', ['m', '⌊m/2⌋', 'm+1'],
      'Bei einem inneren Knoten ist die Schlüsselanzahl um eins kleiner als die Kinderanzahl.', 'Die Folie für ein Blatt gibt ausdrücklich höchstens m−1 Schlüssel an. ⌊m/2⌋ ist das Minimum für Nicht-Wurzelknoten.'],
    ['B-Baum', 'Folie 36–42', 'Was geschieht mit dem mittleren Schlüssel beim Teilen eines überfüllten Blattes?', 'Er wandert in den Elternknoten, und die übrigen Schlüssel bilden zwei Blätter.', [
      'Er bleibt in beiden neuen Blättern als Kopie erhalten.',
      'Er wandert nur in das rechte Blatt, und der Elternknoten ändert sich nicht.',
      'Er wird sowohl aus dem Elternknoten als auch aus den Blättern gelöscht.'
    ], 'Der mittlere Schlüssel trennt die beiden Hälften.', 'Der Elternknoten erhält den Trennschlüssel. Wird auch er überfüllt, setzt sich dasselbe Verfahren in Richtung Wurzel fort.']
  ],
  P10: [
    ['Disjunkte Mengen', 'Folie 4–5', 'Was liefert Find-Set(x)?', 'Den Repräsentanten der Menge, zu der x gehört.', ['Die Größe der Menge, zu der x gehört.', 'Einen neuen Singleton {x}.', 'Alle Mengen, die ein von x verschiedenes Element enthalten.'],
      'Jede Menge hat einen ausgezeichneten Repräsentanten, der ihr Mitglied ist.', 'Find-Set identifiziert eine Menge über ihren Repräsentanten. Make-Set erzeugt einen neuen Singleton.'],
    ['Disjunkte Mengen', 'Folie 12–13', 'Was tut Union(x,y) in der einfachen Baumimplementierung von der Folie nach dem Finden der Repräsentanten?', 'Setzt parent(yRep) = xRep.', ['Setzt parent(y) = x und lässt yRep als Wurzel.', 'Setzt parent(xRep) = y und entfernt beide Mengen.', 'Ändert parent für jedes Mitglied der ersten Menge auf y.'],
      'Der Pseudocode ändert nur die Verbindung eines einzigen Repräsentanten.', 'Der verfügbare Pseudocode hängt die Wurzel der Menge y unter die Wurzel der Menge x.'],
    ['Pfadkompression', 'Folie 33–35', 'Was ändert die Pfadkompression nach PC-Find-Set(x)?', 'Die Knoten auf dem Pfad zeigen direkt auf den gefundenen Repräsentanten.', [
      'Jeder Knoten im gesamten Wald zeigt auf dieselbe Wurzel.',
      'Der Repräsentant wird x unabhängig von der alten Wurzel.',
      'Alle Knoten auf dem Pfad erhalten einen neuen Repräsentanten aus einer anderen Menge.'
    ], 'Verfolge den Rücksprung aus dem rekursiven Aufruf Parent(x).', 'PC-Find-Set findet zuerst die Wurzel und setzt auf dem Rückweg die parent-Werte der Knoten auf dem durchsuchten Pfad.'],
    ['Minimaler Spannbaum', 'Folie 46–49', 'Was wird im gewichteten MST-Problem minimiert?', 'Die Summe der Kantengewichte des Spannbaums.', ['Die Summe der Abstände von einer gewählten Wurzel.', 'Die maximale Tiefe des Spannbaums.', 'Die Anzahl der Knoten des Spannbaums.'],
      'Alle Knoten des Graphen müssen erfasst werden. Das Ziel folgt der Funktion w(T).', 'Ein Spannbaum deckt alle Knoten ohne Zyklen ab. Unter solchen Bäumen wählen wir den mit dem kleinsten Gesamtgewicht.'],
    ['Kruskal-Algorithmus', 'Folie 59–60', 'Wann akzeptiert Kruskal die nächste Kante (u,v) aus der aufsteigenden Reihenfolge?', 'Wenn Find-Set(u) und Find-Set(v) verschiedene Repräsentanten liefern.', [
      'Wenn Find-Set(u) und Find-Set(v) denselben Repräsentanten liefern.',
      'Wenn beide Endpunkte bereits im selben, von der Anfangswurzel wachsenden Baum liegen.',
      'Wenn ein Endpunkt der Knoten mit dem kleinsten Grad ist.'
    ], 'Eine akzeptierte Kante muss zwei Komponenten verbinden.', 'Liegen die Endpunkte in derselben Menge, würde die Kante einen Zyklus schließen. Andernfalls wird die Kante hinzugefügt und die Mengen werden vereinigt.'],
    ['Prim-Algorithmus', 'Folie 65–68', 'Wie wächst die Menge der gewählten Kanten A im Prim-Algorithmus?', 'Als ein einzelner Baum, über die leichteste Kante vom Baum zu einem Knoten außerhalb.', [
      'Als Wald, der die global leichteste Kante zwischen beliebigen zwei Komponenten akzeptiert.',
      'Als Pfad durch die nach Abstand von der Quelle geordneten Knoten.',
      'Als Menge aller Kanten, die am Startknoten anliegen.'
    ], 'A dehnt sich von einem beliebigen Startknoten aus.', 'Eine leichte Kante über den Schnitt zwischen Knoten im Baum und Knoten außerhalb ist sicher.']
  ],
  P11: [
    ['DFS und BFS', 'Folie 6–16', 'Wie wird die Tasche für DFS und wie für BFS implementiert?', 'DFS mit einem Stack, BFS mit einer Queue.', ['DFS mit einer Queue, BFS mit einem Stack.', 'Beide mit einem Heap.', 'DFS mit einem Heap, BFS mit einem Stack.'],
      'Unterscheide den zuletzt hinzugefügten vom zuerst hinzugefügten Knoten.', 'Der Stack entnimmt zuerst das zuletzt Hinzugefügte und geht in die Tiefe. Die Queue entnimmt zuerst das früheste und verarbeitet Schichten.'],
    ['BFS und Pfade', 'Folie 15–16', 'Welchen Pfad von der Quelle garantiert der BFS-Baum in einer zusammenhängenden Komponente?', 'Den Pfad mit den wenigsten Kanten.', ['Den Pfad mit dem kleinsten Gewicht bei beliebigen Gewichten.', 'Den Pfad mit der größtmöglichen Kantenzahl.', 'Einen Pfad, der nur bis zum ersten Nachbarn am kürzesten ist.'],
      'BFS breitet sich in Schichten aus, deren Abstand in Schritten gezählt wird.', 'Das erste Entdecken eines Knotens durch BFS liefert die minimale Kantenanzahl von der Quelle.'],
    ['Kantenrelaxation', 'Folie 31–35', 'Wann ist eine Kante (u,v) gespannt?', 'Wenn dist(u) + w(u,v) < dist(v).', ['Wenn dist(u) + w(u,v) = dist(v).', 'Wenn dist(u) + w(u,v) > dist(v).', 'Wenn dist(v) + w(u,v) < dist(u).'],
      'Der neue Pfad über u muss den Pfad zu v strikt verbessern.', 'Sind die Kosten gleich, bleibt der vorhandene Wert dist(v). Nur ein kürzerer Pfad löst Relax(u,v) aus.'],
    ['Dijkstra-Algorithmus', 'Folie 34–39', 'Was ist der Schlüssel des Knotens v im Dijkstra-Heap?', 'Der aktuelle Wert dist(v).', ['Der Wert pred(v).', 'Das kleinste Gewicht einer von v ausgehenden Kante.', 'Die alphabetische Reihenfolge der Knoten.'],
      'Gewählt wird der noch nicht verarbeitete Knoten mit dem besten aktuellen Abstand.', 'Der Heap ist nach den Abständen von der Quelle geordnet. Das Relaxieren einer Kante kann einen Schlüssel verkleinern.'],
    ['Bellman–Ford', 'Folie 39, 43–49', 'Welcher der behandelten Algorithmen kann mit negativen Kanten arbeiten und negative Zyklen erkennen?', 'Bellman–Ford.', ['Dijkstra mit einmaliger Verarbeitung jedes Knotens.', 'Kruskal.', 'BFS nach der Kantenanzahl.'],
      'Suche einen Kürzeste-Wege-Algorithmus, der erneutes Verbessern der Schätzungen zulässt.', 'Bellman–Ford betrachtet die Kanten erneut. Eine fortgesetzte Verbesserung nach der vorgeschriebenen Anzahl Durchläufe weist auf einen erreichbaren negativen Zyklus hin.'],
    ['Floyd–Warshall', 'Folie 64–67', 'Was vergleicht Floyd–Warshall, wenn ein weiterer Zwischenknoten r zugelassen wird?', 'Den bisherigen Pfad u→v und den Pfad u→r→v mit den zuvor zugelassenen Zwischenknoten.', [
      'Die direkte Kante u→v und die Summe der Gewichte aller Kanten von r.',
      'Die längsten Pfade von u und v nach r.',
      'Nur die Vorgänger von u und v, ohne ihre Abstände.'
    ], 'Der beste Pfad nutzt entweder den neu zugelassenen Knoten oder umgeht ihn.', 'Für dist(u,v,r) wird das Minimum von dist(u,v,r−1) und dist(u,r,r−1) + dist(r,v,r−1) genommen.']
  ],
  P12: [
    ['Klassen P, NP und co-NP', 'Folie 10–12', 'Was definiert die Zugehörigkeit eines Ja/Nein-Problems zu NP?', 'Für die Antwort „ja“ gibt es einen in Polynomialzeit überprüfbaren Beweis.', [
      'Für die Antwort „nein“ gibt es einen in Polynomialzeit überprüfbaren Beweis.',
      'Die Lösung für jede Eingabe lässt sich nur exponentiell finden.',
      'Ein Beweis für „ja“ muss in konstanter Zeit auffindbar sein.'
    ], 'NP handelt vom Überprüfen eines angebotenen Zeugen für eine positive Antwort.', 'NP verlangt eine polynomiale Überprüfung eines positiven Zeugen. Sie liefert für sich genommen keinen schnellen Weg, ihn zu finden.'],
    ['Klassen P, NP und co-NP', 'Folie 12, 18', 'Welche Inklusion gilt für P in Bezug auf die beiden Verifikationsklassen?', 'P ⊆ NP und P ⊆ co-NP.', ['NP ⊆ P und co-NP ⊆ P.', 'P ⊆ NP, aber P und co-NP sind disjunkt.', 'P ⊆ co-NP, aber P und NP sind disjunkt.'],
      'Wenn man ein Problem schnell lösen kann, kann man die Antwort durch erneutes Lösen überprüfen.', 'Ein polynomialer Entscheidungsalgorithmus berechnet sowohl die positive als auch die negative Antwort. Daher liegt jedes Problem in P in beiden Klassen.'],
    ['NP-Schwere und NP-Vollständigkeit', 'Folie 20–24', 'Welche Kombination genügt für die NP-Vollständigkeit eines Problems Π?', 'Π ist NP-schwer und gehört zu NP.', ['Π ist nur NP-schwer.', 'Π gehört nur zu NP.', 'Π ist ein beliebiges Problem mit einem exponentiellen Algorithmus.'],
      'NP-Vollständigkeit verlangt Schwere und die Möglichkeit der polynomialen Überprüfung eines positiven Zeugen.', 'NP-Schwere stellt einen unteren Vergleich mit Problemen in NP her. Es muss gesondert gezeigt werden, dass Π auch zu NP gehört.'],
    ['Richtung der Reduktion', 'Folie 26–28', 'Um die NP-Schwere von Π aus einem bekannten NP-schweren Problem A zu zeigen, welche Reduktionsrichtung brauchst du?', 'A → Π, mit einer polynomialen Transformation.', ['Π → A, mit einer polynomialen Transformation.', 'Π → Π mit unveränderter Eingabe.', 'A → Π mit einer beliebig exponentiellen Transformation.'],
      'Nimm einen schnellen Algorithmus für Π an und nutze ihn, um A zu lösen.', 'Du musst eine Instanz von A schnell in eine Instanz von Π umwandeln und dabei die Antwort erhalten. Das Lösen von Π liefert dann die Antwort für A.'],
    ['Erfüllbarkeit von Schaltkreisen', 'Folie 6–11, 28–32', 'Was ist der Zeuge für die Antwort „ja“ beim Erfüllbarkeitsproblem für Schaltkreise?', 'Eine Eingabebelegung, die bei der Auswertung des Schaltkreises die Ausgabe 1 liefert.', ['Eine Belegung, die am Ausgang 0 liefert.', 'Eine Liste der Gattertypen ohne Eingabewerte.', 'Die Tatsache, dass der Schaltkreis mindestens ein ODER-Gatter hat.'],
      'Erfüllbarkeit bedeutet, dass es mindestens eine Belegung mit positiver Ausgabe gibt.', 'Der Verifizierer wertet die Gatter für die angebotenen Eingaben aus. Die Ausgabe 1 bestätigt, dass der Schaltkreis erfüllbar ist.'],
    ['Reduktion auf SAT', 'Folie 28–32', 'Warum wird bei der Reduktion eines Schaltkreises auf SAT die Ausgabevariable y zur Konjunktion hinzugefügt?', 'So wird verlangt, dass die Ausgabe des Schaltkreises 1 ist.', ['So werden alle Zwischenvariablen entfernt.', 'So wird die Ausgabe des Schaltkreises auf 0 gesetzt.', 'So gilt die Formel für jede Eingabebelegung.'],
      'Die Gatterbedingungen allein sagen, wie der Schaltkreis für gegebene Eingaben auszuwerten ist.', 'Die Konjunktion mit y verlangt, dass die Gatter korrekt verbunden sind und die Ausgabe wahr ist. Das bewahrt die Erfüllbarkeit der ursprünglichen Instanz.']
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
    fields: [single('Wähle eine Antwort', card.answer, card.alternatives, seeded(seed))],
    hints: [card.hint],
    steps: [card.explanation],
    maxPoints: 1
  };
}
