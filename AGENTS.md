# AGENTS.md

Juhised AI-agentidele (ja inimestele), kes selles repos töötavad.

## Mis programm see on

**Arva number** – käsurea (terminali) mäng TypeScriptis.

- Mängija sisestab alguses oma nime.
- Programm mõtleb juhusliku täisarvu vahemikus **1–10**.
- Mängija arvab; vale vastuse korral öeldakse „Liiga väike“ / „Liiga suur“ ja ta saab uuesti proovida.
- Skoor = **vigade arv** (0 = täiuslik). Väiksem on parem.
- Pärast igat mängu salvestatakse tulemus edetabelisse ja kuvatakse TOP 10. Seejärel küsitakse „Mängime veel? (j/n)“.

## Failid

| Fail | Sisu |
|------|------|
| `index.ts` | Kogu programm: värvid/banner, edetabeli lugemine-salvestamine, mänguloogika, `main()` |
| `leaderboard.json` | Edetabel (tekib/uueneb automaatselt mängu käigus) |
| `.gitignore` | Ignoreerib `node_modules/` ja `leaderboard.json` |

Sõltuvusi pole – kasutatakse ainult sisseehitatud mooduleid (`node:readline/promises`, `node:fs`, `node:path`, `node:url`). `package.json` puudub.

## Käivitamine

```
bun index.ts
```

(Töötab ka Node'iga: `npx tsx index.ts`.)

## Andmemudel

`leaderboard.json` on massiiv, **üks kirje mängija kohta** (nimi võrreldakse tõstutundetult):

```json
{ "name": "kenert", "bestScore": 0, "gamesPlayed": 2, "lastPlayed": "2026-12-01T12:58:30.114Z" }
```

- `bestScore` – parim (vähim) vigade arv; uuendatakse ainult siis, kui uus tulemus on parem.
- Sorteerimine: `bestScore` kasvavalt, viigi korral varasem `lastPlayed` eespool.

## Koodistiil ja reeglid

- Keel: TypeScript, ES-moodulid, ilma build-sammuta.
- **Kasutajale nähtav tekst ja kommentaarid on eesti keeles.** (Erand: bannerite pealkiri on inglise keeles.)
- Konstandid (`MIN`, `MIN_MAX`, `MAX_LIMIT`, `TOP_N`) on faili alguses. Maksimaalse numbri (vahemiku ülempiiri) küsib mängija mängu alguses; `MAX_LIMIT` piirab, kui suur see tohib olla.
- Värvid käivad läbi `style` objekti; värve ei kasutata, kui väljund pole terminal või `NO_COLOR` on seatud.
- Mängija nimi lõigatakse 20 märgini.
- Ära lisa välist sõltuvust, kui sama saab teha sisseehitatud moodulitega.

## Testimine

Automaatteste pole. Kontrolli muudatusi käsitsi: `bun index.ts`, mängi üks ring läbi ja vaata, et edetabel uueneb.

- **Ära testi päris `leaderboard.json` peal** – kopeeri `index.ts` ajutisse kausta ja käivita seal (edetabeli fail tekib skripti kõrvale).
- Teadaolev piirang: Buniga ei tööta toru (pipe) kaudu antav sisend, nt `printf 'Mari\n5\n' | bun index.ts` – `readline/promises` lõpetab pärast esimest küsimust. Interaktiivselt töötab normaalselt.

## Git

- **Enne issue loomist kontrolli, et sarnane issue juba ei eksisteeri.** Otsi `KenertL/bun-game` repost nii avatud kui suletud issue'sid (märksõnade ja olemasolevate pealkirjade järgi). Kui leiad sarnase, ära loo duplikaati: kommenteeri olemasolevat issue'd või täienda seda.
- **Enne igat muudatust tee GitHubi issue** (`KenertL/bun-game`), kirjelda selles, mida muudetakse ja miks, ning lisa **acceptance criteria** (kontrollitavad tingimused, millal issue loetakse tehtuks). Iga issue peab neid sisaldama. Alles pärast seda muuda koodi.
- **Issue pealkiri on Connextra vormingus**: „As a <roll>, I want <soov>, so that <kasu>“ (eesti keeles: „Kui <roll>, siis tahan <soov>, et <kasu>“). Erand: bugid, vt allpool.
- **Bugi raporteerimine** (issue pealkiri lühidalt, mis valesti on, nt „Edetabel ei uuene pärast mängu lõppu“, label `bug`). Issue kirjeldus peab sisaldama:
  1. **Sammud reprodutseerimiseks** – täpne järjekord, kuidas viga tekib (nt „1. käivita `bun index.ts`, 2. sisesta nimi `Mari`, 3. arva 5“).
  2. **Oodatav tulemus** – mis peaks juhtuma.
  3. **Tegelik tulemus** – mis juhtub, koos veateate või väljundi tekstiga (kopeeritult).
  4. **Keskkond** – Bun/Node versioon, operatsioonisüsteem, terminal (nt `bun --version`).
  5. **Acceptance criteria** – kontrollitav tingimus, et viga on parandatud (nt „Pärast mängu lõppu näitab edetabel uut tulemust“).
- **Tööharud:** iga muudatus tehakse eraldi tööharus, mitte otse `main`-is. Harul on nimi `issue-<number>-lühike-kirjeldus` (nt `issue-4-edetabeli-uuendus`). Muudatused tehakse ainult selles harus.

### Töövoog (iga muudatus)

1. Kontrolli duplikaate (vt ülal).
2. Tee GitHubi issue Connextra pealkirjaga ja acceptance criteria'ga (vt ülal).
3. Loo tööharu `main`-ist ja tee muudatus selles harus. Testi käsitsi (vt „Testimine“) ja kontrolli acceptance criteria'd.
4. **Küsi kasutajalt kinnitus.** Ilma kinnituseta ära ühenda, ära push'i ega sulge issue'd.
5. Pärast kinnitust ühenda tööharu `main`-iga **ühe commit'ina** (squash). Commit'i sõnumis viidatakse issue'le.
6. Push `origin main`.
7. Sulge issue (commit'i sõnumis `Closes #<number>` või käsitsi).
8. Kustuta tööharu nii lokaalselt kui `origin`-ist.

- Remote: `https://github.com/KenertL/bun-game` (haru `main`).
- Windowsis ei pruugi `git` ja `bun` olla agendi shelli PATH-is: kasuta vajadusel `C:\Program Files\Git\cmd\git.exe` ja `%USERPROFILE%\.bun\bin\bun.exe`.
