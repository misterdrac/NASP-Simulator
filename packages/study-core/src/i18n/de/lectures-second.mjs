import { table } from './problem-format.mjs';
import { topic, worked, fast } from './lecture-format.mjs';
import { equation, fraction, notation, power, subscript, sum } from './math-html.mjs';

export const secondLectures = {
  P07: {
    englishTitle: 'Randomized Data Structures',
    intro: 'Wie gelangt man zu einem Datensatz, wenn man seinen Schlüssel kennt? Hashing mit Verkettung bestimmt zuerst das Fach, und eine Skip-Liste nutzt geordnete Schlüssel, um mehrere Positionen auf einmal zu überspringen.',
    topics: [
      topic('Wörterbuch und Hashing mit Verkettung', 'Dictionary and hash table with separate chaining', '4–24',
        'Für h(k) = k mod m landen zwei Schlüssel im selben Fach, wenn ihre Differenz ein Vielfaches von m ist. Zeichne für die Suche nur diese Kette.', `
        <p>Ein <strong>Wörterbuch</strong> ordnet jedem Schlüssel genau einen Datensatz zu. Ist zum Beispiel die Matrikelnummer der Schlüssel, kann der Datensatz den Namen der Studentin oder des Studenten enthalten. Insert(k,r) fügt ein Paar hinzu, Lookup(k) liefert den Datensatz oder NULL, und Delete(k) entfernt das Paar anhand des Schlüssels.</p>
        <p>Direkte Adressierung reserviert für jeden möglichen Schlüssel einen Platz. Eine <strong>Hashtabelle</strong> legt Schlüssel mit der Funktion h in nur m Fächer (engl. <i lang="en">buckets</i>). Haben verschiedene Schlüssel denselben Wert h(k), entsteht eine <strong>Kollision</strong> (engl. <i lang="en">collision</i>). Hashing mit Verkettung legt sie in einer verketteten Liste im selben Fach ab.</p>
        ${equation('h(k) = k mod m, α =', fraction('n', 'm'))}
        <p>In diesem Beispiel ist h(k) der Rest der Division durch m. Der Belegungsfaktor α gibt die durchschnittliche Anzahl der Datensätze pro Fach an, wobei n die Anzahl der gespeicherten Datensätze ist.</p>
        <ul>
          <li><strong>CH-Insert</strong> fügt den Datensatz am Anfang seiner Kette ein.</li>
          <li><strong>CH-Search</strong> durchläuft nur die Kette des berechneten Fachs. Bei gleichmäßigem und unabhängigem Hashing und konstantem α dauert die Suche erwartet O(1). Landen alle Datensätze im selben Fach, dauert die Suche im schlechtesten Fall Θ(n).</li>
          <li><strong>CH-Delete</strong> entfernt einen bereits gefundenen Datensatz bei doppelt verketteter Kette in O(1). Hat man nur den Schlüssel, rechne zuerst auch die Kosten der Suche mit ein.</li>
        </ul>
        ${worked('Hashing mit Verkettung', [
          'Die Reste sind der Reihe nach 3, 3, 3 und 5. Bei CH-Insert kommt das neue Element an den Anfang der Liste.',
          'Daher steht in Fach 3 die Reihenfolge 24 → 17 → 10, und in Fach 5 liegt nur 5.',
          'CH-Search(17) vergleicht mit 24 und dann mit 17. Nach dem Löschen des Schlüssels 17 bleibt in Fach 3 die Kette 24 → 10.'
        ], { lab: "hash" })}
        ${fast('Ordne die Schlüssel nach ihren Resten. Zwei Schlüssel landen genau dann zusammen, wenn ihre Differenz ein Vielfaches von m ist. Zeichne bei einer Aufgabe mit Suche oder Löschen nur das Fach, das sich ändert, außer die ganze Tabelle wird verlangt.')}`),
      topic('Skip-Liste · Suchen, Einfügen und Löschen', 'Skip lists · search, insertion and deletion', '26–34',
        'Würde der Schritt nach rechts den gesuchten Schlüssel überspringen, steige am aktuellen Knoten eine Ebene ab. Auf der untersten Ebene mache vom selben Wert aus weiter.', `
        <p>Eine <strong>Skip-Liste</strong> ist eine Folge sortierter verketteter Listen. Die unterste Liste L₁ enthält alle Schlüssel. Höhere Ebenen enthalten Kopien ausgewählter Schlüssel, sodass ein Schritt auf einer höheren Ebene einen Teil der untersten Liste überspringt. Der Zeiger Down führt zur Kopie desselben Schlüssels eine Ebene tiefer.</p>
        <ol>
          <li><strong>Suchen.</strong> Beginne am Kopf der obersten Liste. Ist der nächste Schlüssel ≤ x, gehe nach rechts. Würdest du x überspringen, steige vom aktuellen Knoten ab. Kannst du auf L₁ nicht mehr nach rechts gehen, ist der Schlüssel nicht vorhanden.</li>
          <li><strong>Einfügen.</strong> Finde die Position des neuen Schlüssels in L₁ und füge ihn dort ein. Jedes aufeinanderfolgende Ergebnis rand() ≤ p fügt eine Kopie auf der nächsten Ebene hinzu. Das erste Ergebnis größer als p beendet das Einfügen.</li>
          <li><strong>Löschen.</strong> Finde den Schlüssel, entferne ihn von jeder Ebene, auf der er vorkommt, und verbinde auf jeder dieser Ebenen seine Nachbarn miteinander.</li>
        </ol>
        ${worked('Suchen, Einfügen und Löschen in einer Skip-Liste', [
          'Für die Suche nach 7 gehe auf L₃ nach rechts bis 2, runter auf L₂, rechts bis 5, runter auf L₁ und rechts bis 7.',
          'Füge 6 auf L₁ nach 5 ein. Zwei erfolgreiche Beförderungen fügen Kopien nach 5 auf L₂ und nach 2 auf L₃ hinzu.',
          'Lösche 5 aus L₂ und L₁. Auf beiden Ebenen wird sein Vorgänger nun mit dem Schlüssel 6 verbunden.'
        ], { lab: "skipList" })}
        ${fast('Markiere bei der Suche den Knoten, an dem du absteigst. Notiere beim Einfügen den Vorgänger auf jeder Ebene, auf der eine Kopie entsteht. Zwei erfolgreiche Beförderungen gefolgt von einem Misserfolg legen den Schlüssel in L₁, L₂ und L₃ ab.')}`),
      topic('Höhe und erwartete Zeit einer Skip-Liste', 'Skip-list height and expected search time', '35–42',
        'Berechne für einen hohen Turm die Wahrscheinlichkeit für einen Schlüssel und multipliziere mit n. So erhältst du eine obere Schranke für mindestens einen solchen Turm.', `
        <p>Für t Beförderungen eines Schlüssels braucht man t aufeinanderfolgende Erfolge. Für den höchsten Turm unter n Schlüsseln summiere die oberen Wahrscheinlichkeitsschranken über alle Schlüssel.</p>
        ${equation(power(['(', fraction(1, 2), ')'], 't'), '=', power(2, '−t'))}
        <p>Für t mindestens 2 log₂ n ist die obere Schranke für einen Schlüssel ${notation(fraction(1, power('n', 2)))}. Für irgendeinen Schlüssel ist die Schranke ${notation(fraction(1, 'n'))}. Die erwartete Suchzeit ist O(log n), weil man pro Ebene konstant viele Schritte und logarithmisch viele Ebenen erwartet.</p>
        ${worked('Schranke für einen zu hohen Turm', [
          'Ein Schlüssel braucht acht aufeinanderfolgende Beförderungen.' + equation(power(['(', fraction(1, 2), ')'], 8), '=', fraction(1, 256)),
          'Summiere die Schranke über alle 16 Schlüssel.' + equation('P ≤ 16·', fraction(1, 256), '=', fraction(1, 16))
        ], { task: 'Schränke für 16 Schlüssel die Wahrscheinlichkeit ein, dass mindestens einer acht Beförderungen erreicht, mit p = ½.' })}`)
    ]
  },
  P08: {
    englishTitle: 'Trees I',
    intro: 'Beginne bei der Wurzel und der Reihenfolge der Kinder. Prüfe beim Rot-Schwarz-Baum zusätzlich die Ordnung (OI), die schwarze Höhe (BHI) und die Farbregel (CI).',
    topics: [
      topic('Geordneter Baum und die drei Durchläufe', 'Ordered trees and tree traversals', '4–11',
        'Markiere für jeden Knoten drei Zeitpunkte. PREORDER liest ihn beim Eintritt, INORDER nach dem ersten Kind und POSTORDER beim Austritt.', `
        <p>Die Kinder eines Knotens bilden eine geordnete Folge T₁, …, Tₖ. Der Grad ist die Anzahl der Kinder, die Ebene der Abstand zur Wurzel und die Höhe der längste Pfad zu einem Blatt. In der Vorlesung hat die Wurzel die Ebene 0 und ein Blatt die Höhe 0. Im binären Suchbaum sind die linken Schlüssel kleiner und die rechten größer, daher liefert INORDER die sortierten Schlüssel.</p>
        ${worked('Durchläufe eines geordneten Baums', [
          'PREORDER besucht die Wurzel und dann die Kinder von links nach rechts: A, B, E, C, D.',
          'INORDER geht zuerst in T₁, dann zur Wurzel und danach durch T₂ und weiter. In B kommt zuerst E, dann B. Die Reihenfolge ist E, B, A, C, D.',
          'POSTORDER durchläuft zuerst alle Kinder, dann die Wurzel: E, B, C, D, A. Die Höhe ist 2, weil A → B → E zwei Kanten hat.'
        ], { lab: "traversal" })}
        ${fast('Schreibe für jeden Knoten ein Tripel: Eintritt, nach dem ersten Teilbaum, Austritt. PREORDER nimmt den ersten Zeitpunkt, INORDER den zweiten, POSTORDER den dritten. Sprich beim Durchgehen von Hand diesen Zeitpunkt laut aus, während du dem Baum mit dem Finger folgst.')}`),
      topic('Rot-Schwarz-Baum · Invarianten und Höhe', 'Red–black tree invariants and height', '13–20, 47–48',
        'Auf dem Weg zu einem NULL-Blatt muss auf jeden roten Knoten ein schwarzer folgen. Daher kommt der Faktor 2 in der oberen Höhenschranke.', `
        <p>Die Wurzel und die NULL-Blätter sind schwarz. OI bewahrt die BST-Ordnung. BHI bedeutet gleich viele schwarze Knoten auf allen Pfaden zu den NULL-Blättern unterhalb eines Knotens. CI verbietet zwei verbundene rote Knoten. Die Operationen FINDKEY, INSERT und DELETE haben logarithmische Laufzeit im schlechtesten Fall. Ein AVL-Baum hält eine strengere Balance.</p>
        <p>Induktion über die Höhe liefert eine untere Schranke für die Anzahl der inneren Knoten. Aufeinanderfolgende rote Knoten sind verboten, also muss auf einem Pfad zu einem NULL-Blatt mindestens die Hälfte der Knoten schwarz sein.</p>
        ${equation('n + 1 ≥', power(2, 'bh(x)'), '≥', power(2, fraction('h', 2)), ' ⇒ h ≤ 2', subscript('log', 2), '(n+1)')}
        ${worked('Höhenschranke für 31 Knoten', [
          'Setze in die Höhenungleichung n = 31 ein. Im Logarithmus ist n + 1 = 32.',
          'Da 32 = 2⁵ ist, ergibt die Schranke h ≤ 2 · 5 = <strong>10</strong>.'
        ], { task: 'Bestimme die obere Schranke der Höhe eines Rot-Schwarz-Baums mit 31 inneren Knoten.' })}
        ${fast('Zähle zur Prüfung von BHI die schwarzen Knoten auf einem Pfad zu einem NULL-Blatt. Prüfe bei jedem anderen Zweig, ob du dieselbe Zahl erhältst. Vergleiche bei einem Knoten unterhalb der Wurzel nur die Pfade von diesem Knoten zu seinen NULL-Blättern.')}`),
      topic('NULL-Blätter im Rot-Schwarz-Baum', 'NIL leaves in red–black trees', '14–16',
        'Beginne bei bh(x) nach x zu zählen und zähle das letzte schwarze NULL mit. Jeder leere Platz für ein Kind ist ein eigenes NULL-Blatt.', `
        <p>An jeder Stelle, an der das linke oder rechte Kind fehlt, befindet sich ein <strong>schwarzes NULL-Blatt</strong> (NULL-Blätter). Fehlen einem Knoten mit Schlüssel beide Kinder, hat er zwei NULL-Blätter. Fehlt ihm ein Kind, hat er eines. Auf den Folien sind diese Blätter implizit.</p>
        <p>Die schwarze Höhe zählt die schwarzen Knoten nach dem Startknoten x. Das schwarze NULL-Blatt wird mitgezählt. Für NULL selbst gilt bh(NULL) = 0.</p>
        ${worked('Schwarze Höhe mit NULL-Blättern', [
          'Lasse den Startknoten 10 beim Zählen aus. Zähle das abschließende NULL-Blatt mit, da es schwarz ist.',
          'Links von 10 hast du zwei Pfade über den roten Knoten 5. Auf jedem ist nur das abschließende NULL schwarz, daher ergeben beide Pfade 1.',
          'Rechts von 10 gehst du sofort zu einem schwarzen NULL, also ergibt auch dieser Pfad 1. Alle drei Pfade ergeben dieselbe Zahl, folglich ist <strong>bh(10) = 1</strong>. Der Baum hat 2 Schlüssel und 3 NULL-Blätter.'
        ], { task: "Die schwarze Wurzel 10 hat nur das rote linke Kind 5. Zeichne die NULL-Blätter und bestimme bh(10)." })}
        ${fast('Wenn beim Einfügen in der Zeichnung kein Onkel S vorhanden ist, lies seine Farbe als schwarz. Beim Löschen kann der Ersatzknoten s genau ein NULL-Blatt sein.')}`, 'inspect'),
      topic('Einfügen · Vater O, Onkel S und Großvater D', 'Red–black tree insertion and fix-up', '21–33',
        'Schau bei einem roten Vater zuerst auf den Onkel. Rot bedeutet Umfärben. Bei einem schwarzen Onkel landet nach den Rotationen der mittlere Schlüssel von D, O und x oben.', `
        <p>Füge nach BST-Ordnung ein und färbe das neue x rot. Ist der Vater schwarz, bist du fertig. Bei gleichem Schlüssel wird im Pseudocode der Datensatz überschrieben. Tritt Rot–Rot auf, wähle das Szenario nach Onkel und Geometrie.</p>
        ${table(['Szenario aus den Folien', 'Korrektur'], [
          ['1 · x ist die Wurzel', 'Färbe x schwarz.'],
          ['2 · O und S rot', 'Färbe O und S schwarz, D rot. Mache bei D weiter.'],
          ['3 · O rot, S schwarz, Zickzack', 'Färbe x schwarz und D rot. Zwei Rotationen, zuerst x mit O, dann x mit D.'],
          ['4 · O rot, S schwarz, gerade Linie', 'Färbe O schwarz und D rot. Eine Rotation von O mit D.']
        ], 'Einfügen, mit Links–Rechts-Spiegelung')}
        ${worked('Füge 20 ein, wenn 30 die schwarze Wurzel und 10 das rote linke Kind ist', [
          '20 kommt rechts von 10. Der Onkel ist ein schwarzes NULL, die Form ist also links–rechts, Szenario 3.',
          'Rotiere links um 10, dann rechts um 30. Der Knoten 20 geht in die Mitte und nach oben.',
          '20 ist eine schwarze Wurzel mit den roten Kindern 10 und 30. Die BST-Ordnung und beide Farbinvarianten gelten wieder.'
        ])}
        ${fast('Prüfe zuerst den Onkel. Ist er rot, färbe sofort um und gehe nach oben. Ist er schwarz, zeichne nur die drei Schlüssel und ihre Randteilbäume. In dem Teil, der rotiert wird, landet der mittlere der drei Schlüssel oben.')}`, 'insert'),
      topic('Löschen · zusätzliche Schwärze und vier Szenarien', 'Red–black tree deletion and fix-up', '34–46',
        'Achte bei der zusätzlichen Schwärze auf die Farbe des Knotens, den du tatsächlich entfernst. Markiere bei der Korrektur den entfernten Neffen auf der Außenseite des Ersatzes s.', `
        <p>Lösche zunächst wie im BST. Hat der Knoten zwei Kinder, kopiere den Nachfolger und entferne stattdessen diesen physisch. Betrachte die ursprüngliche Farbe des physisch entfernten Knotens. Ist sie schwarz, übernimmt der Ersatz s die zusätzliche Schwärze. Ein roter Ersatz kann sie aufnehmen, indem er schwarz wird. Die Schwärze kann auch bis zur Wurzel weitergereicht werden.</p>
        ${table(['Szenario, wenn s links ist', 'Was du tust'], [
          ['1 · roter Bruder B', 'Rotiere links um den Vater O, tausche die Farben von B und O und bestimme dann den Fall erneut.'],
          ['2 · schwarzer B, beide Neffen schwarz', 'Färbe B rot. Reiche die Schwärze an den Vater weiter. Ist O rot, färbe ihn schwarz und höre auf.'],
          ['3 · schwarzer B und entfernter Neffe rot', 'Rotiere links um O, tausche die Farben von B und O und färbe den entfernten Neffen schwarz.'],
          ['4 · schwarzer B, entfernter schwarz und naher rot', 'Rotiere rechts um B, färbe den nahen Neffen schwarz und B rot, und wende dann 3 an.']
        ], 'Nummern der Löschszenarien aus den Folien')}
        ${worked('Löschen aus einem Rot-Schwarz-Baum', [
          'Im Baum sind 10, 5 und 20 schwarz. 5 liegt links von 10, 20 rechts, und 25 ist das rote rechte Kind von 20.',
          'Nach dem Entfernen von 5 ist s das linke NULL unter 10. Der Bruder 20 ist schwarz, der entfernte Neffe 25 ist rot: Szenario 3.',
          'Eine Linksrotation um 10 setzt 20 an die Wurzel. Färbe 25 schwarz. Du erhältst 20 mit den schwarzen Kindern 10 und 25.'
        ], { task: "Lösche 5. Die schwarze 10 hat die schwarzen Kinder 5 und 20, und 20 hat ein rotes rechtes Kind 25." })}
        ${fast('Der nahe Neffe liegt auf der Seite des Ersatzes s, der entfernte nach außen. Markiere ihn vor der Rotation. Ist s ein rechtes Kind, spiegle links und rechts in der Tabelle. Schreibe für die Punkte auch den Grund für die Wahl des Szenarios auf, nicht nur die endgültige Zeichnung.')}`, 'delete')
    ]
  },
  P09: {
    englishTitle: 'Trees II',
    intro: 'Ein selbstanpassender Baum bringt mit Rotationen den benutzten Schlüssel an die Wurzel. Ein B-Baum hält mehrere Schlüssel pro Knoten, damit er wenige Ebenen und wenige Plattenzugriffe hat.',
    topics: [
      topic('Selbstanpassung · SPLAY(K,T)', 'Splay trees and splaying', '6–26, 33–38',
        'Gleichseitige Verbindungen heben mit der ersten Rotation den Vater. Verschiedene Verbindungen heben zuerst x. So lassen sich Zig-Zig und Zig-Zag schnell unterscheiden.', `
        <p>Ein erfolgreiches SPLAY setzt K an die Wurzel, und nach einem Misserfolg ist die Wurzel sein Inorder-Vorgänger oder -Nachfolger. Die Schlüsselordnung bleibt die BST-Ordnung. Unterscheide für x und seine Vorfahren drei Fälle nach den Nummern aus den Folien:</p>
        ${table(['Szenario', 'Rotationen'], [
          ['1 · x ist ein Kind der Wurzel', 'Eine Rotation von x mit dem Vater (Zig).'],
          ['2 · zweimal dieselbe Richtung', 'Rotiere zuerst den Vater mit dem Großvater, dann x mit dem Vater (Zig-Zig).'],
          ['3 · zwei verschiedene Richtungen', 'Rotiere zuerst x mit dem Vater, dann x mit dem Großvater (Zig-Zag).']
        ], 'Rotationen von unten nach oben')}
        ${worked('SPLAY(10) in der linken Kette 30 → 20 → 10', [
          '10 und 20 sind linke Kinder, also ist es Szenario 2. Rotiere rechts um 30. Jetzt ist 20 die Wurzel: links 10, rechts 30.',
          'Rotiere rechts um 20. 10 wird zur Wurzel, und unter ihrem rechten Zweig liegen 20 und dann 30.',
          'Bei INORDER liest du 10, 20, 30, wie zuvor. Die Wurzel ist der gesuchte Schlüssel.'
        ])}
        <p>FINDKEY führt SPLAY aus und prüft die Wurzel. Ein einzelner Aufruf kann Θ(n) dauern, aber die amortisierte Schranke ist O(log n). Die Folien beschreiben auch eine Top-down-Variante, die den Baum schon während des Abstiegs umstrukturiert.</p>
        ${fast('Erkenne vor dem Zeichnen das Tripel x–Vater–Großvater und die Richtungen. Bei gleicher Seite geht in der ersten Rotation der Vater nach oben, bei verschiedenen Seiten x. Bestimme den Fall nach jedem Tripel erneut.')}`),
      topic('Einfügen und Löschen im selbstanpassenden Baum', 'Splay tree insertion and deletion', '27–32',
        'Bringe beim Zusammenfügen den größten Schlüssel des linken Baums nach oben. Sein leerer rechter Zweig liefert genau die Stelle für den rechten Baum.', `
        <p>INSERT fügt nach BST-Ordnung ein und führt dann SPLAY des neuen Schlüssels aus. DELETE führt zuerst SPLAY(K,T) aus. Ist K die Wurzel, entferne sie und füge die beiden Teilbäume mit dem Verfahren CONCAT zusammen. Existiert der linke Teilbaum, bringt SPLAY(+∞,T<sub>L</sub>) seinen größten Schlüssel an die Wurzel. Hänge dann T<sub>D</sub> als rechten Zweig daran. Gibt es keinen linken Teilbaum, genügt der rechte.</p>
        ${worked('Füge den linken Teilbaum {2,5,8} und den rechten {12,15} zusammen', [
          'Nach dem Löschen von 10 sind alle Schlüssel im linken Teilbaum kleiner als die auf der rechten Seite.',
          'SPLAY(+∞,T<sub>L</sub>) bringt den größten linken Schlüssel 8 an die Wurzel. Sein rechter Teilbaum muss leer sein.',
          'Setze den alten rechten Teilbaum als rechten Zweig von 8 ein. Die Wurzel ist 8, und die Inorder-Folge ist 2,5,8,12,15.'
        ])}`),
      topic('B-Baum der Ordnung m und Einfügen', 'B-trees of order m and insertion', '40–54, 62–65',
        'Rechne bei Ordnung 5 mit einer Kapazität von 4 Schlüsseln pro Knoten. Kommt der fünfte, sortiere sie und schicke den mittleren Schlüssel zum Elternknoten.', `
        <p>In der Konvention der Folien ist m ungerade. Alle Blätter liegen in derselben Tiefe. Ein Knoten hat höchstens m−1 Schlüssel und jeder Nicht-Wurzel-Knoten mindestens ⌊m/2⌋. Ein innerer Knoten mit k Schlüsseln hat k+1 Kinder. Die Wurzel kann ein Blatt sein, sonst hat sie 2 bis m Kinder.</p>
        ${worked('Einfügen in einen B-Baum', [
          'Die ersten vier Schlüssel ergeben die Wurzel [1,2,8,12]. Die Kapazität ist 4.',
          'Kommt 25, halte vorübergehend das sortierte [1,2,8,12,25]. Die Mitte ist 8.',
          'Befördere 8 in eine neue Wurzel. Ihre Kinder sind [1,2] und [12,25]. Wiederhole dasselbe Verfahren nach oben, falls der Elternknoten überläuft.'
        ], { lab: "bTree" })}
        <p>Multipliziere für die volle Kapazität die Knotenanzahl pro Ebene mit höchstens m−1 Schlüsseln. Die Wurzel liegt auf Ebene 0.</p>
        ${equation('(m−1)·', sum('i=0', 'h'), power('m', 'i'), '= (m−1)·', fraction([power('m', 'h+1'), '−1'], 'm−1'), '=', power('m', 'h+1'), '−1')}
        <p>Eine Höhe der Ordnung ${notation('O(', subscript('log', 'm'), 'n)')} ergibt wenige Lesezugriffe auf Plattenseiten.</p>
        ${fast('Notiere bei m = 5 sofort das Minimum 2 und das Maximum 4 für Nicht-Wurzel-Knoten. Bei Einfügungen ohne Überlauf genügt es, den Schlüssel im betroffenen Blatt zu ergänzen. Zeichne den ganzen Baum erst bei einer Teilung oder für den verlangten Endzustand neu.')}`),
      topic('Löschen im B-Baum · Ausleihen oder Verschmelzen', 'B-tree deletion · borrowing and merging', '55–61',
        'Prüfe zuerst, ob ein Nachbar einen Überschuss hat. Beim Ausleihen wandert der Trenner des Elternknotens in den leereren Knoten, und der Schlüssel des Nachbarn nimmt seinen Platz ein.', `
        <p>Ersetze einen inneren Schlüssel durch seinen Inorder-Vorgänger oder -Nachfolger und entferne den kopierten Schlüssel aus dem Blatt. Liegt das Blatt unter dem Minimum, schau auf die unmittelbaren Geschwister. Können sie etwas abgeben, führe den passenden Schlüssel über den Elternknoten. Sind sie am Minimum, verschmelze das Blatt mit dem Geschwister und dem Trenner des Elternknotens. Prüfe den Elternknoten, und bleibt die Wurzel ohne Schlüssel und mit einem Kind zurück, wird dieses Kind zur Wurzel.</p>
        ${worked('Ordnung 5 · Wurzel [8], Kinder [1,2] und [12,16,25]', [
          'Lösche 1. Das linke Blatt mit [2] liegt unter dem Minimum 2.',
          'Das rechte Geschwister hat 3 Schlüssel. Schicke seinen kleinsten, 12, zum Elternknoten und den alten Trenner 8 ins linke Blatt.',
          'Die neue Wurzel ist [12]. Die Kinder sind [2,8] und [16,25]. Beide Blätter haben nun eine zulässige Schlüsselanzahl.'
        ])}
        ${fast('Fehlt ein Schlüssel, prüfe zuerst, ob ein Geschwister einen Schlüssel abgeben kann, ohne unter das Minimum zu fallen. Beim Ausleihen in ein Blatt senkst du den Trenner des Elternknotens ab. Beim Verschmelzen verschwindet dieser Trenner aus dem Elternknoten, die Prüfung setzt sich also nach oben fort.')}`)
    ]
  },
  P10: {
    englishTitle: 'Graphs I',
    intro: 'Hier baust du zwei Dinge auf: eine Struktur, die weiß, in welcher Komponente jeder Knoten liegt, und einen minimalen Spannbaum eines ganzen ungerichteten Graphen. Beide treffen sich im Algorithmus von Kruskal.',
    topics: [
      topic('Disjunkte Mengen · Baum und flacher verketteter Baum', 'Disjoint sets (union–find) and tree representations', '4–48',
        'Verfolge bei der Vereinigung nach Größe die Anzahl der Änderungen. Im gewöhnlichen Baum leite die Wurzel der kleineren Menge um, im flachen verketteten Baum jeden ihrer Knoten.', `
        <p>Make-Set(x) erzeugt eine einelementige Menge, Find-Set(x) liefert den Repräsentanten, und Union(x,y) vereinigt Mengen. In der Baumdarstellung zeigt die Wurzel auf sich selbst. Hänge bei der Vereinigung nach Größe die kleinere Wurzel unter die größere. Die Tiefe eines Elements wächst nur, wenn sich seine Menge mindestens verdoppelt. Höchstens log₂ n solcher Schritte genügen.</p>
        <p>Im flachen verketteten Baum zeigt jedes Element direkt auf den Repräsentanten. Find-Set ist O(1). Union muss alle Zeiger in einer der Mengen aktualisieren. Wird die größere Menge aktualisiert, kann eine Folge von Vereinigungen Θ(n²) kosten. Weighted-Union aktualisiert die Zeiger der kleineren Menge, und dieselbe Zählung der Verdopplungen ergibt insgesamt O(n log n) Umleitungen für n Elemente.</p>
        ${worked('Vereinigung von Mengen verschiedener Größe', [
          'Die Menge {1, 2} ist kleiner. Nach der Vereinigung bleibt der Repräsentant der größeren Menge 3.',
          'Leite in der gewöhnlichen Baumdarstellung nur die Wurzel 1 auf 3 um. Der Knoten 2 erreicht 3 weiterhin über 1.',
          'Leite in der flachen verketteten Darstellung 1 und 2 direkt auf 3 um. Es ändern sich also zwei Zeiger.'
        ], { task: 'Vereinige {1,2} mit Repräsentant 1 und {3,4,5,6} mit Repräsentant 3. Vergleiche die Änderungen in beiden Darstellungen.' })}
        ${fast('Trenne bei einer Aufgabe mit Elternlinien die beiden Implementierungen. Im gewöhnlichen Baum änderst du nur den Wurzelzeiger der kleineren Menge. Im flachen verketteten Baum änderst du alle Repräsentanten in der kleineren Menge. Bei gleichen Größen gilt die Regel aus dem Pseudocode.')}`),
      topic('Vereinigung nach Rang und Pfadkompression', 'Union by rank and path compression', '49–66',
        'Führe zwei Zeilen, parent und rank. Die Kompression leitet Eltern um. Erhöhe den Rang nur bei der Vereinigung zweier verschiedener Wurzeln desselben Rangs.', `
        <p>PC-Find-Set folgt den Eltern bis zum Repräsentanten und setzt beim Rückweg für jeden Knoten auf diesem Pfad den Elternknoten auf die Wurzel. Bei PC-Union kommt der kleinere Rang unter den größeren. Nur bei gleichen Rängen wächst der Rang der siegenden Wurzel um 1. Nach der Kompression wird der Rang nicht neu berechnet.</p>
        ${worked('Pfadkompression', [
          'PC-Find-Set(1) stellt zuerst fest, dass 4 der Repräsentant ist.',
          'Auf dem Rückweg setzt es parent(2)=4 und parent(1)=4. Die übrigen Zeiger außerhalb des besuchten Pfads bleiben, wie sie sind.',
          'Das nächste Find-Set(1) erreicht 4 mit einem Zeiger. Behalte die Ränge, wie sie waren.'
        ], { task: "Rufe PC-Find-Set(1) für den Elternpfad 1 → 2 → 4 auf, wobei parent(4) = 4 gilt." })}
        <p>Für einen Repräsentanten r gilt |Menge| ≥ 2<sup>rank(r)</sup>. Jeder Rang wächst auf dem Weg zur Wurzel streng. In der Vorlesung ist die Gesamtschranke O(m log* n) für m Operationen, von denen n Mengen erzeugen. Die Berechnung von log* 16 verläuft 16 → 4 → 2 → 1, also drei Anwendungen von log₂.</p>
        ${fast('Führe auf Papier zwei Zeilen, parent und rank. Finde bei Find-Set zuerst die Wurzel und korrigiere dann alle Werte auf dem Pfad. Bei gleichen Rängen erhält im Pseudocode PC-Union(x,y) die Wurzel von y den Rang +1.')}`),
      topic('Graph, Schnitt und sichere Kante', 'Graphs, cuts and safe edges', '68–85, 112–116',
        'Markiere beide Seiten des Schnitts. Die leichteste Kante über den Schnitt ist sicher, wenn alle bereits gewählten Kanten innerhalb einer der beiden Seiten bleiben.', `
        <p>Ein Graph ist G = (V,E). Die Adjazenzmatrix ermöglicht eine Θ(1)-Kantenprüfung bei Θ(|V|²) Speicher. Die Adjazenzliste braucht O(|V|+|E|) und lässt dich nur die tatsächlichen Nachbarn lesen. In einem zusammenhängenden ungerichteten gewichteten Graphen verbindet ein Spannbaum alle Knoten mit |V|−1 Kanten und ohne Zyklen.</p>
        <p>Ein Schnitt (S,V−S) <em>respektiert</em> A, wenn keine bereits gewählte Kante aus A den Schnitt kreuzt. Die leichteste Kante über einen solchen Schnitt ist sicher für A. Fügt man diese Kante einem MST hinzu, der sie noch nicht enthält, entsteht ein Zyklus. Aus ihm kannst du eine andere Kante über denselben Schnitt entfernen, wobei das Gewicht gleich bleibt oder sinkt.</p>
        ${worked('Leichteste Kante über einen Schnitt', [
          'Für S = {A,B} liegen beide Enden der Kante AB in S. Der Schnitt respektiert daher {AB}.',
          'Den Schnitt kreuzen AC mit Gewicht 5 und BC mit Gewicht 3. Wähle <strong>BC</strong>, die leichteste Kante über den Schnitt.',
          'Der Schnitt respektiert die vorhandene Menge, also kannst du BC hinzufügen und das Ergebnis dennoch zu einem minimalen Spannbaum erweitern.'
        ], { task: 'Für AB = 1, AC = 5 und BC = 3 ist AB bereits gewählt. Welche Kante ist über den Schnitt S = {A,B} sicher?' })}`),
      topic('Kruskal und Prim auf demselben Graphen', 'Minimum spanning trees · Kruskal and Prim', '86–111, 117',
        'Kruskal prüft Kanten nach Gewicht und verbindet Komponenten. Prim betrachtet für den nächsten Schritt den Rand des einen Baums, den er bereits aufbaut.', `
        <p>Kruskal liest alle Kanten nach aufsteigendem Gewicht. Er akzeptiert eine Kante nur, wenn ihre Enden verschiedene Repräsentanten haben. Prim hält einen wachsenden Baum und akzeptiert die leichteste Kante, die vom Baum zu einem äußeren Knoten führt.</p>
        ${worked('Kruskal und Prim', [
          'Kruskal nimmt AB und BC. AC überspringt er, weil A und C bereits verbunden sind. Dann nimmt er CD, also hat der MST 3 Kanten mit Gewicht <strong>7</strong>.',
          'Prim nimmt von D aus zuerst DC=4. Aus {D,C} wählt er CB=2 und aus {D,C,B} wählt er BA=1. So gelangt er zum selben Baum mit Gewicht 7.',
          'Prüfe, dass alle 4 Knoten vorhanden sind. Prim wählt die Gewichte 4,2,1, weil er in jedem Schritt nur den aktuellen Rand des Baums betrachtet.'
        ], { lab: "spanning" })}
        ${fast('Ist die Methode nicht vorgegeben, ist es bei einem kleinen Graphen mit Gewichtsliste am schnellsten, einmal zu sortieren und neben jede Kante „nehmen“ oder „überspringen“ zu schreiben. Wird Prim verlangt, führe key(v) als Gewicht der einen billigsten Verbindung zum aktuellen Baum. Der Schlüssel ist nicht die Summe vom Startknoten aus.')}
        <p>Für einen zusammenhängenden einfachen Graphen dauert Kruskal mit Sortieren O(|E| log |V|). Prim mit binomialem Heap hat dieselbe Schranke, und mit Fibonacci-Heap und Adjazenzliste O(|E|+|V| log |V|). Dann sind Insert und DecreaseKey amortisiert O(1) und ExtractMin amortisiert O(log |V|).</p>`)
    ]
  },
  P11: {
    englishTitle: 'Graphs II',
    intro: 'Stelle zuerst fest, was verlangt ist. Ein Durchlauf verwendet eine Warteschlange oder einen Stapel. Entscheide bei kürzesten Wegen, ob Entfernungen von einer Quelle oder für alle Paare gesucht sind, und prüfe, ob es negative Gewichte gibt.',
    topics: [
      topic('Allgemeiner Graphdurchlauf, DFS und BFS', 'Graph traversal · depth-first and breadth-first search', '6–23',
        'Merke dir bei BFS den ersten Vorgänger jedes Knotens. Folge diesen Vorgängern vom Ziel zur Quelle und kehre die Liste um, um den kürzesten Weg nach Kantenanzahl zu erhalten.', `
        <p>Das allgemeine Traverse legt (p,v) in einem Beutel ab. Entnimmt es erstmals ein noch unmarkiertes v, markiert es dieses, setzt parent(v)=p und fügt die ausgehenden Kanten hinzu. Ein Stapel ergibt DFS, eine Warteschlange ergibt BFS. Ist der Graph nicht zusammenhängend, beginne erneut bei jedem noch unmarkierten Knoten, und du erhältst einen Durchlaufwald. Folge im gerichteten Graphen den ausgehenden Kanten.</p>
        ${worked('Durchläufe BFS und DFS', [
          'BFS legt B und dann C in die Warteschlange. Nach B wird D in die Warteschlange eingefügt, die Besuchsreihenfolge lautet also A, B, C, D.',
          'Rekursives DFS geht bei gleicher Nachbarreihenfolge A, B, D und kehrt erst dann für C zurück.',
          'BFS liefert den kürzesten Weg nach Kantenanzahl zu D, A → B → D, mit Länge 2.'
        ], { task: "A hat die Nachbarn B und C, B hat den Nachbarn D. Schreibe die Reihenfolge von BFS und DFS ab A auf, mit den Nachbarn in der vorgegebenen Reihenfolge." })}
        ${fast('Führe bei BFS eine Warteschlange nach Ebenen und notiere den ersten Vorgänger. Lege bei einem iterativen DFS, der die Reihenfolge eines rekursiven DFS liefern soll, die Nachbarn in umgekehrter Reihenfolge auf den Stapel. Gibt die Aufgabe konkreten Pseudocode vor, folge dessen Reihenfolge der Push-Operationen.')}
        <p>Mit einer Adjazenzliste beträgt die Zeit O(|V|+|E|). BFS liefert den kürzesten Weg nach Kantenanzahl. DFS liefert einen Durchlaufbaum, daher kann der dabei gewählte Weg länger sein.</p>`),
      topic('SSSP, Kantenrelaxierung und Baum der kürzesten Wege', 'Single-source shortest paths and edge relaxation', '25–44',
        'Berechne dist(u)+w(u,v). Ist es kleiner als dist(v), ändere sofort die Entfernung und pred(v). Später rekonstruiert pred den Weg für dich.', `
        <p>InitSSSP setzt dist(s)=0, die übrigen Entfernungen auf ∞ und alle pred auf NULL. Relaxiere eine gespannte Kante so, dass dist(v) die neue Summe wird und pred(v)=u gilt. Den Weg liest du rückwärts über pred bis zur Quelle s.</p>
        ${equation('dist(u) + w(u,v) < dist(v) ⇒ dist(v) ← dist(u) + w(u,v)')}
        <p>Der Baum der kürzesten Wege SPT enthält die kürzesten Wege von der gegebenen Quelle. Der minimale Spannbaum MST minimiert die Summe der Gewichte aller seiner Kanten.</p>
        ${worked('Kürzeste Wege und minimaler Spannbaum', [
          'Der MST nimmt die zwei leichtesten Kanten, die alle drei Knoten verbinden. Das sind AB und BC mit dem Gesamtgewicht 2 + 2 = 4.',
          'Für den SPT von A aus kostet der Weg zu B 2. C erreicht man direkt für 3 und über B für 2 + 2 = 4.',
          'Der SPT nimmt daher AB und AC. Die Wahl hängt vom Ziel ab, das du optimierst.'
        ], { task: 'Bestimme im Graphen mit AB = 2, BC = 2 und AC = 3 den MST und den SPT mit Quelle A.' })}
        <p>Ein negativer Zyklus zerstört einen endlichen kürzesten Weg zu t, wenn er von s aus erreichbar ist und von diesem Zyklus aus t erreicht werden kann. Jeder Umlauf des Zyklus senkt die Kosten weiter. Bei SSSP von s aus ändert ein nicht erreichbarer negativer Zyklus das Ergebnis nicht.</p>`),
      topic('Dijkstra-Algorithmus', 'Dijkstra’s algorithm', '45–60',
        'Bei nichtnegativen Gewichten ist das Ziel fertig, sobald du es als Minimum entnimmst. Dann kannst du aufhören, wenn nur der Weg dorthin verlangt ist.', `
        <p>Entnimm bei nichtnegativen Gewichten den noch nicht bearbeiteten Knoten mit kleinstem dist und relaxiere seine ausgehenden Kanten. Seine Entfernung ist endgültig, denn jeder Weg über einen noch nicht bearbeiteten Knoten müsste mit einer gleich großen oder größeren Entfernung beginnen und ein nichtnegatives Gewicht addieren. Mit dem Fibonacci-Heap aus den Folien beträgt die Zeit O(|E|+|V| log |V|).</p>
        ${worked('Dijkstra-Algorithmus', [
          'Beginne bei A. Schreibe nach dem Relaxieren dist(B)=5 mit pred(B)=A und dist(C)=2 mit pred(C)=A.',
          'C hat das kleinste dist. Über C ist der Kandidat für B gleich 2+1=3, also korrigiere dist(B) auf 3 und pred(B) auf C.',
          'Entnimm B mit 3. Der kürzeste Weg zu B ist A → C → B mit den Kosten <strong>3</strong>.'
        ], { lab: "dijkstra" })}
        ${fast('Verwende bei einem kleinen Graphen eine Tabelle mit dist und pred. Ändere mit jedem entnommenen Knoten nur die betroffenen Zeilen. Ist nur der Weg zu t verlangt, kannst du aufhören, wenn du t als kleinstes dist entnimmst. Das erstmalige Finden von t genügt nicht.')}`),
      topic('Bellman–Ford und negative Kanten', 'Bellman–Ford and negative-weight edges', '61–80',
        'Warte für ein früheres Ende auf einen ganzen Durchgang ohne Verbesserung. Eine Verbesserung in einem zusätzlichen Durchgang nach |V|−1 Durchgängen verrät einen erreichbaren negativen Zyklus.', `
        <p>Die Folien zeigen eine Variante mit in Phasen geteilter Warteschlange und eine Variante mit Durchgängen über die Kanten. Für die Handrechnung kannst du alle Kanten in der vorgegebenen Reihenfolge durchlaufen. In der Standardvariante genügen höchstens |V|−1 Durchgänge, danach eine zusätzliche Prüfung gespannter Kanten mit erreichbarem Anfang. Der Pseudocode der Folie verwendet |V| Durchgänge und dann die Prüfung. Wird eine Tabelle nach Phasen des genauen Pseudocodes verlangt, befolge die angegebene Anzahl, Reihenfolge und Aktualisierung.</p>
        ${worked('Bellman–Ford', [
          'Erster Durchgang: B hat noch ∞, daher wird die erste Kante nicht relaxiert. Die anderen beiden Kanten setzen d(B)=4 und d(C)=5.',
          'Zweiter Durchgang: Über B ist der Kandidat für C gleich 4−2=2, also schreibe d(C)=2 und pred(C)=B. Alles andere bleibt unverändert.',
          'Bei der zusätzlichen Prüfung gibt es keine gespannte Kante. Du erreichst C über A → B → C mit den Kosten <strong>2</strong>.'
        ], { task: "Bestimme den kürzesten Weg von A nach C. Relaxiere die Kanten in der Reihenfolge B→C(−2), A→B(4), A→C(5)." })}
        ${fast('Ändert ein ganzer Durchgang kein dist, bist du schon fertig. Höre nicht nach einer einzelnen Kante ohne Änderung auf. Kannst du auch nach |V|−1 Durchgängen dist über eine erreichbare Kante noch verbessern, gibt es einen von der Quelle aus erreichbaren negativen Zyklus.')}`),
      topic('APSP und Floyd–Warshall', 'All-pairs shortest paths and Floyd–Warshall', '81–102',
        'Vergleiche in Phase r die alte Entfernung von u nach v mit dem Weg über r. Überspringe Kandidaten mit unendlicher Entfernung zu oder von r.', `
        <p>APSP verlangt die Entfernungen für alle geordneten Paare. Die Wiederholung von SSSP von jeder Quelle aus ist eine Methode. Bei DP mit der Anzahl erlaubter Kanten k hast du |V|³ Zustände und bis zu |V| Kandidaten pro Zustand. Floyd–Warshall nutzt einen nützlicheren dritten Index r: Die inneren Knoten des Wegs dürfen nur 1, …, r sein.</p>
        ${equation('dist(u,v,r) = min{ dist(u,v,r−1), dist(u,r,r−1) + dist(r,v,r−1) }')}
        <p>Trage für r=0 auf der Diagonale 0 ein, dort wo eine direkte Kante existiert deren Gewicht, sonst ∞. Verwende in jeder Phase r als Zwischenknoten. Die äußere Schleife läuft über r. Die Zeit ist Θ(|V|³), und das Speichern aller Schichten braucht Θ(|V|³) Speicher. Gibt es keinen negativen Zyklus und werden nur endliche Entfernungen gebraucht, genügt das Arbeiten in derselben Matrix mit Θ(|V|²) Speicher.</p>
        ${worked('Floyd–Warshall', [
          'Anfangs ist d(A,C)=8 und d(A,B)+d(B,C)=3+2=5.',
          'Kommt B als Zwischenknoten an die Reihe, trage in d(A,C) min(8,5)=5 ein.',
          'Es gibt keine weitere Verbesserung. A → B → C hat die endliche Länge <strong>5</strong>.'
        ], { lab: "floyd" })}
        ${fast('Betrachte auf Papier in Phase r nur Zeilen u, für die d(u,r) endlich ist, und Spalten v, für die d(r,v) endlich ist. Trage die Änderungen in die Matrix ein, wenn keine getrennten Schichten verlangt sind. Ein negativer Wert auf der endlichen Diagonale zeigt, dass der Graph einen negativen Zyklus enthält.')}`)
    ]
  },
  P12: {
    englishTitle: 'Introduction to Computational Complexity',
    intro: 'Verwende für einen Beweis mit den Klassen P und NP eine Ja/Nein-Frage. Schreibe für die Zugehörigkeit zu NP das Zertifikat und die Überprüfung auf. Zeige für die NP-Schwere, wie eine Lösung des neuen Problems ein bereits bekanntes NP-schweres Problem lösen würde.',
    topics: [
      topic('P, NP, co-NP und Erfüllbarkeit von Schaltkreisen', 'P, NP, co-NP and circuit satisfiability', '4–36',
        'Schreibe für die Zugehörigkeit zu NP, wie das Zertifikat für die Antwort JA aussieht, und erkläre, wie du es in polynomieller Zeit überprüfst.', `
        <p>P enthält Ja/Nein-Probleme, die in polynomieller Zeit in der Länge der Eingabekodierung lösbar sind. In NP hat die Antwort JA ein Zertifikat polynomieller Länge und eine Überprüfung in polynomieller Zeit. In co-NP existiert ein solches Zertifikat für die Antwort NEIN. P ist in beiden enthalten. Ob P = NP gilt, bleibt eine offene Frage.</p>
        ${worked('P, NP und co-NP am Beispiel eines Schaltkreises', [
          'Sind alle Eingabebits gegeben, durchlaufe den Schaltkreis von den Eingängen zum Ausgang. Jedes Gatter wertest du einmal aus. Die Frage liegt in P.',
          'Bei der Frage, ob es eine Eingabe gibt, für die die Ausgabe 1 ist, besteht das Zertifikat aus den konkreten Eingabewerten. Berechne die Ausgabe und akzeptiere, wenn sie 1 ist. So zeigt sich die Zugehörigkeit zu NP.',
          'Bei der Frage, ob die Ausgabe für jede Eingabe 1 ist, ist das Zertifikat der Antwort NEIN ein einziges Gegenbeispiel, eine Eingabe, die 0 liefert. Das ergibt die Zugehörigkeit zu co-NP.'
        ], { task: "Ordne für einen booleschen Schaltkreis ohne Rückkopplung die Fragen zu einer einzelnen Eingabe, zur Existenz einer Eingabe und zu allen Eingaben ein." })}
        ${fast('Unterstreiche den Quantor. „Für eine gegebene Eingabe“ verlangt eine Berechnung, „es existiert eine Eingabe“ verlangt ein einziges JA-Zertifikat, und „für jede Eingabe“ wird durch ein einziges NEIN-Zertifikat widerlegt. Nenne für eine Clique der Größe k k Knoten und prüfe jedes ihrer Paare. Nenne für einen Hamiltonpfad die Reihenfolge der Knoten und prüfe Eindeutigkeit und die benachbarten Kanten.')}`),
      topic('NP-schwer, NP-vollständig und die Richtung der Reduktion', 'NP-hardness, NP-completeness and reduction direction', '37–47',
        'Gehe zum Beweis der Schwere von einem bekannten schweren Problem zum neuen. Frage dich, wie du mit einem Löser für das neue das alte lösen würdest.', `
        <p>Ein NP-schweres Problem Π lässt polynomielle Reduktionen aller Probleme aus NP zu. Zeige für die NP-Vollständigkeit auch, dass Π zur Klasse NP gehört. Auf den Folien heißt diese Bedingung NP-Einfachheit.</p>
        ${equation('A', subscript('≤', 'p'), 'Π,   A(x) = DA ⇔ Π(f(x)) = DA')}
        <p>Die Transformation f wandelt jede Eingabe x des bekannten Problems A um. Sie muss polynomiell sein und die Antwort in beiden Richtungen erhalten.</p>
        ${worked('Was in einen Beweis der NP-Vollständigkeit gehört', [
          'Gib für Π ein Zertifikat an und beschreibe die Überprüfung in polynomieller Zeit.',
          'Nimm ein A, von dem du bereits weißt, dass es NP-schwer ist. Wandle seine beliebige Eingabe x in eine Eingabe f(x) für Π um.',
          'Beweise beide Richtungen JA ⇔ JA und schätze die Kosten der Umwandlung ab. Dann löst ein gedachter polynomieller Algorithmus für Π über f auch A. Folgere NP-Schwere und NP-Vollständigkeit.'
        ])}
        ${fast('Schreibe über den Beweis sofort „bekanntes schweres A → neues Π“. Prüfe die Frage: Wenn mir jemand einen Löser für Π gäbe, könnte ich damit A lösen? Wenn nicht, ändere die Konstruktion oder prüfe die Richtung.')}`),
      topic('Reduktion von Schaltkreis-Erfüllbarkeit auf SAT', 'Reduction from Circuit SAT to SAT', '48–62',
        'Ordne dem Ausgang jedes Gatters eine Variable zu und verwende sie auf allen Zweigen wieder. Füge die Bedingung hinzu, dass der Ausgang des gesamten Schaltkreises 1 ist.', `
        <p>Führe für den Ausgang jedes Gatters eine Zwischenvariable ein. Gib jedes Gatter als Äquivalenzbedingung zwischen dieser Variablen und der Operation auf den Eingängen des Gatters an. Verbinde alle Bedingungen durch Konjunktion und füge am Ende die Forderung hinzu, dass der Ausgang des Schaltkreises 1 ist. Bei der Reihenfolge von den Eingängen zum Ausgang bestimmt jede Bedingung den Ausgang des jeweiligen Gatters eindeutig.</p>
        ${worked('Reduktion eines Schaltkreises auf SAT', [
          'Schreibe F = (y ⇔ (x₁ ∧ x₂)) ∧ (z ⇔ ¬y) ∧ z.',
          'Liefert der Schaltkreis bei einer Eingabe 1, setze y und z auf die tatsächlichen Ausgänge der Gatter. Alle Teile von F sind wahr.',
          'Hat F eine erfüllende Belegung, erzwingen die ersten beiden Äquivalenzen die richtigen Gatterwerte, und z erzwingt die Ausgabe 1. Dieselben x₁ und x₂ erfüllen den Schaltkreis.',
          'Die Konstruktion liefert pro Gatter fester Stelligkeit eine Bedingung konstanter Größe und läuft in polynomieller Zeit. Deshalb ist SAT NP-schwer. Eine gegebene Belegung für SAT lässt sich durch Auswerten der Formel überprüfen, also liegt SAT in NP und ist damit NP-vollständig.'
        ], { lab: "circuit" })}
        ${fast('Verwendet der Schaltkreis den Ausgang desselben Gatters mehrfach, nimm dieselbe Zwischenvariable. So vermeidest du das mehrfache Kopieren der Teilformel. Für diese SAT-Aufgabe genügt eine allgemeine boolesche Formel. Verlangt die Frage ausdrücklich 3-SAT oder CNF, musst du genau diese Form liefern.')}`)
    ]
  }
};

