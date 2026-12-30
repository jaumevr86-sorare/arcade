# Big Chance

![Big Chance](docs/compartir.jpg)

App per triar les alineacions de Sorare Arcade: https://jaumevr86-sorare.github.io/arcade/

Cadascú hi posa el seu usuari de Sorare i veu les quatre millors alineacions amb les seves cartes. GitHub la manté al dia tot sol: no cal tenir cap ordinador encès.

## Què fa sola

- **Cada 15 minuts, de les 10 a la 1 h** (hora d'hivern) mira si han sortit onzes oficials o si s'ha acabat algun partit de qualsevol dels clubs, també de copa. Si hi ha res de nou, torna a baixar les dades i publica la pàgina: la forma, les notes i qui sol sortir de titular ja compten per als partits que venen.
- **Cada nit aprèn.** Baixa els partits del dia, i les notes corregides dels últims quatre, i refà els pesos del model. Només els canvia si encerten més que els d'ara en partits que cap dels dos havia vist, i per comparar-los en calen 30 de nous: moltes nits no canvia res. Què ha decidit cada nit és a [Actions → Aprèn](../../actions/workflows/apren.yml).
- **L'hora abans de cada partit**, l'app oberta demana els onzes al servidor cada mig minut.
- **Les alineacions enviades** es llegeixen soles del perfil públic de Sorare (`api/nivell`), també el nivell, les vides i si han passat. **Durant els partits**, cada minut en llegeix els punts. Si Sorare no respon, l'app ho calcula sola: 5 minuts després de l'últim xiulet puja el nivell o treu la vida.
- **Les cartes** es llegeixen de Sorare el primer cop que algú hi entra, i després cada sis hores.
- Hi ha els partits dels pròxims set dies, agrupats en franges: partits que comencen amb menys de 45 minuts de diferència.

Els horaris de GitHub no són exactes: una actualització pot arribar uns minuts tard.

## Com es fa servir

- **La pantalla principal** té l'alineació 1 en gran. Si baixes, hi ha la 2, la 3 i la 4 en petit, una sota l'altra: les cares, la probabilitat de passar, les notes dels últims cinc partits, els punts esperats i quan es tanca. **Toca'n una** per obrir-la sencera. «‹ Totes», a dalt a l'esquerra, et torna on eres, i el botó d'anar enrere del mòbil o del navegador fa el mateix.
- **El selector de dalt** obre directament qualsevol de les quatre. Al mòbil són quatre pestanyes sota la capçalera, que es queden a dalt quan baixes; al PC, una llista amb la probabilitat de passar de cadascuna. ✓ vol dir que ja l'has enviada, i !, que hi ha un canvi. També pots lliscar amb el dit sobre la foto.
- **Les fitxes de sota la foto** es passen amb el dit, i la càmera va al jugador de cadascuna. La primera és la de tot l'equip: els punts esperats, el nivell i què has de fer ara. Al PC la càmera va al jugador que assenyales amb el ratolí.
- **El selector d'hores** diu fins quan es miren partits: 24 h, 48 h… fins a una setmana. Una mateixa alineació pot barrejar jugadors de tots els partits que hi entren. Toca la línia de sota per treure o afegir partits un a un.
- **Els últims deu partits de cada jugador** porten el rival, la nota de Sorare, amb els mateixos set colors que hi fa servir, i un dibuix per cada gol, assistència, jugada decisiva en defensa, porteria a zero, targeta vermella o errada. Una barra buida vol dir que va sortir de suplent, i un guió, que no va jugar. Al mòbil són a la fitxa del jugador, un per línia: **toca'n un** i en surt el resultat i els minuts. Al PC surten quan assenyales el jugador, i si cliques un partit s'obre la fitxa sencera. Què vol dir cada dibuix és a l'ajuda de l'app.
- **Per canviar un jugador**, prem «Canvia'l» a la seva fitxa o torna a tocar-lo a la foto. Surten els que poden ocupar el seu lloc, de més a menys punts esperats, i ell passa a primer pla sense moure's de lloc. **Mantén-lo premut** per obrir-ne la fitxa completa.
- **«Enllaça un altre dispositiu»**, al menú: amb un codi, la web, l'app instal·lada i l'ordinador comparteixen alineacions, nivell, vides, hores i historial. Es desa una còpia a la base de dades de Vercel (Upstash Redis), i cada dispositiu la mira en obrir-se i cada mig minut.
- **Per franges**: sota les hores, separa els partits del dia en tandes prou espaiades per saber si has passat abans d'enviar la següent al nivell de dalt.
- **Idioma**: català, castellà, anglès o francès. Surt el del dispositiu (anglès si no hi és) i es tria al menú o a la benvinguda. Els textos s'escriuen en català a `docs/app.js`, amb `tr` davant, i es tradueixen a [`docs/text.js`](docs/text.js); els dels avisos, a [`api/_idioma.mjs`](api/_idioma.mjs). `node eines/textos.js` diu si falta cap traducció.
- **«Avisos»**, al menú: quan surten els onzes, avisa al mòbil si un jugador d'una alineació enviada no és titular (les llegeix de Sorare, encara que no s'hagi tornat a obrir l'app); i un cop al dia, si queden vides, quan surten els primers. A l'iPhone cal l'app instal·lada. El workflow «Avisa» crida [`api/avisa`](api/avisa.mjs) cada minut l'hora abans dels partits.
- **Actualitzar a mà**: a l'app instal·lada, estirant la pantalla cap avall des de dalt de tot; a tot arreu, amb «Actualitza» al menú. No toca els canvis fets.
- **«Reinicia»**, al costat de les hores, treu els canvis fets a mà i torna a calcular les quatre alineacions amb les dades més noves. Durant deu segons, el mateix botó ho desfà. Les enviades, el nivell, les vides i les hores no es toquen.
- **Toca el nivell** per canviar-lo i dir quantes vides et queden.
- **El logo** torna a l'inici. **El menú** de dalt a la dreta porta al nivell i les vides, a l'historial, al compte i a l'ajuda.
- **Envia les alineacions a Sorare** i torna a l'app: les reconeix soles. Si algú no surt a l'onze, l'app avisa i proposa el canvi. L'app no pot escriure a Sorare.
- **La frase de baix** diu quantes n'has d'enviar avui i per a quins dies es guarden les altres vides. A partir de 400 sovint surt més a compte guardar-ne per als dies amb molts partits. A sota, el botó **«Combina»** porta a la millor manera de barrejar els dies de la setmana amb totes les vides que et queden, si dona més opcions.

## Actualitzar-la a mà

1. A dalt, obre [Actions → Actualitza](../../actions/workflows/update.yml).
2. Prem **Run workflow** i, al requadre que s'obre, el botó verd **Run workflow**.
3. En uns 2 minuts la pàgina tindrà les dades noves.

## Si alguna cosa falla

| Què veus | Què vol dir |
| --- | --- |
| «Ara no hi ha dades» | La pàgina no s'ha publicat bé. Mira [Actions](../../actions). |
| «Ara no es poden llegir les cartes» | El servidor o Sorare no responen. Obre [l'estat del servidor](https://arcade-alpha-eight.vercel.app/api/estat): hi ha de dir `"clau":true`. |
| No s'actualitza sola | GitHub atura els horaris si el repositori passa 60 dies sense canvis. Obre [Actions → Actualitza](../../actions/workflows/update.yml) i prem **Enable workflow**. |

## Fitxers

| Fitxer | Què hi ha |
| --- | --- |
| `docs/` | La pàgina: `index.html`, `app.css`, `app.js`, el motor `engine.js`, el seu fil de càlcul `worker.js`, el logo (`logo.svg` i `pilota.svg`), lletra, fum i icones |
| `api/` | El servidor, a Vercel: cartes de cada usuari, onzes i punts al moment i fitxes dels jugadors; `sync.mjs` guarda el que comparteixen els dispositius enllaçats; `resultats.mjs` desa les alineacions acabades de tothom, sense noms, i `resum.mjs` diu quantes n'han passat i quantes n'esperava l'app |
| `arcade.py` | Baixa de Sorare els partits, els onzes i les mitjanes dels jugadors |
| `comprova.js` | Prova les alineacions amb les dades noves abans de publicar-les |
| `calibration.json` | Pesos i dispersió del model, apresos dels partits reals. `fins` diu fins quin partit ha après cada part |
| `collection.csv`, `usuari.txt` | Les cartes i l'usuari públic de Sorare |
| `eines/` | Programes per tornar a calibrar: `partits.py` baixa els partits, `calibra.py` mesura qui surt de titular i quants punts fa, i `parelles.py` com van juntes les notes d'un partit. `prova.py` i `prova.js` comproven el model amb jornades passades, i `vides.py` en treu quant s'ha de corregir el percentatge de cada nivell i què se'n sol passar segons els partits que hi ha. `apren.py` ho fa tot sol cada nit i decideix si els pesos nous són millors |
| `.github/workflows/` | L'horari i els passos de l'actualització (`update.yml`) i de l'aprenentatge de cada nit (`apren.yml`) |

## Com tria

1. Punts esperats de cada jugador si és titular: mitjana dels últims 40 partits, forma dels últims 5 i rival segons les quotes del partit.
2. Probabilitat de ser titular: què ha fet als últims vuit partits del seu club, minuts, dies de descans, competicions europees, lesions i sancions. Quan surt l'onze oficial, només queden els titulars.
3. El capità és el jugador de més punts esperats sense boost, comptant també l'opció que no jugui. El +50% s'hi aplica sobre aquests punts i el boost de la carta s'hi suma a part. Si en tries un altre a mà, es respecta.
4. Simula 12.000 vegades cada partit. Amb la meitat tria les alineacions que passen més sovint i amb l'altra meitat, que no ha vist, calcula les probabilitats. Perquè l'atzar no hi compti, les notes de cada jugador es reparteixen per igual entre totes les simulacions i els partits, que són independents, es combinen tots contra tots: l'error que hi posa la simulació és d'una dècima de punt de mitjana (abans, prop d'un punt al nivell 300).
5. Una alineació es tanca amb el primer partit, i llavors només se saben els onzes d'aquella hora. Els jugadors de partits posteriors hi entren amb el risc de no ser titulars.
6. L'hora es tria comptant que, amb els onzes a la mà, canviaries els que no hi surtin. Els cinc que es proposen i el percentatge que es veu són de l'alineació tal com està.
7. Quantes enviar-ne: una que falla costa una vida, i sense vides es torna al primer nivell. Es compara el que donarien avui amb el que donarien les mateixes vides els dies que queden de temporada, calculats amb les teves cartes o, si encara no se'n saben els partits, amb el que se'n sol passar.
8. Fins a quatre alineacions alhora. Dins d'una mateixa alineació no repeteix mai cap jugador; en alineacions diferents, tantes vegades com unitats tinguis.

Les fotos són les oficials de Sorare i es carreguen dels seus servidors. Aquest projecte no té cap relació amb Sorare.

## La clau de Sorare

La clau de l'API no és a cap fitxer. Es desa a Vercel (Settings, Environment Variables) i a GitHub (Settings, Secrets and variables, Actions), sempre amb el nom `SORARE_KEY`. Si se n'ha de fer una de nova, s'ha de canviar als dos llocs.

La base de dades és Upstash Redis, connectada des de Vercel (Storage): Vercel hi posa sol `KV_REST_API_URL` i `KV_REST_API_TOKEN`, i cal tornar a desplegar perquè les agafi. [L'estat del servidor](https://arcade-alpha-eight.vercel.app/api/estat) ha de dir `"dades":true`.

© 2026 Jaumevr86, creador i desenvolupador de l'app.
