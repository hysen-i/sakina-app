# Quellen – Modul qibla

- **Kaaba-Koordinaten:** 21.422487° N, 39.826206° O (WGS84, allgemein verwendete Position der Kaaba, z. B. OpenStreetMap-Objekt «Kaaba»).
- **Richtung:** Anfangskurs auf dem Grosskreis (Standardformel der sphärischen Trigonometrie), Entfernung nach der Haversine-Formel mit mittlerem Erdradius 6371 km.
- **Standort:** aus den Gebets-Einstellungen der Kern-App (`ctx.location()` bzw. `ctx.prayer.settings`) oder per GPS (Geolocation API des Browsers, nur auf dem Gerät).
- **Kompass:** Sensoren des Geräts über `DeviceOrientationEvent` (iOS: `webkitCompassHeading` nach `DeviceOrientationEvent.requestPermission()`, Android: `deviceorientationabsolute`). Handy-Kompasse zeigen meist den magnetischen Norden; die Missweisung kann in den Einstellungen korrigiert werden (Schweiz ca. +3°, Kosovo/Albanien ca. +5°, Quelle: NOAA World Magnetic Model, https://www.ngdc.noaa.gov/geomag/calculators/magcalc.shtml).
- Keine Inhalte aus fremden Quellen.
