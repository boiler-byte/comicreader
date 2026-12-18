Comic Reader – v7.1
=================

Neu in v7.1: Der Randlos-Modus blendet erkannte schwarze Fußbalken
mit heller Schrift aus. Der erkannte Balken im Beispiel ist 64 Pixel
bei 2047 Pixel Gesamthöhe (3,13 %), nicht 3,84 %. Die Toleranz
beträgt jetzt etwa 2,7–4,8 % der ursprünglichen Bildhöhe. Die
Erkennung prüft die Lage, eine scharfe obere Kante, den dunklen
Hintergrund und schriftähnliche helle Strukturen. Die Berechnung
erfolgt lokal, ohne OCR oder Internet. Reine schwarze Bildbereiche
werden nicht allein anhand ihrer Farbe oder Höhe entfernt.
Weiße und transparente Außenränder werden weiterhin erkannt.
Im Modus „Ganz“ bleibt die Seite vollständig sichtbar. Die ursprüngliche
Comic-Datei wird niemals verändert. Bei uneindeutigen Seiten kann ein
Balken stehen bleiben; ähnliche Bildinhalte können im Einzelfall mit
einem Balken verwechselt werden.

Seit v6: ZIP- und CBZ-Dateien von anderen Apps empfangen.

- Android (unterstützte installierte PWA/WebAPK): Im Dateimanager oder
  einer anderen App eine ZIP-/CBZ-Datei auswählen, „Teilen“ antippen und
  „Comic Reader“ auswählen. Die Seitenliste öffnet sich ohne erneute
  Dateiauswahl.
- Unterstützte Desktop-Browser (Chromium): „Öffnen mit“ > Comic Reader.
  Der Browser kann beim ersten Öffnen nach der Berechtigung fragen.
- Eine Datei pro Übergabe; bei mehreren wird die erste passende
  ZIP-/CBZ-Datei geöffnet. Die normale Dateiauswahl bleibt verfügbar.

Die Unterstützung der Dateizuordnung und des Teilen-Menüs hängt von
Betriebssystem, Browser und der Installation ab. Auf iPad/iPhone steht
die Übergabe an eine PWA unter Umständen nicht zur Verfügung.
Aktualisiere zuerst die App online, schließe sie und öffne sie erneut.
Falls die Dateizuordnung nicht erscheint, installiere die PWA erneut
(ohne Website-Daten zu löschen).

Seit v5:
- In der Bild-Ansicht die Seitenzahl oben rechts antippen. Die Auswahl
  zeigt alle Seiten mit Dateinamen und springt direkt zur gewählten Seite.
- Der Weiterlesen-Button ist größer. Die Liste markiert alle Seiten bis
  zum letzten Lesestand blau und hebt die zuletzt gelesene Seite hervor.
- Die installierte App fordert Vollbild an. Wenn der Browser die
  Fullscreen-API unterstützt, steht zusätzlich ein Vollbild-Button (⛶)
  in der Bild-Ansicht zur Verfügung.

Die Systemleiste mit Uhrzeit und Akkustand kann nur ausgeblendet werden,
wenn das Betriebssystem bzw. der Browser dies für Web-Apps zulässt.
Auf iPads kann die Statusleiste trotz Vollbild-Einstellung sichtbar bleiben.
Bei einer bereits installierten PWA kann es nötig sein, die App nach dem
Update vollständig zu schließen und erneut zu öffnen. Falls das Manifest
noch nicht übernommen wurde, kann eine Neuinstallation erforderlich sein.
Achtung: Nicht die Website-Daten löschen, da dabei der Lesestand verloren
gehen kann. Für Updates möglichst dieselbe Webadresse verwenden.

Seit v4: Blättern auch bei vergrößerter Seite. Scrolle das Bild bis
zum linken oder rechten Rand. Eine neue horizontale Wischgeste nach
außen blättert zur vorherigen bzw. nächsten Seite. Wischen zurück ins
Bild oder nach oben/unten verschiebt das Bild wie gewohnt. Beim
Seitenwechsel wird der Zoom wie bisher zurückgesetzt.

Die installierbare Progressive Web App (PWA) mit Offline-App-Shell und
maximal 50 Einträgen in der lokalen Comic-Historie bleibt erhalten.

START UND INSTALLATION

1. Entpacke die ZIP-Datei vollständig. Belasse index.html, sw.js,
   manifest.webmanifest und den Ordner icons/ zusammen.
2. Stelle den Ordner auf einem HTTPS-fähigen statischen Webserver bereit.
   Alternativ zum lokalen Testen mit installiertem Python:
       python3 -m http.server 8000
   Führe diesen Befehl IM entpackten Ordner ComicReader-v7.1 aus und öffne
   anschließend http://localhost:8000 im Browser.
3. Öffne die App einmal online bzw. bei laufendem lokalen Server, damit
   der Service Worker die App-Dateien für den Offline-Betrieb speichert.
4. Installiere die App über „App installieren“, wenn der Button erscheint,
   oder über das Installationsmenü des Browsers. Auf iPhone/iPad nutze
   Safari > Teilen > Zum Home-Bildschirm.

Direktes Öffnen von index.html als lokale Datei funktioniert weiterhin
als HTML-Reader, aktiviert jedoch keine PWA-Installation und keinen
Service Worker. Auf Mobilgeräten ist für die PWA-Installation HTTPS
erforderlich (localhost ist eine Entwicklungs-Ausnahme).

OFFLINE UND DATEN

Die App-Dateien werden im Browser-Cache gespeichert. Im Normalbetrieb
bleiben die CBZ- und ZIP-Dateien auf dem Gerät. Geteilte Archive werden
vom aktiven Service Worker lokal in einem separaten, temporären Cache
entgegengenommen, an den Reader übergeben und danach daraus gelöscht.
Nicht abgeholte Übergaben werden nach einer Stunde bei der nächsten
App-Navigation oder Übergabe bereinigt. Für das Teilen muss der v7.1-
Service-Worker installiert und aktiv sein. Der statische Webserver
sollte POST auf share-target ablehnen, falls kein Service Worker aktiv
ist; ein Upload-Endpunkt ist nicht erforderlich.
Nach einem Neustart wählst du die gewünschte Comic-Datei erneut aus;
der letzte Lesestand wird anhand des gespeicherten Hashs erkannt.

Der localStorage speichert maximal 50 zuletzt genutzte Comics. Beim
Öffnen bzw. Weiterlesen eines Comics wird dessen Eintrag ans Ende der
Historie verschoben; der älteste Eintrag wird bei Bedarf entfernt.
Ältere Historien mit mehr als 50 Einträgen werden beim Start gekürzt.

Der Lesefortschritt ist an den Browser und den jeweiligen Ursprung
(Adresse/Port) der App gebunden. Beim Wechsel von einer lokalen
HTML-Datei zu einer gehosteten PWA wird er daher möglicherweise nicht
übernommen. Das Löschen von Website-Daten entfernt auch die Historie.

Voraussetzung ist ein aktueller Browser mit ZIP-DEFLATE-Unterstützung
(DecompressionStream). Einzelne Bilder sind wie zuvor auf 256 MB begrenzt.
