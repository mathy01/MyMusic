MYMUSIC – Offline-Prototyp

Funktionen:
- Audiodateien (z. B. MP3, M4A, WAV) hinzufügen
- Importierte Audiodateien werden lokal im Browser gespeichert (IndexedDB)
- Bereits gespeicherte Dateien können ohne Internet abgespielt werden
- Media Session-Steuerung für unterstützte Browser: Sperrbildschirm/Headset-Steuerung
- PWA-Grundgerüst mit Service Worker für Offline-Aufruf der App-Oberfläche
- Liquid-Glass-inspirierte Optik

Wichtig:
- Spotify-CSV importiert nur Titelnamen und Interpreten, nicht die Musikdateien.
- Spotify-Katalog und Spotify-Premium-Funktionen sind nicht enthalten.
- Bildschirm-aus-/Hintergrundwiedergabe hängt von iOS, Safari, Installationsart und Energiespareinstellungen ab. Die App verwendet Media Session API und einen normalen Audio-Player; iOS kann Hintergrundwiedergabe bei Web-Apps trotzdem einschränken. Deshalb kann es nicht wie bei der offiziellen Spotify-App garantiert werden.
- Für Installation als iPhone-Web-App und Service Worker muss die Seite über HTTPS gehostet werden. Danach in Safari: Teilen > Zum Home-Bildschirm.
- Offline-Wiedergabe funktioniert erst, nachdem die Musikdateien importiert wurden. Browser-Speicher kann vom Betriebssystem begrenzt oder gelöscht werden.
- Nur Audiodateien verwenden, die du rechtmäßig besitzt oder nutzen darfst.

Zum lokalen Testen:
Ein einfacher Doppelklick auf index.html kann Service Worker/PWA-Funktionen blockieren. Für den Offline-App-Shell-Test über HTTPS hosten.
