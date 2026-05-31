# Vaellus: Kilpisjärvi → Halti

Rauhallinen vaellussimulaatio selaimessa. Kulje noin 55 km:n matka Kilpisjärveltä Suomen korkeimmalle huipulle, Haltiin.

## Pelaa

Avaa `index.html` selaimessa (kaksoisklikkaus tai paikallinen palvelin).

```bash
# Valinnainen: paikallinen palvelin
npx --yes serve .
```

## Pelitilat

- **Rauhallinen** — 6–13 km / päivä, tuvalla jatka seuraavaan tai leiriydy
- **Reipas vaellus** — 12–28 km / päivä, voit ohittaa useamman tuvan saman päivän aikana

## Mekaniikat

- **Energia, kylläisyys, vesi, lämpö** — vaellus tekee nälkäiseksi; syöminen täyttää kylläisyyttä
- **Sää** — selkeä, pilvinen, sade, tuuli, lumikuuro, revontulet
- **Tuvat** — saapuessasi voit leiriytyä tai jatkaa seuraavaan tupaan samana päivänä, jos voimat riittävät
- **Tapahtumat** — porot, sumu, marjat, muita vaeltajia
- **Tuvat (km)** — Kilpisjärvi (0) → Saarijärvi (11) → Kuonjarjoki (25) → Meekonjärvi (35) → Pitsusjärvi (47) → Halti (55)

## Tavoite

Saavuta Halti ennen kuin energia, vesi tai lämpö loppuu — tai ennen kuin päivät loppuvat (10 päivää).

Ei asennusta, ei build-vaihetta: pelkkä HTML, CSS ja JavaScript.
