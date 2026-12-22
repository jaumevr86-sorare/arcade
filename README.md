# Arcade alineacions

App per triar les alineacions de Sorare Arcade: https://jaumevr86-sorare.github.io/arcade/

GitHub la manté al dia tot sol. No cal tenir cap ordinador encès.

## Què fa sola

- **Cada 15 minuts, de les 10 a les 22 h** (hora d'hivern) mira si han sortit onzes oficials. Si n'hi ha de nous, torna a calcular i publica la pàgina.
- **Cada matinada** torna a baixar tota la col·lecció de cartes. Les cartes noves també es detecten a cada actualització.
- Prepara els dos pròxims dies amb partits, agrupats en franges: partits que comencen amb menys de 45 minuts de diferència.

A l'app pots triar una franja, tot el dia o, amb el botó **Combina**, les franges que vulguis, del mateix dia o de dies diferents.

Els horaris de GitHub no són exactes: una actualització pot arribar uns minuts tard.

## Actualitzar-la a mà

1. A dalt, obre [Actions → Actualitza](../../actions/workflows/update.yml).
2. Prem **Run workflow** i, al requadre que s'obre, el botó verd **Run workflow**.
3. En uns 4 minuts la pàgina tindrà les dades noves. Per repassar també tota la col·lecció, marca abans la casella: són 4 minuts més.

## Si alguna cosa falla

| Què veus | Què vol dir |
| --- | --- |
| «Encara no hi ha dades» | El primer càlcul no ha acabat. Mira [Actions](../../actions). |
| «Són antigues» al peu de l'app | Fa més de 13 hores que no s'actualitza. Fes-ho a mà. |
| No s'actualitza sola | GitHub atura els horaris si el repositori passa 60 dies sense canvis. Obre [Actions → Actualitza](../../actions/workflows/update.yml) i prem **Enable workflow**. |

## Fitxers

| Fitxer | Què hi ha |
| --- | --- |
| `docs/` | La pàgina: `index.html`, el motor `engine.js`, les imatges i les icones |
| `arcade.py` | Baixa de Sorare els partits, els onzes, les mitjanes i les cartes |
| `lineups.js` | Tria les alineacions de cada franja i nivell |
| `calibration.json` | Pesos i dispersió del model, calculats amb partits reals |
| `collection.csv`, `usuari.txt` | Les cartes i l'usuari públic de Sorare |
| `eines/` | Programes per tornar a calibrar i per comprovar el model amb jornades passades |
| `.github/workflows/update.yml` | L'horari i els passos de l'actualització |

## Com tria

1. Punts esperats de cada jugador: mitjana dels últims 40 partits i dels últims 5, minuts que sol jugar, i rival segons les quotes del partit.
2. Probabilitat de jugar: la que dona Sorare, lesions i sancions. Quan surt l'onze oficial, només queden els titulars.
3. Simula 6.000 vegades cada partit. Amb la meitat tria les alineacions que passen més sovint i amb l'altra meitat, que no ha vist, calcula les probabilitats.
4. Fins a quatre alineacions alhora. Dins d'una mateixa alineació no repeteix mai cap jugador; en alineacions diferents, tantes vegades com unitats tinguis.

Les fotos són les oficials de Sorare i es carreguen dels seus servidors. Aquest projecte no té cap relació amb Sorare.
