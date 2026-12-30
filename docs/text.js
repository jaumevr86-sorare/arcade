// Les traduccions de l'app. Cada línia: català | castellà | anglès | francès. El català ha de ser igual que a app.js o index.html ({0}, {1}… és el que hi va a dins; ~ és un espai que no es parteix).
// Per afegir un idioma: una columna més aquí, i el seu nom a TONGUES i LOC (app.js) i a api/_idioma.mjs. eines/textos.js diu si en falta cap.
window.ARCADE_TEXT = (t => { const o = { es: {}, en: {}, fr: {} }; for (const l of t.trim().split("\n")) { const [ca, es, en, fr] = l.replace(/~/g, "\u00a0").split(" | "); o.es[ca] = es; o.en[ca] = en; o.fr[ca] = fr; } return o; })(`
Porter | Portero | Keeper | Gardien
Defensa | Defensa | Defender | Défenseur
Mig | Medio | Midfielder | Milieu
Davanter | Delantero | Forward | Attaquant
5è home | Extra | Extra | Extra
Porters | Porteros | Keepers | Gardiens
Defenses | Defensas | Defenders | Défenseurs
Migs | Medios | Midfielders | Milieux
Davanters | Delanteros | Forwards | Attaquants
Idioma | Idioma | Language | Langue
avui | hoy | today | aujourd'hui
demà | mañana | tomorrow | demain
a la {0} | a la {0} | at {0} | à {0}
a les {0} | a las {0} | at {0} | à {0}
de la {0} | de la {0} | from {0} | de {0}
de les {0} | de las {0} | from {0} | de {0}
d'ahir, {0} | de ayer, {0} | from yesterday, {0} | d'hier, {0}
del {0}, {1} | del {0}, {1} | from {0}, {1} | du {0}, {1}
Creador i desenvolupador de l'app | Creador y desarrollador de la app | App creator and developer | Créateur et développeur de l'app
Creador i desenvolupador de l'app. | Creador y desarrollador de la app. | App creator and developer. | Créateur et développeur de l'app.
Sense relació amb Sorare | Sin relación con Sorare | Not affiliated with Sorare | Sans lien avec Sorare
Dades {0} | Datos {0} | Data {0} | Données {0}
Sobre l'app | Sobre la app | About the app | À propos
anul·lat | anulado | cancelled | annulé
ajornat | aplazado | postponed | reporté
suspès | suspendido | suspended | suspendu
acabat | terminado | finished | terminé
min {0} | min {0} | min {0} | min {0}
en joc | en juego | live | en jeu
{0} d {1} h | {0} d {1} h | {0} d {1} h | {0} j {1} h
{0} h {1} min | {0} h {1} min | {0} h {1} min | {0} h {1} min
{0} min | {0} min | {0} min | {0} min
per tancar | para el cierre | to lock | avant clôture
per als onzes | para los onces | to starting XIs | avant les onze
fi dels partits | fin de los partidos | games end | fin des matchs
falten els punts | faltan los puntos | points pending | points à venir
Acabats | Terminados | Finished | Terminés
{0}{1} {2}{3}. Toca per veure els partits | {0}{1} {2}{3}. Toca para ver los partidos | {0}{1} {2}{3}. Tap to see the games | {0}{1} {2}{3}. Touche pour voir les matchs
Falten | Faltan | Time left: | Il reste
{0} {1}. Toca per canviar-les | {0} {1}. Toca para cambiarlas | {0} {1}. Tap to change | {0} {1}. Touche pour les changer
vides | vidas | lives | vies
vida | vida | life | vie
Ara no hi ha cap temporada d'Arcade en marxa | Ahora no hay ninguna temporada de Arcade en marcha | There is no Arcade season running right now | Aucune saison Arcade n'est en cours
Quan Sorare n'obri una de nova, aquí sortiran els partits. | Cuando Sorare abra una nueva, aquí saldrán los partidos. | When Sorare opens a new one, the games will show up here. | Quand Sorare en ouvrira une nouvelle, les matchs apparaîtront ici.
No queden partits | No quedan partidos | No games left | Plus aucun match
La temporada {0} ja no té més partits. | La temporada {0} ya no tiene más partidos. | The {0} season has no more games. | La saison {0} n'a plus de matchs.
Els dels pròxims dies arribaran sols. | Los de los próximos días llegarán solos. | The next ones will appear on their own. | Ceux des prochains jours arriveront tout seuls.
partits | partidos | games | matchs
partit | partido | game | match
Titular | Titular | Starting | Titulaire
Dubte | Duda | Doubtful | Incertain
Titular {0} | Titular {0} | Starter {0} | Titulaire {0}
titular | titular | starter | titulaire
dubte | duda | doubtful | incertain
titular {0} | titular {0} | starter {0} | titulaire {0}
boost~+{0}% | boost~+{0}% | boost~+{0}% | boost~+{0}%
sense~boost | sin~boost | no~boost | sans~boost
sense boost | sin boost | no boost | sans boost
capità~+50% | capitán~+50% | captain~+50% | capitaine~+50%
, ja~sumat | , ya~sumado | , included | , inclus
{0} i {1}, ja~sumats | {0} y {1}, ya~sumados | {0} and {1}, included | {0} et {1}, inclus
n'esperava~{0} | se esperaban~{0} | expected~{0} | attendus~:~{0}
n'esperava {0} | se esperaban {0} | expected {0} | attendus~: {0}
gol | gol | goal | but
gols | goles | goals | buts
no va jugar | no jugó | did not play | n'a pas joué
contra {0} | contra {0} | against {0} | contre {0}
, últimes notes: {0} | , últimas notas: {0} | , last scores: {0} | , dernières notes~: {0}
Últims {0} partits | Últimos {0} partidos | Last {0} games | {0} derniers matchs
mitjana | media | average | moyenne
no n'ha jugat cap | no ha jugado ninguno | has not played any | n'en a joué aucun
Anglaterra | Inglaterra | England | Angleterre
Escòcia | Escocia | Scotland | Écosse
Gal·les | Gales | Wales | Pays de Galles
Irlanda del Nord | Irlanda del Norte | Northern Ireland | Irlande du Nord
a la banqueta | en el banquillo | on the bench | sur le banc
no convocat | no convocado | not in the squad | non convoqué
suplent | suplente | substitute | remplaçant
banqueta | banquillo | bench | banc
, {0} min | , {0} min | , {0} min | , {0} min
Capità | Capitán | Captain | Capitaine
Nivell | Nivel | Level | Niveau
nivell | nivel | level | niveau
Nivell {0}. Toca per canviar el nivell o les vides | Nivel {0}. Toca para cambiar el nivel o las vidas | Level {0}. Tap to change the level or lives | Niveau {0}. Touche pour changer le niveau ou les vies
{0}{1}: {2}, {3} contra {4}, {5}{6} punts esperats{7}{8} | {0}{1}: {2}, {3} contra {4}, {5}{6} puntos esperados{7}{8} | {0}{1}: {2}, {3} against {4}, {5}{6} expected points{7}{8} | {0}{1}~: {2}, {3} contre {4}, {5}{6} points attendus{7}{8}
Capità, | Capitán, | Captain, | Capitaine,
{0} punts, | {0} puntos, | {0} points, | {0} points,
vs {0} | vs {0} | vs {0} | vs {0}
de {0} punts | de {0} puntos | of {0} points | sur {0} points
En joc | En juego | Live | En jeu
fins {0} | hasta {0} | until {0} | jusqu'à {0}
de passar | de pasar | to pass | de passer
Canvia'l | Cámbialo | Swap | Changer
Fitxa | Ficha | Profile | Fiche
gastada | gastada | used | utilisée
buida | vacía | empty | vide
: no hi ha prou cartes | : no hay cartas suficientes | : not enough cards | ~: pas assez de cartes
: vida gastada | : vida gastada | : life used | ~: vie utilisée
, capità {0}{1} | , capitán {0}{1} | , captain {0}{1} | , capitaine {0}{1}
, en joc{0} | , en juego{0} | , live{0} | , en jeu{0}
, {0} punts de {1} | , {0} puntos de {1} | , {0} points of {1} | , {0} points sur {1}
, {0} de passar{1} | , {0} de pasar{1} | , {0} to pass{1} | , {0} de passer{1}
, enviada | , enviada | , submitted | , envoyée
, amb un canvi | , con un cambio | , with a change | , avec un changement
Alineació {0}{1} | Alineación {0}{1} | Lineup {0}{1} | Compo {0}{1}
Alineació&nbsp; | Alineación&nbsp; | Lineup&nbsp; | Compo&nbsp;
Punts fins ara | Puntos hasta ahora | Points so far | Points pour l'instant
de {0} esperats | de {0} esperados | of {0} expected | sur {0} attendus
Punts esperats | Puntos esperados | Expected points | Points attendus
boost i capità ja sumats | boost y capitán ya sumados | boost and captain included | boost et capitaine inclus
✓ Enviada | ✓ Enviada | ✓ Submitted | ✓ Envoyée
Ja l'he enviat | Ya la he enviado | I've submitted it | Je l'ai envoyée
Alineació {0}: {1}. | Alineación {0}: {1}. | Lineup {0}: {1}. | Compo {0}~: {1}.
Canvia-ho a Sorare: posa-hi | Cámbialo en Sorare: pon a | Change it on Sorare: put in | Change-la sur Sorare~: mets
Hi ha entrat | Ha entrado | Now in: | Entrée dans la compo~:
, amb {0} de capità | , con {0} de capitán | , with {0} as captain | , avec {0} capitaine
, i torna-la a marcar | , y vuelve a marcarla | , and mark it again | , puis marque-la à nouveau
{0} correcció de punts encara la pot salvar, fins {1}. | {0} corrección de puntos aún la puede salvar, hasta {1}. | {0} points correction could still save it, until {1}. | {0} correction de points peut encore la sauver, jusqu'à {1}.
Si a Sorare no tornes a començar, una | Si en Sorare no vuelves a empezar, una | If you don't start again on Sorare, a | Si tu ne recommences pas sur Sorare, une
Una | Una | A | Une
Nivell {0} passat{1}! | ¡Nivel {0} superado{1}! | Level {0} passed{1}! | Niveau {0} réussi{1}~!
amb {0} punts | con {0} puntos | with {0} points | avec {0} points
{0} alineacions no hi han arribat | {0} alineaciones no han llegado | {0} lineups fell short | {0} compos n'y sont pas arrivées
No hi ha arribat | No ha llegado | It fell short | Elle n'y est pas arrivée
: {0} de {1} | : {0} de {1} | : {0} of {1} | ~: {0} sur {1}
És l'últim. | Es el último. | That's the last one. | C'est le dernier.
{0}Ara vas pel {1}, amb {2} vides. | {0}Ahora vas a por el {1}, con {2} vidas. | {0}Next up is {1}, with {2} lives. | {0}Place au {1}, avec {2} vies.
Sorare n'ha corregit els punts. | Sorare ha corregido los puntos. | Sorare corrected the points. | Sorare a corrigé les points.
Era l'última vida: tornes al {0}, amb {1}. | Era la última vida: vuelves al {0}, con {1}. | That was your last life: back to {0}, with {1}. | C'était ta dernière vie~: retour au {0}, avec {1}.
Et {0}. | Te {0}. | You have {0}. | Il te {0}.
queden {0} vides | quedan {0} vidas | {0} lives left | reste {0} vies
queda 1 vida | queda 1 vida | 1 life left | reste 1 vie
Historial | Historial | History | Historique
D'acord | De acuerdo | OK | D'accord
Ha passat l'alineació de {0}{1}? | ¿Ha pasado la alineación de {0}{1}? | Did the lineup captained by {0} pass{1}? | La compo de {0} est-elle passée{1}~?
, amb {0} punts | , con {0} puntos | , with {0} points | , avec {0} points
Sí, ha passat | Sí, ha pasado | Yes, it passed | Oui, elle est passée
No, ha fallat | No, ha fallado | No, it failed | Non, elle a échoué
{0} per acabar. | {0} por terminar. | {0} still to finish. | {0} à terminer.
Queden {0} jugadors | Quedan {0} jugadores | {0} players | Il reste {0} joueurs
Queda 1 jugador | Queda 1 jugador | 1 player | Il reste 1 joueur
Sorare ho valida 5 minuts després de l'últim xiulet. | Sorare lo valida 5 minutos después del pitido final. | Sorare confirms it 5 minutes after the final whistle. | Sorare la valide 5 minutes après le coup de sifflet final.
En joc. | En juego. | Live. | En jeu.
Aquí sortiran els punts de cadascú. | Aquí saldrán los puntos de cada uno. | Each player's points will show up here. | Les points de chacun apparaîtront ici.
Ja hi arriba: {0} de {1}. | Ya llega: {0} de {1}. | It's there: {0} of {1}. | C'est bon~: {0} sur {1}.
Falten {0} punts. | Faltan {0} puntos. | {0} points to go. | Il manque {0} points.
Es queda en {0} de {1}. | Se queda en {0} de {1}. | It ends on {0} of {1}. | Elle s'arrête à {0} sur {1}.
Falten jugadors{0}. | Faltan jugadores{0}. | Players missing{0}. | Il manque des joueurs{0}.
Totes les vides són en joc. | Todas las vidas están en juego. | All your lives are in play. | Toutes tes vies sont en jeu.
Quan acabin els partits podràs tornar a enviar. | Cuando acaben los partidos podrás volver a enviar. | You can submit again once the games finish. | Quand les matchs seront finis, tu pourras renvoyer des compos.
{0} de passar | {0} de pasar | {0} to pass | {0} de passer
Mirant els dies que venen | Mirando los próximos días | Checking the coming days | On regarde les prochains jours
Així sabràs quantes n'has d'enviar. | Así sabrás cuántas tienes que enviar. | So you know how many to submit. | Pour savoir combien en envoyer.
Combina {0} | Combina {0} | Combine {0} | Combine {0}
Mira {0} | Mira {0} | See {0} | Voir {0}
{0} amb {1} | {0} con {1} | {0} with {1} | {0} avec {1}
Avui, cap. | Hoy, ninguna. | None today. | Aucune aujourd'hui.
Amb aquests partits, cap. | Con estos partidos, ninguna. | None with these games. | Aucune avec ces matchs.
Guarda les {0} vides per a {1}. | Guarda las {0} vidas para {1}. | Save your {0} lives for {1}. | Garde tes {0} vies pour {1}.
Guarda la vida per a {0}. | Guarda la vida para {0}. | Save your life for {0}. | Garde ta vie pour {0}.
Guarda les vides. | Guarda las vidas. | Save your lives. | Garde tes vies.
{0}, {1} de passar; {2}, {3}. | {0}, {1} de pasar; {2}, {3}. | {0}, {1} to pass; {2}, {3}. | {0}, {1} de passer~; {2}, {3}.
Si n'envies {0} | Si envías {0} | If you submit {0} | Si tu en envoies {0}
Si l'envies | Si la envías | If you submit it | Si tu l'envoies
Guarda les altres {0} vides per a {1}. | Guarda las otras {0} vidas para {1}. | Save your other {0} lives for {1}. | Garde tes {0} autres vies pour {1}.
Guarda l'altra vida per a {0}. | Guarda la otra vida para {0}. | Save your other life for {0}. | Garde ton autre vie pour {0}.
Les {0} enviades | Las {0} enviadas | All {0} submitted | Les {0} envoyées
Enviada | Enviada | Submitted | Envoyée
Envia'n {0} més: {1} | Envía {0} más: {1} | Submit {0} more: {1} | Envoies-en {0} de plus~: {1}
Envia només les {0} primeres: {1} | Envía solo las {0} primeras: {1} | Submit only the first {0}: {1} | Envoie seulement les {0} premières~: {1}
Envia només la primera: {0} | Envía solo la primera: {0} | Submit only the first: {0} | Envoie seulement la première~: {0}
Envia les {0}: {1} | Envía las {0}: {1} | Submit all {0}: {1} | Envoie les {0}~: {1}
Envia-la: {0} | Envíala: {0} | Submit it: {0} | Envoie-la~: {0}
L'has canviada tu. | La has cambiado tú. | You changed this one. | Tu l'as modifiée.
Torna a la proposta | Vuelve a la propuesta | Back to the suggestion | Revenir à la proposition
Onzes confirmats. Tanca {0}. | Onces confirmados. Cierra {0}. | Starting XIs confirmed. Locks {0}. | Onze confirmés. Clôture {0}.
Es tanca {0}, amb el primer partit. | Se cierra {0}, con el primer partido. | Locks {0}, with the first game. | Clôture {0}, avec le premier match.
Onzes {0}{1}. Tanca {2}. | Onces {0}{1}. Cierra {2}. | Starting XIs {0}{1}. Locks {2}. | Onze {0}{1}. Clôture {2}.
Guarda les altres vides. | Guarda las otras vidas. | Save your other lives. | Garde les autres vies.
Nivell passat | Nivel superado | Level passed | Niveau réussi
{0} punts esperats | {0} puntos esperados | {0} expected points | {0} points attendus
Cal un canvi | Hace falta un cambio | Needs a change | À modifier
Millor guardar la vida | Mejor guardar la vida | Better save the life | Mieux vaut garder la vie
Es tanca {0}{1} | Se cierra {0}{1} | Locks {0}{1} | Clôture {0}{1}
Alineació {0}, {1}: {2}. Toca per obrir-la | Alineación {0}, {1}: {2}. Toca para abrirla | Lineup {0}, {1}: {2}. Tap to open it | Compo {0}, {1}~: {2}. Touche pour l'ouvrir
{0} de {1} punts | {0} de {1} puntos | {0} of {1} points | {0} sur {1} points
, capità | , capitán | , captain | , capitaine
Fet | Hecho | Done | OK
Busca un jugador teu | Busca un jugador tuyo | Search your players | Cherche un de tes joueurs
Tots | Todos | All | Tous
punts | puntos | points | points
passar | pasar | pass | passer
{0}: ara, {1} | {0}: ahora, {1} | {0}: now, {1} | {0} (actuel~: {1})
Aquesta alineació està marcada com a enviada. Desmarca-la per canviar-la. | Esta alineación está marcada como enviada. Desmárcala para cambiarla. | This lineup is marked as submitted. Unmark it to change it. | Cette compo est marquée comme envoyée. Démarque-la pour la modifier.
Fes-lo capità | Hazlo capitán | Make captain | Nommer capitaine
És el capità | Es el capitán | Is captain | Est capitaine
Sense {0} | Sin {0} | No {0} | Sans {0}
Equip tret. Toca per tornar-lo | Equipo quitado. Toca para recuperarlo | Team excluded. Tap to bring back | Équipe exclue. Touche pour la remettre
Torna a posar {0} | Vuelve a poner {0} | Bring back {0} | Remettre {0}
No el vull | No lo quiero | Exclude | Exclure
Refés-la | Rehazla | Redo | Refaire
Boost sumat, sense el +50% de capità | Boost sumado, sin el +50% de capitán | Boost included, without the +50% for captain | Boost inclus, sans le +50% de capitaine
Boost ja sumat als punts | Boost ya sumado a los puntos | Boost included in points | Boost inclus dans les points
Tret. Toca per tornar-lo | Quitado. Toca para recuperarlo | Excluded. Tap to bring back | Exclu. Touche pour le remettre
Ja el tens enviat | Ya lo tienes enviado | Already submitted | Déjà envoyé
És a la {0} | Está en la {0} | In lineup {0} | Dans la compo {0}
{0}, {1} contra {2}, {3} punts esperats, {4}{5} | {0}, {1} contra {2}, {3} puntos esperados, {4}{5} | {0}, {1} against {2}, {3} expected points, {4}{5} | {0}, {1} contre {2}, {3} points attendus, {4}{5}
{0} vs {1} | {0} vs {1} | {0} vs {1} | {0} vs {1}
No tens cap jugador així en aquests partits. | No tienes ningún jugador así en estos partidos. | You have no such player in these games. | Tu n'as aucun joueur comme ça dans ces matchs.
Mostra'ls tots | Muéstralos todos | Show all | Tout afficher
assistència | asistencia | assist | passe décisive
assistències | asistencias | assists | passes décisives
penal provocat | penalti provocado | penalty won | penalty provoqué
penals provocats | penaltis provocados | penalties won | penaltys provoqués
gol evitat sota pals | gol evitado bajo palos | clearance off the line | sauvetage sur la ligne
gols evitats sota pals | goles evitados bajo palos | clearances off the line | sauvetages sur la ligne
entrada salvadora | entrada salvadora | last-man tackle | tacle de dernier défenseur
entrades salvadores | entradas salvadoras | last-man tackles | tacles de dernier défenseur
penal aturat | penalti parado | penalty save | penalty arrêté
penals aturats | penaltis parados | penalty saves | penaltys arrêtés
porteria a zero | portería a cero | clean sheet | clean sheet
porteries a zero | porterías a cero | clean sheets | clean sheets
vermella | roja | red card | carton rouge
vermelles | rojas | red cards | cartons rouges
gol en pròpia | gol en propia | own goal | but contre son camp
gols en pròpia | goles en propia | own goals | buts contre son camp
penal comès | penalti cometido | penalty conceded | penalty concédé
penals comesos | penaltis cometidos | penalties conceded | penaltys concédés
error que acaba en gol | error que acaba en gol | error leading to goal | erreur menant à un but
errors que acaben en gol | errores que acaban en gol | errors leading to goal | erreurs menant à un but
Minuts jugats | Minutos jugados | Minutes played | Minutes jouées
Targetes grogues | Tarjetas amarillas | Yellow cards | Cartons jaunes
Faltes comeses | Faltas cometidas | Fouls | Fautes commises
Faltes rebudes | Faltas recibidas | Fouls won | Fautes subies
Errors que acaben en xut | Errores que acaban en tiro | Errors leading to shot | Erreurs menant à un tir
Doble doble | Doble doble | Double double | Double double
Triple doble | Triple doble | Triple double | Triple double
Triple triple | Triple triple | Triple triple | Triple triple
Pilotes perdudes | Balones perdidos | Possession lost | Ballons perdus
Pilotes recuperades | Balones recuperados | Possession won | Ballons récupérés
Passades llargues al camp rival | Pases largos a campo rival | Long passes into opposition half | Passes longues dans le camp adverse
Duels perduts | Duelos perdidos | Duels lost | Duels perdus
Duels guanyats | Duelos ganados | Duels won | Duels gagnés
Intercepcions | Intercepciones | Interceptions | Interceptions
Grans ocasions creades | Grandes ocasiones creadas | Big chances created | Grosses occasions créées
Passades de xut | Pases clave | Key passes | Passes clés
Passades bones | Pases acertados | Accurate passes | Passes réussies
Passades a l'últim terç | Pases en el último tercio | Final third passes | Passes dans le dernier tiers
Passades llargues bones | Pases largos acertados | Accurate long balls | Passes longues réussies
Passades fallades | Pases fallados | Missed passes | Passes manquées
Xuts a porteria | Tiros a puerta | Shots on target | Tirs cadrés
Regats bons | Regates completados | Successful dribbles | Dribbles réussis
Entrades a l'àrea | Entradas en el área | Penalty area entries | Entrées dans la surface
Penals fallats | Penaltis fallados | Penalties missed | Penaltys manqués
Grans ocasions fallades | Grandes ocasiones falladas | Big chances missed | Grosses occasions manquées
Aturades | Paradas | Saves | Arrêts
Aturades de xuts dins l'àrea | Paradas de tiros dentro del área | Saves from inside the box | Arrêts sur tirs dans la surface
Pilotes altes agafades | Balones altos atrapados | High claims | Ballons aériens captés
Refusos de puny | Despejes de puños | Punches | Dégagements des poings
Estirades | Estiradas | Diving saves | Arrêts en plongeon
Pilotes blocades en estirada | Balones atrapados en estirada | Diving catches | Ballons captés en plongeon
Centres mal sortits | Centros no atrapados | Crosses not claimed | Centres non captés
Retenir massa la pilota | Retener demasiado el balón | Holding the ball too long | Ballon gardé trop longtemps
Sortides als peus | Salidas a los pies | Smothers | Sorties dans les pieds
Sortides fora de l'àrea | Salidas fuera del área | Sweeper actions | Sorties hors de la surface
Gols encaixats | Goles encajados | Goals conceded | Buts encaissés
Penals guanyats | Penaltis ganados | Penalties won | Penaltys obtenus
Xuts bloquejats | Tiros bloqueados | Shots blocked by rivals | Tirs bloqués par l'adversaire
Refusos | Despejes | Clearances | Dégagements
Xuts tapats | Tiros tapados | Shots blocked | Tirs contrés
Entrades guanyades | Entradas ganadas | Tackles won | Tacles réussis
Centres tapats | Centros tapados | Blocked crosses | Centres contrés
Tanca | Cierra | Close | Fermer
un porter | un portero | keeper | gardien
una defensa | un defensa | defender | défenseur
un mig | un medio | midfielder | milieu
un davanter | un delantero | forward | attaquant
El normal per a {0} titular | Lo normal para {0} titular | Typical starting {0} | La norme pour un {0} titulaire
El seu nivell | Su nivel | Player's level | Son niveau
Mitjana de {0} en {1} partits | Media de {0} en {1} partidos | {0} average over {1} games | Moyenne de {0} sur {1} matchs
Encara no té partits | Aún no tiene partidos | No games yet | Pas encore de matchs
Forma | Forma | Form | Forme
{0} de mitjana en {1} | {0} de media en {1} | {0} average in {1} | {0} de moyenne sur {1}
els últims {0} que ha jugat | los últimos {0} que ha jugado | the last {0} played | les {0} derniers qu'il a joués
l'últim que ha jugat | el último que ha jugado | the last one played | le dernier qu'il a joué
No ha jugat els últims partits | No ha jugado los últimos partidos | Has not played recently | N'a pas joué les derniers matchs
Rival | Rival | Opponent | Adversaire
{0} fa {1} gols esperats i {2}, {3}{4} | {0} tiene {1} goles esperados y {2}, {3}{4} | {0} have {1} expected goals and {2}, {3}{4} | Buts attendus~: {0} {1} et {2} {3}{4}
, segons les quotes | , según las cuotas | , from the odds | , selon les cotes
És titular | Es titular | Starting | Titulaire
{0}{1}. Si surt d'inici, {2} sense boost | {0}{1}. Si sale de inicio, {2} sin boost | {0}{1}. If starting, {2} without boost | {0}{1}. S'il débute, {2} sans boost
, boost +{0}% | , boost +{0}% | , boost +{0}% | , boost +{0}%
Sortirà de titular? | ¿Saldrá de titular? | Will they start? | Sera-t-il titulaire~?
{0} Als últims {1} partits del {2} ha estat titular {3}.{4} | {0} En los últimos {1} partidos del {2} ha sido titular {3}.{4} | {0} Started {3} in the last {1} {2} games.{4} | {0} Sur les {1} derniers matchs de {2}, il a été titulaire {3}.{4}
Ja és a l'onze. | Ya está en el once. | Already in the starting XI. | Il est déjà dans le onze.
No: {0}. | No: {0}. | No: {0}. | Non~: {0}.
{0} de ser-ho i {1} de jugar. | {0} de serlo y {1} de jugar. | {0} to start and {1} to play. | {0} de l'être et {1} de jouer.
1 cop | 1 vez | once | 1 fois
{0} cops | {0} veces | {0} times | {0} fois
L'equip hi arriba amb {0} {1} de descans. | El equipo llega con {0} {1} de descanso. | The team comes in on {0} {1} of rest. | L'équipe arrive avec {0} {1} de repos.
dies | días | days | jours
dia | día | day | jour
A casa contra | En casa contra | Home against | À domicile contre
Fora contra | Fuera contra | Away against | À l'extérieur contre
punts esperats{0} | puntos esperados{0} | expected points{0} | points attendus{0}
, {0} de capità | , {0} de capitán | , {0} as captain | , {0} comme capitaine
en un bon partit | en un buen partido | in a good game | dans un bon match
Sí | Sí | Yes | Oui
No | No | No | Non
surt a l'onze | sale en el once | in the starting XI | est dans le onze
de ser titular | de ser titular | to start | d'être titulaire
Posa'l a l'alineació | Ponlo en la alineación | Put in the lineup | Mettre dans la compo
Tens {0}{1}.{2} | Tienes {0}{1}.{2} | You own {0}{1}.{2} | Tu as {0}{1}.{2}
{0} unitats | {0} unidades | {0} copies | {0} exemplaires
1 unitat | 1 unidad | 1 copy | 1 exemplaire
D'on surten els punts | De dónde salen los puntos | Where the points come from | D'où viennent les points
Últims partits | Últimos partidos | Last games | Derniers matchs
Ara no es poden llegir. Mitjana: {0} en els últims {1} i {2} en els últims {3}. | Ahora no se pueden leer. Media: {0} en los últimos {1} y {2} en los últimos {3}. | Can't be read right now. Average: {0} over the last {1} and {2} over the last {3}. | Lecture impossible pour l'instant. Moyenne~: {0} sur les {1} derniers et {2} sur les {3} derniers.
, {0} anys | , {0} años | , age {0} | , {0} ans
General | General | General | Général
Defensa¦joc | Defensa | Defending | Défense
Possessió | Posesión | Possession | Possession
Passada | Pase | Passing | Passe
Atac | Ataque | Attacking | Attaque
Porteria | Portería | Goalkeeping | Gardien
mitjana últims&nbsp;5 | media últimos&nbsp;5 | average last&nbsp;5 | moyenne sur&nbsp;5
mitjana últims&nbsp;15 | media últimos&nbsp;15 | average last&nbsp;15 | moyenne sur&nbsp;15
mitjana últims&nbsp;40 | media últimos&nbsp;40 | average last&nbsp;40 | moyenne sur&nbsp;40
Titular en {0} de {1}. Toca'n un per veure'l. | Titular en {0} de {1}. Toca uno para verlo. | Started {0} of {1}. Tap one to see it. | Titulaire {0} fois sur {1}. Touches-en un pour le voir.
Jugades decisives | Jugadas decisivas | Decisive actions | Actions décisives
A favor | A favor | For | Pour
Cap en {0} partits | Ninguna en {0} partidos | None in {0} games | Aucune en {0} matchs
En contra | En contra | Against | Contre
Què li dona punts a Sorare | Qué le da puntos en Sorare | What scores points on Sorare | Ce qui lui rapporte des points sur Sorare
Punts per partit, a part de les jugades decisives. | Puntos por partido, aparte de las jugadas decisivas. | Points per game, besides decisive actions. | Points par match, hors actions décisives.
Les estadístiques que hi pesen més | Las estadísticas que más pesan | The stats that matter most | Les statistiques qui comptent le plus
{0} per partit | {0} por partido | {0} per game | {0} par match
A quin nivell ets? | ¿En qué nivel estás? | What level are you on? | À quel niveau es-tu~?
Probabilitat de passar-lo amb els partits que tens triats. | Probabilidad de pasarlo con los partidos que tienes elegidos. | Chance of passing it with the games you have picked. | Probabilité de le passer avec les matchs que tu as choisis.
Quantes vides et queden? | ¿Cuántas vidas te quedan? | How many lives do you have left? | Combien de vies te reste-t-il~?
Cada alineació que envies en gasta una si falla. Si les perds totes, tornes a {0}. | Cada alineación que envías gasta una si falla. Si las pierdes todas, vuelves a {0}. | Each lineup you submit costs one if it fails. Lose them all and you go back to {0}. | Chaque compo que tu envoies en coûte une si elle échoue. Si tu les perds toutes, tu retournes à {0}.
acabada | terminada | finished | terminée
acabades | terminadas | finished | terminées
hi han arribat | han llegado | passed | réussies
n'esperava l'app | esperaba la app | expected by the app | attendues par l'app
Amb menys de 20 alineacions, la comparació encara depèn molt de la sort. | Con menos de 20 alineaciones, la comparación aún depende mucho de la suerte. | With fewer than 20 lineups, the comparison still depends a lot on luck. | Avec moins de 20 compos, la comparaison dépend encore beaucoup de la chance.
{0}, nivell {1} | {0}, nivel {1} | {0}, level {1} | {0}, niveau {1}
L'app hi donava {0} | La app le daba {0} | The app gave it {0} | L'app lui donnait {0}
Sense probabilitat guardada | Sin probabilidad guardada | No saved chance | Aucune probabilité enregistrée
anul·lada | anulada | voided | annulée
passada | superada | passed | réussie
no hi arriba | no llega | fell short | échouée
fets | hechos | scored | faits
esperats | esperados | expected | attendus
Esborra-la de l'historial | Bórrala del historial | Delete from history | Supprimer de l'historique
Els resultats s'envien sols i sense el teu nom, per saber si els percentatges de l'app encerten. | Los resultados se envían solos y sin tu nombre, para saber si los porcentajes de la app aciertan. | Results are sent automatically and without your name, to check whether the app's percentages hold up. | Les résultats sont envoyés automatiquement et sans ton nom, pour savoir si les pourcentages de l'app sont justes.
Encara no n'hi ha cap. Les que enviïs a Sorare hi sortiran soles: durant els partits en veuràs els punts i, en acabar, quedaran aquí amb el que l'app n'esperava. | Aún no hay ninguna. Las que envíes en Sorare saldrán aquí solas: durante los partidos verás los puntos y, al acabar, se quedarán con lo que esperaba la app. | None yet. The ones you submit on Sorare will show up here by themselves: you'll see their points during the games and, once finished, they stay here next to what the app expected. | Aucune pour l'instant. Celles que tu envoies sur Sorare apparaîtront ici toutes seules~: pendant les matchs tu verras leurs points et, une fois terminées, elles resteront ici avec ce que l'app en attendait.
Inici | Inicio | Home | Accueil
Nivell i vides | Nivel y vidas | Level and lives | Niveau et vies
Compte i cartes | Cuenta y cartas | Account and cards | Compte et cartes
Avisos | Avisos | Alerts | Alertes
Enllaça un altre dispositiu | Vincula otro dispositivo | Link another device | Associer un autre appareil
Com funciona | Cómo funciona | How it works | Comment ça marche
Actualitza | Actualiza | Refresh | Actualiser
Gol; en vermell, en pròpia porta | Gol; en rojo, en propia puerta | Goal; in red, own goal | But~; en rouge, contre son camp
Assistència o penal provocat | Asistencia o penalti provocado | Assist or penalty won | Passe décisive ou penalty provoqué
Jugada decisiva en defensa: treure un gol de la línia o aturar qui anava sol | Jugada decisiva en defensa: sacar un gol de la línea o parar a quien iba solo | Decisive defending: clearing off the line or a last-man tackle | Action décisive en défense~: sauver sur la ligne ou arrêter un joueur parti seul au but
Porteria a zero | Portería a cero | Clean sheet | Clean sheet
Penal aturat | Penalti parado | Penalty save | Penalty arrêté
Targeta vermella | Tarjeta roja | Red card | Carton rouge
Penal comès o errada que acaba en gol | Penalti cometido o error que acaba en gol | Penalty conceded or error leading to a goal | Penalty concédé ou erreur menant à un but
Les quatre alineacions | Las cuatro alineaciones | The four lineups | Les quatre compos
La 1 surt en gran i, si baixes, hi ha les altres en petit. Toca'n una per obrir-la sencera, i «Totes», a dalt a l'esquerra, per tornar on eres. També les pots obrir amb el selector de dalt (al PC, a la dreta) o lliscant el dit sobre la foto. ✓ vol dir que ja l'has enviada, i ! que hi ha un canvi. | La 1 sale en grande y, si bajas, están las otras en pequeño. Toca una para abrirla entera, y «Todas», arriba a la izquierda, para volver donde estabas. También puedes abrirlas con el selector de arriba (en el PC, a la derecha) o deslizando el dedo sobre la foto. ✓ quiere decir que ya la has enviado, y ! que hay un cambio. | Lineup 1 is shown large and, if you scroll down, the others are below in small. Tap one to open it in full, and “All”, top left, to go back. You can also open them with the selector at the top (on a computer, on the right) or by swiping the photo. ✓ means you've submitted it, and ! that something has changed. | La 1 s'affiche en grand et, si tu descends, les autres sont en petit. Touches-en une pour l'ouvrir en entier, et «~Toutes~», en haut à gauche, pour revenir. Tu peux aussi les ouvrir avec le sélecteur du haut (sur ordinateur, à droite) ou en glissant le doigt sur la photo. ✓ veut dire que tu l'as envoyée, et~! qu'il y a un changement.
La foto i les fitxes | La foto y las fichas | The photo and the cards | La photo et les fiches
Al mòbil, passa les fitxes amb el dit o toca un jugador i la càmera hi va; toca'l un altre cop per canviar-lo. Al PC n'hi ha prou d'assenyalar-lo i clicar. | En el móvil, pasa las fichas con el dedo o toca un jugador y la cámara va hacia él; tócalo otra vez para cambiarlo. En el PC basta con señalarlo y hacer clic. | On your phone, swipe the cards or tap a player and the camera moves to them; tap again to swap. On a computer, just point and click. | Sur mobile, fais défiler les fiches ou touche un joueur et la caméra va vers lui~; touche-le encore pour le changer. Sur ordinateur, il suffit de pointer et de cliquer.
Quantes enviar | Cuántas enviar | How many to submit | Combien en envoyer
Cada una que falla costa una vida. L'app mira el nivell, les vides i els partits que queden de temporada, i et diu quantes en surten a compte. A partir de 400 sovint val més guardar vides per als dies amb molts partits. | Cada una que falla cuesta una vida. La app mira el nivel, las vidas y los partidos que quedan de temporada, y te dice cuántas salen a cuenta. A partir de 400 a menudo vale más guardar vidas para los días con muchos partidos. | Each one that fails costs a life. The app looks at your level, your lives and the games left in the season, and tells you how many are worth it. From 400 up it's often better to save lives for days with plenty of games. | Chaque compo qui échoue coûte une vie. L'app regarde le niveau, les vies et les matchs qui restent dans la saison, et te dit combien valent le coup. À partir de 400, il vaut souvent mieux garder des vies pour les jours avec beaucoup de matchs.
Els que cada jugador hauria de fer de mitjana. El boost de la carta i el +50% del capità ja hi són sumats. El capità és el de més punts esperats sense comptar el boost, si no en tries un altre. | Los que cada jugador debería hacer de media. El boost de la carta y el +50% del capitán ya están sumados. El capitán es el de más puntos esperados sin contar el boost, si no eliges otro. | What each player should score on average. The card boost and the captain's +50% are included. The captain is the player with the most expected points before the boost, unless you pick another. | Ceux que chaque joueur devrait faire en moyenne. Le boost de la carte et le +50% du capitaine sont déjà inclus. Le capitaine est celui qui a le plus de points attendus sans compter le boost, sauf si tu en choisis un autre.
Els últims 10 partits | Los últimos 10 partidos | The last 10 games | Les 10 derniers matchs
De cada partit, el rival, la nota de Sorare i què hi va fer. Al mòbil són a la fitxa de cada jugador, amb el més nou a dalt. Al PC surten quan assenyales un jugador, amb el més nou a la dreta. Toca'n un, o posa-hi el ratolí, per veure'n el resultat i els minuts. | De cada partido, el rival, la nota de Sorare y qué hizo. En el móvil están en la ficha de cada jugador, con el más nuevo arriba. En el PC salen al señalar un jugador, con el más nuevo a la derecha. Toca uno, o pon el ratón encima, para ver el resultado y los minutos. | For each game: the opponent, the Sorare score and what the player did. On your phone they're on each player's card, newest at the top. On a computer they appear when you point at a player, newest on the right. Tap one, or hover over it, to see the result and minutes. | Pour chaque match~: l'adversaire, la note Sorare et ce que le joueur a fait. Sur mobile, c'est sur la fiche de chaque joueur, le plus récent en haut. Sur ordinateur, ils apparaissent quand tu pointes un joueur, le plus récent à droite. Touches-en un, ou passe la souris dessus, pour voir le résultat et les minutes.
Els colors són els de Sorare: vermell i taronja per sota de 35, groc fins a 49, verds de 50 a 74, blau de 75 amunt i blanc el 100. Una barra buida vol dir que va sortir de suplent, i un guió, que no va jugar. | Los colores son los de Sorare: rojo y naranja por debajo de 35, amarillo hasta 49, verdes de 50 a 74, azul de 75 en adelante y blanco el 100. Una barra vacía quiere decir que salió de suplente, y un guion, que no jugó. | The colours are Sorare's: red and orange below 35, yellow up to 49, greens from 50 to 74, blue from 75 and white for 100. A hollow bar means the player came off the bench, and a dash that they didn't play. | Les couleurs sont celles de Sorare~: rouge et orange sous 35, jaune jusqu'à 49, verts de 50 à 74, bleu à partir de 75 et blanc pour 100. Une barre vide veut dire qu'il est entré en jeu, et un tiret, qu'il n'a pas joué.
Canviar un jugador | Cambiar un jugador | Swapping a player | Changer un joueur
La llista va de més a menys punts esperats, amb la probabilitat de passar que tindries amb cadascun. Mantén un jugador premut per veure'n la fitxa. «Reinicia», al costat de «Quins partits», treu tots els canvis fets a mà i torna a calcular les quatre alineacions. Les enviades no es toquen. Per tenir les últimes dades, estira la pantalla cap avall des de dalt de tot (a l'app instal·lada) o toca «Actualitza» al menú; de totes maneres, es posen al dia soles. Si fas servir l'app en més d'un lloc, «Enllaça un altre dispositiu», al menú, fa que comparteixin alineacions, nivell, vides i historial. A «Avisos», també al menú, pots demanar que t'avisi quan un jugador que has enviat no surt a l'onze. | La lista va de más a menos puntos esperados, con la probabilidad de pasar que tendrías con cada uno. Mantén pulsado un jugador para ver su ficha. «Reinicia», al lado de «Qué partidos», quita todos los cambios hechos a mano y vuelve a calcular las cuatro alineaciones. Las enviadas no se tocan. Para tener los últimos datos, tira de la pantalla hacia abajo desde arriba del todo (en la app instalada) o toca «Actualiza» en el menú; de todas formas, se ponen al día solos. Si usas la app en más de un sitio, «Vincula otro dispositivo», en el menú, hace que compartan alineaciones, nivel, vidas e historial. En «Avisos», también en el menú, puedes pedir que te avise cuando un jugador que has enviado no sale en el once. | The list runs from most to fewest expected points, with the chance of passing you'd have with each one. Press and hold a player to see their profile. “Reset”, next to “Which games”, removes every change you made and works out the four lineups again. Submitted ones are left alone. For the latest data, pull the screen down from the very top (in the installed app) or tap “Refresh” in the menu; it also updates on its own. If you use the app in more than one place, “Link another device”, in the menu, makes them share lineups, level, lives and history. In “Alerts”, also in the menu, you can ask to be told when a player you submitted isn't in the starting XI. | La liste va du plus au moins de points attendus, avec la probabilité de passer que tu aurais avec chacun. Garde le doigt sur un joueur pour voir sa fiche. «~Réinitialiser~», à côté de «~Quels matchs~», enlève tous tes changements et recalcule les quatre compos. Les compos envoyées ne bougent pas. Pour avoir les dernières données, tire l'écran vers le bas depuis tout en haut (dans l'app installée) ou touche «~Actualiser~» dans le menu~; de toute façon, elles se mettent à jour toutes seules. Si tu utilises l'app à plusieurs endroits, «~Associer un autre appareil~», dans le menu, leur fait partager compos, niveau, vies et historique. Dans «~Alertes~», aussi dans le menu, tu peux demander à être prévenu quand un joueur que tu as envoyé n'est pas dans le onze.
Les que envies | Las que envías | The ones you submit | Celles que tu envoies
Envia-les a Sorare: l'app no ho pot fer per tu. Quan tornis a l'app, les llegeix soles del teu perfil públic, encara que no siguin les que et proposava. Si no surten de seguida, toca «Ja l'he enviat». Si algú no surt a l'onze, t'avisa i et proposa el canvi. Durant els partits en veus els punts i, quan Sorare les dona per bones o per fallades, l'app puja el nivell o treu la vida. Totes queden a l'historial. | Envíalas en Sorare: la app no puede hacerlo por ti. Cuando vuelvas a la app, las lee sola de tu perfil público, aunque no sean las que te proponía. Si no salen enseguida, toca «Ya la he enviado». Si alguien no sale en el once, te avisa y te propone el cambio. Durante los partidos ves los puntos y, cuando Sorare las da por buenas o por falladas, la app sube el nivel o quita la vida. Todas quedan en el historial. | Submit them on Sorare: the app can't do it for you. When you come back, it reads them from your public profile, even if they aren't the ones it suggested. If they don't show up right away, tap “I've submitted it”. If someone isn't in the starting XI, it tells you and suggests a swap. During the games you see the points and, once Sorare marks them as passed or failed, the app moves you up a level or takes a life. They all stay in the history. | Envoie-les sur Sorare~: l'app ne peut pas le faire à ta place. Quand tu reviens, elle les lit toute seule sur ton profil public, même si ce ne sont pas celles qu'elle proposait. Si elles n'apparaissent pas tout de suite, touche «~Je l'ai envoyée~». Si un joueur n'est pas dans le onze, elle te prévient et te propose le changement. Pendant les matchs tu vois les points et, quand Sorare les valide ou non, l'app monte le niveau ou retire la vie. Toutes restent dans l'historique.
Probabilitat de passar | Probabilidad de pasar | Chance of passing | Probabilité de passer
Cada partit se simula milers de vegades amb la mitjana de cada jugador, si sortirà de titular (lesions, descans i últims partits), el rival segons les quotes i qui juga contra qui: un davanter contra el teu porter resta. Compta l'alineació tal com està: quan surten els onzes i canvies qui no hi és, puja. El percentatge gran és d'aquesta alineació sola; el de la frase, de totes juntes. | Cada partido se simula miles de veces con la media de cada jugador, si saldrá de titular (lesiones, descanso y últimos partidos), el rival según las cuotas y quién juega contra quién: un delantero contra tu portero resta. Cuenta la alineación tal como está: cuando salen los onces y cambias a quien no está, sube. El porcentaje grande es de esta alineación sola; el de la frase, de todas juntas. | Each game is simulated thousands of times using each player's average, whether they'll start (injuries, rest and recent games), the opponent according to the odds, and who plays whom: a forward facing your own keeper counts against you. It rates the lineup as it stands: it goes up when starting XIs come out and you replace whoever is missing. The big percentage is for this lineup alone; the one in the sentence, for all of them together. | Chaque match est simulé des milliers de fois avec la moyenne de chaque joueur, ses chances d'être titulaire (blessures, repos et derniers matchs), l'adversaire selon les cotes et qui joue contre qui~: un attaquant face à ton gardien te coûte des points. La compo est évaluée telle quelle~: quand les onze sortent et que tu changes les absents, ça monte. Le grand pourcentage est celui de cette compo seule~; celui de la phrase, de toutes ensemble.
El nom | El nombre | The name | Le nom
A les estadístiques de futbol, una «big chance» és una ocasió clara, de les que s'haurien de marcar. Aquí, són les alineacions amb més opcions de passar de nivell. | En las estadísticas de fútbol, una «big chance» es una ocasión clara, de las que se deberían marcar. Aquí, son las alineaciones con más opciones de pasar de nivel. | In football stats, a “big chance” is a clear opening, one that should be scored. Here, it's the lineups most likely to pass the level. | Dans les statistiques de football, une «~big chance~» est une occasion nette, de celles qu'on devrait marquer. Ici, ce sont les compos qui ont le plus de chances de passer le niveau.
Autoria | Autoría | Author | Auteur
Creada i desenvolupada per Jaumevr86. © {0}, tots els drets reservats. | Creada y desarrollada por Jaumevr86. © {0}, todos los derechos reservados. | Created and developed by Jaumevr86. © {0}, all rights reserved. | Créée et développée par Jaumevr86. © {0}, tous droits réservés.
Sorare | Sorare | Sorare | Sorare
És una app independent: Sorare no l'ha feta ni hi té cap relació. Les dades i les fotos dels jugadors venen de Sorare i són dels seus propietaris. | Es una app independiente: Sorare no la ha hecho ni tiene ninguna relación con ella. Los datos y las fotos de los jugadores vienen de Sorare y son de sus propietarios. | This is an independent app: Sorare didn't make it and has no connection to it. Player data and photos come from Sorare and belong to their owners. | C'est une app indépendante~: Sorare ne l'a pas faite et n'a aucun lien avec elle. Les données et les photos des joueurs viennent de Sorare et appartiennent à leurs propriétaires.
Les teves dades | Tus datos | Your data | Tes données
No et demana contrasenya ni correu. Llegeix les cartes de l'usuari que escrius, que a Sorare són públiques. El nivell, les vides, les alineacions que marques i l'historial es queden en aquest aparell. Si n'enllaces un altre, també se'n desa una còpia al servidor de l'app, que només obren els teus dispositius i s'esborra si no s'obre en sis mesos. Amb els avisos activats, també l'adreça que dona el teu navegador per rebre'ls. Els resultats de les alineacions acabades s'envien sense el teu nom. | No te pide contraseña ni correo. Lee las cartas del usuario que escribes, que en Sorare son públicas. El nivel, las vidas, las alineaciones que marcas y el historial se quedan en este aparato. Si vinculas otro, también se guarda una copia en el servidor de la app, que solo abren tus dispositivos y se borra si no se abre en seis meses. Con los avisos activados, también la dirección que da tu navegador para recibirlos. Los resultados de las alineaciones terminadas se envían sin tu nombre. | It never asks for a password or email. It reads the cards of the username you type, which are public on Sorare. Your level, lives, marked lineups and history stay on this device. If you link another one, a copy is also kept on the app's server; only your devices can open it, and it's deleted if not opened for six months. With alerts on, so is the address your browser provides to receive them. Results of finished lineups are sent without your name. | Elle ne te demande ni mot de passe ni e-mail. Elle lit les cartes de l'utilisateur que tu écris, qui sont publiques sur Sorare. Le niveau, les vies, les compos que tu marques et l'historique restent sur cet appareil. Si tu en associes un autre, une copie est aussi gardée sur le serveur de l'app~; seuls tes appareils peuvent l'ouvrir, et elle est effacée si elle n'est pas ouverte pendant six mois. Avec les alertes activées, aussi l'adresse que ton navigateur donne pour les recevoir. Les résultats des compos terminées sont envoyés sans ton nom.
Els càlculs | Los cálculos | The numbers | Les calculs
Les probabilitats són estimacions fetes amb partits ja jugats. No asseguren cap resultat. | Las probabilidades son estimaciones hechas con partidos ya jugados. No aseguran ningún resultado. | The chances are estimates based on past games. They don't guarantee any result. | Les probabilités sont des estimations faites avec des matchs déjà joués. Elles ne garantissent aucun résultat.
Versió: {0}. | Versión: {0}. | Version: {0}. | Version~: {0}.
Partits i jugadors: {0}. | Partidos y jugadores: {0}. | Games and players: {0}. | Matchs et joueurs~: {0}.
{0} cartes{1}. | {0} cartas{1}. | {0} cards{1}. | {0} cartes{1}.
de la temporada {0}, amb partits fins al {1} | de la temporada {0}, con partidos hasta el {1} | from the {0} season, with games until {1} | de la saison {0}, avec des matchs jusqu'au {1}
Cartes llegides {0}. Partits i quotes, {1}. | Cartas leídas {0}. Partidos y cuotas, {1}. | Cards read {0}. Games and odds, {1}. | Cartes lues {0}. Matchs et cotes, {1}.
Torna a llegir les meves cartes | Vuelve a leer mis cartas | Read my cards again | Relire mes cartes
Esborra els canvis que he fet | Borra los cambios que he hecho | Clear the changes I made | Effacer mes changements
Canvia d'usuari | Cambia de usuario | Change user | Changer d'utilisateur
Per tenir-la com una app: Comparteix, i Afegeix a la pantalla d'inici. | Para tenerla como una app: Compartir, y Añadir a pantalla de inicio. | To install it as an app: Share, then Add to Home Screen. | Pour l'avoir comme une app~: Partager, puis Sur l'écran d'accueil.
Les quatre millors alineacions amb les teves cartes de Sorare, amb la probabilitat de passar de nivell. | Las cuatro mejores alineaciones con tus cartas de Sorare, con la probabilidad de pasar de nivel. | The four best lineups from your Sorare cards, with the chance of passing the level. | Les quatre meilleures compos avec tes cartes Sorare, et leur probabilité de passer le niveau.
El teu usuari de Sorare | Tu usuario de Sorare | Your Sorare username | Ton nom d'utilisateur Sorare
Només el nom, no cal contrasenya. | Solo el nombre, no hace falta contraseña. | Just the username, no password needed. | Juste le nom, pas besoin de mot de passe.
Llegeix les meves cartes | Lee mis cartas | Read my cards | Lire mes cartes
Llegint les cartes de {0} | Leyendo las cartas de {0} | Reading {0}'s cards | Lecture des cartes de {0}
Llegint les cartes… | Leyendo las cartas… | Reading your cards… | Lecture des cartes…
Connectant amb Sorare | Conectando con Sorare | Connecting to Sorare | Connexion à Sorare
Mostra les alineacions | Muestra las alineaciones | Show my lineups | Voir mes compos
{0} de {1} cartes | {0} de {1} cartas | {0} of {1} cards | {0} cartes sur {1}
Aquest usuari no té cartes de la temporada actual d'Arcade. Prova amb un altre nom. | Este usuario no tiene cartas de la temporada actual de Arcade. Prueba con otro nombre. | This user has no cards from the current Arcade season. Try another username. | Cet utilisateur n'a pas de cartes de la saison Arcade actuelle. Essaie un autre nom.
Sorare no té cap usuari amb aquest nom. Copia'l del teu perfil de Sorare. | Sorare no tiene ningún usuario con este nombre. Cópialo de tu perfil de Sorare. | Sorare has no user with this name. Copy it from your Sorare profile. | Sorare n'a aucun utilisateur avec ce nom. Copie-le depuis ton profil Sorare.
Aquest nom no és vàlid. Escriu-lo com surt al teu perfil de Sorare, sense espais. | Este nombre no es válido. Escríbelo como sale en tu perfil de Sorare, sin espacios. | This name isn't valid. Type it as shown on your Sorare profile, without spaces. | Ce nom n'est pas valide. Écris-le comme sur ton profil Sorare, sans espaces.
Ara no es poden llegir les cartes. Torna-ho a provar d'aquí a un minut. | Ahora no se pueden leer las cartas. Vuelve a probarlo dentro de un minuto. | Your cards can't be read right now. Try again in a minute. | Impossible de lire les cartes pour l'instant. Réessaie dans une minute.
Ara no es poden llegir. Torna-ho a provar d'aquí a un minut. | Ahora no se pueden leer. Vuelve a probarlo dentro de un minuto. | They can't be read right now. Try again in a minute. | Impossible de les lire pour l'instant. Réessaie dans une minute.
Fet: hi havia canvis i les alineacions ja són noves. | Hecho: había cambios y las alineaciones ya son nuevas. | Done: there were changes and your lineups are updated. | C'est fait~: il y avait des changements et tes compos sont à jour.
Fet: tens les mateixes cartes. | Hecho: tienes las mismas cartas. | Done: your cards are the same. | C'est fait~: tu as les mêmes cartes.
Aquest codi no és correcte, ja s'ha fet servir o ha caducat. Demana'n un de nou a l'altre dispositiu. | Este código no es correcto, ya se ha usado o ha caducado. Pide uno nuevo en el otro dispositivo. | This code is wrong, already used or expired. Get a new one on the other device. | Ce code est incorrect, déjà utilisé ou expiré. Demandes-en un nouveau sur l'autre appareil.
Massa intents. Torna-hi d'aquí a deu minuts. | Demasiados intentos. Vuelve dentro de diez minutos. | Too many attempts. Come back in ten minutes. | Trop d'essais. Reviens dans dix minutes.
Encara no està activat. Aviat ho podràs fer servir. | Aún no está activado. Pronto podrás usarlo. | Not available yet. Coming soon. | Pas encore activé. Bientôt disponible.
Ara no es pot connectar. Torna-ho a provar d'aquí a un minut. | Ahora no se puede conectar. Vuelve a probarlo dentro de un minuto. | Can't connect right now. Try again in a minute. | Connexion impossible pour l'instant. Réessaie dans une minute.
Dispositiu enllaçat | Dispositivo vinculado | Device linked | Appareil associé
Les alineacions, el nivell, les vides i l'historial són els mateixos a tots els dispositius enllaçats. | Las alineaciones, el nivel, las vidas y el historial son los mismos en todos los dispositivos vinculados. | Lineups, level, lives and history are the same on all linked devices. | Les compos, le niveau, les vies et l'historique sont les mêmes sur tous les appareils associés.
Perquè la web, l'app i l'ordinador tinguin les mateixes alineacions, nivell, vides i historial. Només cal fer-ho un cop. | Para que la web, la app y el ordenador tengan las mismas alineaciones, nivel, vidas e historial. Solo hay que hacerlo una vez. | So the website, the app and your computer share the same lineups, level, lives and history. You only do it once. | Pour que le site, l'app et l'ordinateur aient les mêmes compos, niveau, vies et historique. À faire une seule fois.
Vols afegir-n'hi un altre? | ¿Quieres añadir otro? | Want to add another? | Tu veux en ajouter un autre~?
Aquest té les alineacions bones | Este tiene las alineaciones buenas | This one has the right lineups | Celui-ci a les bonnes compos
Demana un codi aquí i escriu-lo a l'altre dispositiu, en aquesta mateixa pantalla. | Pide un código aquí y escríbelo en el otro dispositivo, en esta misma pantalla. | Get a code here and type it on the other device, on this same screen. | Demande un code ici et écris-le sur l'autre appareil, dans ce même écran.
Dona'm un codi | Dame un código | Get a code | Obtenir un code
Vols deixar-ho? | ¿Quieres dejarlo? | Want to stop? | Tu veux arrêter~?
Desenllaça aquest dispositiu | Desvincula este dispositivo | Unlink this device | Dissocier cet appareil
Les bones són a l'altre | Las buenas están en el otro | The right ones are on the other device | Les bonnes sont sur l'autre
Escriu el codi que et dona l'altre. Aquest dispositiu agafarà el que hi ha allà i perdrà les alineacions i l'historial que té ara. | Escribe el código que te da el otro. Este dispositivo cogerá lo que hay allí y perderá las alineaciones y el historial que tiene ahora. | Type the code from the other device. This one will take what's there and lose its current lineups and history. | Écris le code donné par l'autre. Cet appareil prendra ce qu'il y a là-bas et perdra ses compos et son historique actuels.
Codi de l'altre dispositiu | Código del otro dispositivo | Code from the other device | Code de l'autre appareil
Enllaça | Vincula | Link | Associer
El codi té sis lletres i números. | El código tiene seis letras y números. | The code has six letters and numbers. | Le code a six lettres et chiffres.
Enllaçant… | Vinculando… | Linking… | Association…
Aquest codi és de l'usuari {0}. Canvia d'usuari a «Compte i cartes» i demana un codi nou. | Este código es del usuario {0}. Cambia de usuario en «Cuenta y cartas» y pide un código nuevo. | This code belongs to user {0}. Change user in “Account and cards” and get a new code. | Ce code est celui de l'utilisateur {0}. Change d'utilisateur dans «~Compte et cartes~» et demande un nouveau code.
Enllaçat: ja teniu el mateix | Vinculado: ya tenéis lo mismo | Linked: both now match | Associé~: tout est identique
Val per a un sol dispositiu, durant 10 minuts. | Vale para un solo dispositivo, durante 10 minutos. | Works for one device, for 10 minutes. | Valable pour un seul appareil, pendant 10 minutes.
Desenllaçat. Aquí es queda tot com està, però ja no es posa d'acord amb els altres. | Desvinculado. Aquí se queda todo como está, pero ya no se pone de acuerdo con los demás. | Unlinked. Everything here stays as it is, but it no longer syncs with the others. | Dissocié. Ici tout reste tel quel, mais plus rien n'est partagé avec les autres.
Els tens bloquejats en aquest dispositiu. Permet-los a la configuració del telèfon o del navegador, a l'apartat de notificacions, i torna aquí. | Los tienes bloqueados en este dispositivo. Permítelos en los ajustes del teléfono o del navegador, en el apartado de notificaciones, y vuelve aquí. | They're blocked on this device. Allow them in your phone or browser settings, under notifications, and come back. | Elles sont bloquées sur cet appareil. Autorise-les dans les réglages du téléphone ou du navigateur, dans la partie notifications, puis reviens ici.
Envia'm un avís de prova | Envíame un aviso de prueba | Send me a test alert | Envoie-moi une alerte de test
Desactiva els avisos | Desactiva los avisos | Turn alerts off | Désactiver les alertes
Activa els avisos | Activa los avisos | Turn alerts on | Activer les alertes
Primer, posa l'app a la pantalla d'inici | Primero, pon la app en la pantalla de inicio | First, add the app to your Home Screen | D'abord, mets l'app sur l'écran d'accueil
A l'iPhone i a l'iPad només en poden rebre les apps instal·lades. Al Safari, toca Comparteix i «Afegeix a la pantalla d'inici»; després obre-la des d'allà i torna a aquest menú. | En el iPhone y el iPad solo pueden recibirlos las apps instaladas. En Safari, toca Compartir y «Añadir a pantalla de inicio»; después ábrela desde allí y vuelve a este menú. | On iPhone and iPad only installed apps can receive them. In Safari, tap Share and “Add to Home Screen”; then open it from there and come back to this menu. | Sur iPhone et iPad, seules les apps installées peuvent en recevoir. Dans Safari, touche Partager puis «~Sur l'écran d'accueil~»~; ensuite ouvre-la depuis là et reviens à ce menu.
Aquest navegador no pot rebre avisos. | Este navegador no puede recibir avisos. | This browser can't receive alerts. | Ce navigateur ne peut pas recevoir d'alertes.
Avisos activats | Avisos activados | Alerts are on | Alertes activées
Quan surten els onzes, una hora abans de cada partit, t'avisem si algun jugador d'una alineació enviada no és titular, perquè el puguis canviar a temps. | Cuando salen los onces, una hora antes de cada partido, te avisamos si algún jugador de una alineación enviada no es titular, para que puedas cambiarlo a tiempo. | When starting XIs come out, an hour before each game, we'll tell you if any player in a submitted lineup isn't starting, so you can swap in time. | Quand les onze sortent, une heure avant chaque match, on te prévient si un joueur d'une compo envoyée n'est pas titulaire, pour que tu puisses le changer à temps.
I un cop al dia, si encara tens vides per gastar, quan surten els primers onzes. | Y una vez al día, si aún tienes vidas por gastar, cuando salen los primeros onces. | And once a day, if you still have lives to use, when the first starting XIs come out. | Et une fois par jour, s'il te reste des vies à jouer, quand les premiers onze sortent.
Activant… | Activando… | Turning on… | Activation…
Fet. Envia-te'n un de prova per veure que arriba. | Hecho. Envíate uno de prueba para ver que llega. | Done. Send yourself a test to check it arrives. | C'est fait. Envoie-toi un test pour voir si elle arrive.
Enviat. Ha d'arribar en uns segons. | Enviado. Tiene que llegar en unos segundos. | Sent. It should arrive in a few seconds. | Envoyé. Elle doit arriver dans quelques secondes.
Desactivats en aquest dispositiu. | Desactivados en este dispositivo. | Turned off on this device. | Désactivées sur cet appareil.
S'ha perdut l'enllaç amb el servidor. Desactiva'ls i torna'ls a activar. | Se ha perdido el enlace con el servidor. Desactívalos y vuelve a activarlos. | The connection to the server was lost. Turn them off and on again. | Le lien avec le serveur est perdu. Désactive-les puis réactive-les.
Aquest dispositiu no ha pogut activar els avisos. | Este dispositivo no ha podido activar los avisos. | This device couldn't turn alerts on. | Cet appareil n'a pas pu activer les alertes.
Actualitzant… | Actualizando… | Refreshing… | Actualisation…
Fet: hi havia novetats | Hecho: había novedades | Done: there was something new | C'est fait~: il y avait du nouveau
Ja ho tens tot al dia | Ya lo tienes todo al día | You're up to date | Tout est à jour
Sense connexió. Torna-ho a provar | Sin conexión. Vuelve a probarlo | No connection. Try again | Pas de connexion. Réessaie
Deixa anar per actualitzar | Suelta para actualizar | Release to refresh | Relâche pour actualiser
Estira per actualitzar | Tira para actualizar | Pull to refresh | Tire pour actualiser
Reinicia | Reinicia | Reset | Réinitialiser
Calculant… | Calculando… | Working… | Calcul…
Desfés | Deshacer | Undo | Annuler
Al dia | Al día | Up to date | À jour
Ara no hi ha dades | Ahora no hay datos | No data right now | Pas de données pour l'instant
Torna-ho a provar d'aquí a uns minuts. | Vuelve a probarlo dentro de unos minutos. | Try again in a few minutes. | Réessaie dans quelques minutes.
Sancionat | Sancionado | Suspended | Suspendu
Dubte per lesió | Duda por lesión | Injury doubt | Incertain, blessure
Lesionat | Lesionado | Injured | Blessé
no surt a l'onze | no sale en el once | not in the starting XI | pas dans le onze
està sancionat | está sancionado | suspended | suspendu
està lesionat | está lesionado | injured | blessé
Totes | Todas | All | Toutes
Fes canvis | Haz cambios | Edit | Modifier
Sabràs si passes cap a les {0}. Llavors, tria {1}. | Sabrás si pasas hacia las {0}. Entonces, elige {1}. | You'll know if you passed at around {0}. Then pick {1}. | Tu sauras si tu passes vers {0}. Ensuite, choisis {1}.
{0} de {1} partits | {0} de {1} partidos | {0} of {1} games | {0} sur {1} matchs
De | De | From | De
a | a | to | à
Primera hora | Primera hora | First time | Première heure
Última hora | Última hora | Last time | Dernière heure
Quins partits | Qué partidos | Which games | Quels matchs
Marca més hores o més dies. | Marca más horas o más días. | Pick more times or more days. | Choisis plus d'heures ou plus de jours.
Per pujar més d'un nivell el mateix dia, deixa només les primeres hores i, si passes, tria les següents. | Para subir más de un nivel el mismo día, deja solo las primeras horas y, si pasas, elige las siguientes. | To climb more than one level in a day, keep only the first times and, if you pass, pick the next ones. | Pour monter de plus d'un niveau le même jour, garde seulement les premières heures et, si tu passes, choisis les suivantes.
Toca els dies que vols i, a sota, treu o torna a posar les hores. Una alineació pot barrejar jugadors de tots els partits marcats. | Toca los días que quieras y, debajo, quita o vuelve a poner las horas. Una alineación puede mezclar jugadores de todos los partidos marcados. | Tap the days you want and, below, remove or add back times. A lineup can mix players from any of the games you picked. | Touche les jours que tu veux et, en dessous, enlève ou remets les heures. Une compo peut mélanger des joueurs de tous les matchs choisis.
Alineació proposada | Alineación propuesta | Suggested lineup | Compo proposée
Canvia el jugador | Cambia el jugador | Swap the player | Changer le joueur
Detalls | Detalles | Details | Détails
L'equip i els cinc jugadors | El equipo y los cinco jugadores | The team and the five players | L'équipe et les cinq joueurs
Les altres alineacions | Las otras alineaciones | The other lineups | Les autres compos
Menú | Menú | Menu | Menu
Reinicia: treu els canvis fets a mà i torna a calcular les alineacions | Reinicia: quita los cambios hechos a mano y vuelve a calcular las alineaciones | Reset: removes your changes and works out the lineups again | Réinitialiser~: enlève tes changements et recalcule les compos
Torna a l'inici | Vuelve al inicio | Back to start | Retour à l'accueil
Torna a totes les alineacions | Vuelve a todas las alineaciones | Back to all lineups | Retour à toutes les compos
Mirant a Sorare… | Mirando en Sorare… | Checking Sorare… | Vérification sur Sorare…
A Sorare encara no hi és | En Sorare aún no está | Not on Sorare yet | Pas encore sur Sorare
Aquesta ja és a Sorare. Canvia-la allà i aquí es posarà al dia sola. | Esta ya está en Sorare. Cámbiala allí y aquí se pondrá al día sola. | This one is already on Sorare. Change it there and it will update here by itself. | Celle-ci est déjà sur Sorare. Modifie-la là-bas et elle se mettra à jour ici toute seule.
El nivell i les vides es posen al dia sols, amb el que hi ha a Sorare. | El nivel y las vidas se ponen al día solos, con lo que hay en Sorare. | Your level and lives update by themselves, from Sorare. | Le niveau et les vies se mettent à jour tout seuls, d'après Sorare.
`);
