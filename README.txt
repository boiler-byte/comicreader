Comic Reader – v3
=================

Neu: Installierbare Progressive Web App (PWA) mit Offline-App-Shell und
maximal 50 Einträgen in der lokalen Comic-Historie.

START UND INSTALLATION

1. Entpacke die ZIP-Datei vollständig. Belasse index.html, sw.js,
   manifest.webmanifest und den Ordner icons/ zusammen.
2. Stelle den Ordner auf einem HTTPS-fähigen statischen Webserver bereit.
   Alternativ zum lokalen Testen mit installiertem Python:
       python3 -m http.server 8000
   Führe diesen Befehl IM entpackten Ordner ComicReader-v3 aus und öffne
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

Die App-Dateien werden im Browser-Cache gespeichert. Die CBZ- und
ZIP-Dateien bleiben auf dem Gerät und werden nicht hochgeladen.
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
