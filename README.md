# Mondflug

Interaktiver Flug zum Mond für die Meta Quest 3 (WebXR), auch am Handy oder PC nutzbar. Kein Build nötig: Ordner über HTTPS ausliefern und `index.html` öffnen.

- `main.js` Ablauf, Eingabe, Anzeige
- `scenery.js` Startplatz, Erde, Mond, Gelände
- `tour.js` Rundflug: Sonne, Planeten, Asteroiden, Nebel, Schwarzes Loch
- `ship.js` Kanzel, Mondlander, Rakete, Fahne
- `sound.js` live erzeugte Klänge

Steuerung in VR: Trigger bestätigt, bremst und springt. Linker Stick lenkt und geht, rechter Stick dreht (Mond) oder regelt das Sinken (Landung). Greiftaste stellt die Fahne auf oder greift Gegenstände. B überspringt.

Quellen: three.js (MIT). Erd-, Wolken- und Mondbilder aus three.js und three-globe (MIT), auf Grundlage von NASA-Aufnahmen. Planetenbilder und Saturnringe: [Solar System Scope](https://www.solarsystemscope.com/textures/), CC BY 4.0, verkleinert. Nebel und Milchstraße sind erzeugt. Das Kraterrelief ist erzeugt und nicht kartengenau.
