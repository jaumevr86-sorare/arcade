// Les traduccions de l'app. Cada línia: català | castellà | anglès. El català ha de ser igual que a app.js o index.html ({0}, {1}… és el que hi va a dins; ~ és un espai que no es parteix).
// Per afegir un idioma: una columna més aquí, i el seu nom a TONGUES i LOC (app.js) i a api/_idioma.mjs. eines/textos.js diu si en falta cap.
window.ARCADE_TEXT = (t => { const o = { es: {}, en: {} }; for (const l of t.trim().split("\n")) { const [ca, es, en] = l.replace(/~/g, "\u00a0").split(" | "); o.es[ca] = es; o.en[ca] = en; } return o; })(`
Porter | Portero | Keeper
Defensa | Defensa | Defender
Mig | Medio | Midfielder
Davanter | Delantero | Forward
5è home | Extra | Extra
Porters | Porteros | Keepers
Defenses | Defensas | Defenders
Migs | Medios | Midfielders
Davanters | Delanteros | Forwards
Idioma | Idioma | Language
avui | hoy | today
demà | mañana | tomorrow
a la {0} | a la {0} | at {0}
a les {0} | a las {0} | at {0}
de la {0} | de la {0} | from {0}
de les {0} | de las {0} | from {0}
d'ahir, {0} | de ayer, {0} | from yesterday, {0}
del {0}, {1} | del {0}, {1} | from {0}, {1}
Creador i desenvolupador de l'app | Creador y desarrollador de la app | App creator and developer
Creador i desenvolupador de l'app. | Creador y desarrollador de la app. | App creator and developer.
Sense relació amb Sorare | Sin relación con Sorare | Not affiliated with Sorare
Dades {0} | Datos {0} | Data {0}
Sobre l'app | Sobre la app | About the app
anul·lat | anulado | cancelled
ajornat | aplazado | postponed
suspès | suspendido | suspended
acabat | terminado | finished
min {0} | min {0} | min {0}
en joc | en juego | live
{0} h {1} min | {0} h {1} min | {0} h {1} min
{0} min | {0} min | {0} min
per tancar | para el cierre | to lock
per als onzes | para los onces | to starting XIs
fi dels partits | fin de los partidos | games end
falten els punts | faltan los puntos | points pending
Acabats | Terminados | Finished
{0}{1} {2}{3}. Toca per veure els partits | {0}{1} {2}{3}. Toca para ver los partidos | {0}{1} {2}{3}. Tap to see the games
Falten | Faltan | Time left:
{0} {1}. Toca per canviar-les | {0} {1}. Toca para cambiarlas | {0} {1}. Tap to change
vides | vidas | lives
vida | vida | life
Ara no hi ha cap temporada d'Arcade en marxa | Ahora no hay ninguna temporada de Arcade en marcha | There is no Arcade season running right now
Quan Sorare n'obri una de nova, aquí sortiran els partits. | Cuando Sorare abra una nueva, aquí saldrán los partidos. | When Sorare opens a new one, the games will show up here.
No queden partits | No quedan partidos | No games left
La temporada {0} ja no té més partits. | La temporada {0} ya no tiene más partidos. | The {0} season has no more games.
Els dels pròxims dies arribaran sols. | Los de los próximos días llegarán solos. | The next ones will appear on their own.
{0} hores, fins {1} | {0} horas, hasta {1} | {0} hours, until {1}
{0} per tu | {0} por ti | {0} by you
triats | elegidos | picked
triat | elegido | picked
, {0} de {1} a {2} | , {0} de {1} a {2} | , {0} from {1} to {2}
de {0} a {1} | de {0} a {1} | {0} to {1}
partits | partidos | games
partit | partido | game
Partits que es fan servir: {0}. Toca per triar-los | Partidos que se usan: {0}. Toca para elegirlos | Games in use: {0}. Tap to pick them
Quins partits? | ¿Qué partidos? | Which games?
Toca una hora per treure-la o afegir-la. Toca el dia per fer-ho amb totes. | Toca una hora para quitarla o añadirla. Toca el día para hacerlo con todas. | Tap a time to remove or add it. Tap the day to do it for all of them.
Titular | Titular | Starting
Dubte | Duda | Doubtful
Titular {0} | Titular {0} | Starter {0}
titular | titular | starter
dubte | duda | doubtful
titular {0} | titular {0} | starter {0}
boost~+{0}% | boost~+{0}% | boost~+{0}%
sense~boost | sin~boost | no~boost
sense boost | sin boost | no boost
capità~+50% | capitán~+50% | captain~+50%
, ja~sumat | , ya~sumado | , included
{0} i {1}, ja~sumats | {0} y {1}, ya~sumados | {0} and {1}, included
n'esperava~{0} | se esperaban~{0} | expected~{0}
n'esperava {0} | se esperaban {0} | expected {0}
gol | gol | goal
gols | goles | goals
no va jugar | no jugó | did not play
contra {0} | contra {0} | against {0}
, últimes notes: {0} | , últimas notas: {0} | , last scores: {0}
Últims {0} partits | Últimos {0} partidos | Last {0} games
mitjana | media | average
no n'ha jugat cap | no ha jugado ninguno | has not played any
Anglaterra | Inglaterra | England
Escòcia | Escocia | Scotland
Gal·les | Gales | Wales
Irlanda del Nord | Irlanda del Norte | Northern Ireland
a la banqueta | en el banquillo | on the bench
no convocat | no convocado | not in the squad
suplent | suplente | substitute
banqueta | banquillo | bench
, {0} min | , {0} min | , {0} min
Capità | Capitán | Captain
Nivell | Nivel | Level
nivell | nivel | level
Nivell {0}. Toca per canviar el nivell o les vides | Nivel {0}. Toca para cambiar el nivel o las vidas | Level {0}. Tap to change the level or lives
{0}{1}: {2}, {3} contra {4}, {5}{6} punts esperats{7}{8} | {0}{1}: {2}, {3} contra {4}, {5}{6} puntos esperados{7}{8} | {0}{1}: {2}, {3} against {4}, {5}{6} expected points{7}{8}
Capità, | Capitán, | Captain,
{0} punts, | {0} puntos, | {0} points,
vs {0} | vs {0} | vs {0}
de {0} punts | de {0} puntos | of {0} points
En joc | En juego | Live
fins {0} | hasta {0} | until {0}
de passar | de pasar | to pass
Canvia'l | Cámbialo | Swap
Fitxa | Ficha | Profile
gastada | gastada | used
buida | vacía | empty
: no hi ha prou cartes | : no hay cartas suficientes | : not enough cards
: vida gastada | : vida gastada | : life used
, capità {0}{1} | , capitán {0}{1} | , captain {0}{1}
, en joc{0} | , en juego{0} | , live{0}
, {0} punts de {1} | , {0} puntos de {1} | , {0} points of {1}
, {0} de passar{1} | , {0} de pasar{1} | , {0} to pass{1}
, enviada | , enviada | , submitted
, amb un canvi | , con un cambio | , with a change
Alineació {0}{1} | Alineación {0}{1} | Lineup {0}{1}
Alineació&nbsp; | Alineación&nbsp; | Lineup&nbsp;
Punts fins ara | Puntos hasta ahora | Points so far
de {0} esperats | de {0} esperados | of {0} expected
Punts esperats | Puntos esperados | Expected points
boost i capità ja sumats | boost y capitán ya sumados | boost and captain included
✓ Enviada | ✓ Enviada | ✓ Submitted
Ja l'he enviat | Ya la he enviado | I've submitted it
Alineació {0}: {1}. | Alineación {0}: {1}. | Lineup {0}: {1}.
Canvia-ho a Sorare: posa-hi | Cámbialo en Sorare: pon a | Change it on Sorare: put in
Hi ha entrat | Ha entrado | Now in:
, amb {0} de capità | , con {0} de capitán | , with {0} as captain
, i torna-la a marcar | , y vuelve a marcarla | , and mark it again
{0} correcció de punts encara la pot salvar, fins {1}. | {0} corrección de puntos aún la puede salvar, hasta {1}. | {0} points correction could still save it, until {1}.
Si a Sorare no tornes a començar, una | Si en Sorare no vuelves a empezar, una | If you don't start again on Sorare, a
Una | Una | A
Nivell {0} passat{1}! | ¡Nivel {0} superado{1}! | Level {0} passed{1}!
amb {0} punts | con {0} puntos | with {0} points
{0} alineacions no hi han arribat | {0} alineaciones no han llegado | {0} lineups fell short
No hi ha arribat | No ha llegado | It fell short
: {0} de {1} | : {0} de {1} | : {0} of {1}
És l'últim. | Es el último. | That's the last one.
{0}Ara vas pel {1}, amb {2} vides. | {0}Ahora vas a por el {1}, con {2} vidas. | {0}Next up is {1}, with {2} lives.
Sorare n'ha corregit els punts. | Sorare ha corregido los puntos. | Sorare corrected the points.
Era l'última vida: tornes al {0}, amb {1}. | Era la última vida: vuelves al {0}, con {1}. | That was your last life: back to {0}, with {1}.
Et {0}. | Te {0}. | You have {0}.
queden {0} vides | quedan {0} vidas | {0} lives left
queda 1 vida | queda 1 vida | 1 life left
Historial | Historial | History
D'acord | De acuerdo | OK
Ha passat l'alineació de {0}{1}? | ¿Ha pasado la alineación de {0}{1}? | Did the lineup captained by {0} pass{1}?
, amb {0} punts | , con {0} puntos | , with {0} points
Sí, ha passat | Sí, ha pasado | Yes, it passed
No, ha fallat | No, ha fallado | No, it failed
{0} per acabar. | {0} por terminar. | {0} still to finish.
Queden {0} jugadors | Quedan {0} jugadores | {0} players
Queda 1 jugador | Queda 1 jugador | 1 player
Sorare ho valida 5 minuts després de l'últim xiulet. | Sorare lo valida 5 minutos después del pitido final. | Sorare confirms it 5 minutes after the final whistle.
En joc. | En juego. | Live.
Aquí sortiran els punts de cadascú. | Aquí saldrán los puntos de cada uno. | Each player's points will show up here.
Ja hi arriba: {0} de {1}. | Ya llega: {0} de {1}. | It's there: {0} of {1}.
Falten {0} punts. | Faltan {0} puntos. | {0} points to go.
Es queda en {0} de {1}. | Se queda en {0} de {1}. | It ends on {0} of {1}.
Falten jugadors{0}. | Faltan jugadores{0}. | Players missing{0}.
Mira més hores o afegeix-hi partits. | Mira más horas o añade partidos. | Look further ahead or add games.
Totes les vides són en joc. | Todas las vidas están en juego. | All your lives are in play.
Quan acabin els partits podràs tornar a enviar. | Cuando acaben los partidos podrás volver a enviar. | You can submit again once the games finish.
{0} de passar | {0} de pasar | {0} to pass
Millor guardar les vides. | Mejor guardar las vidas. | Better save your lives.
Amb aquests partits{0} passaries un {1} de les vegades; {2}, amb {3} {4}, prop d'un {5}. | Con estos partidos{0} pasarías un {1} de las veces; {2}, con {3} {4}, cerca de un {5}. | With these games{0} you'd pass {1} of the time; {2}, with {3} {4}, close to {5}.
, enviant-ne {0}, | , enviando {0}, | , submitting {0},
Les {0} enviades | Las {0} enviadas | All {0} submitted
Enviada | Enviada | Submitted
Difícil: {0} | Difícil: {0} | Tough: {0}
Envia'n {0} més: {1} | Envía {0} más: {1} | Submit {0} more: {1}
Envia només les {0} primeres: {1} | Envía solo las {0} primeras: {1} | Submit only the first {0}: {1}
Envia només la primera: {0} | Envía solo la primera: {0} | Submit only the first: {0}
Envia les {0}: {1} | Envía las {0}: {1} | Submit all {0}: {1}
Envia-la: {0} | Envíala: {0} | Submit it: {0}
L'has canviada tu. | La has cambiado tú. | You changed this one.
Torna a la proposta | Vuelve a la propuesta | Back to the suggestion
Amb {0} h | Con {0} h | With {0} h
tindries {0}. | tendrías {0}. | you'd have {0}.
Onzes confirmats. Tanca {0}. | Onces confirmados. Cierra {0}. | Starting XIs confirmed. Locks {0}.
Es tanca {0}, amb el primer partit. | Se cierra {0}, con el primer partido. | Locks {0}, with the first game.
Onzes {0}{1}. Tanca {2}. | Onces {0}{1}. Cierra {2}. | Starting XIs {0}{1}. Locks {2}.
Guarda les altres vides. | Guarda las otras vidas. | Save your other lives.
Nivell passat | Nivel superado | Level passed
{0} punts esperats | {0} puntos esperados | {0} expected points
Cal un canvi | Hace falta un cambio | Needs a change
Millor guardar la vida | Mejor guardar la vida | Better save the life
Es tanca {0}{1} | Se cierra {0}{1} | Locks {0}{1}
Alineació {0}, {1}: {2}. Toca per obrir-la | Alineación {0}, {1}: {2}. Toca para abrirla | Lineup {0}, {1}: {2}. Tap to open it
{0} de {1} punts | {0} de {1} puntos | {0} of {1} points
, capità | , capitán | , captain
Fet | Hecho | Done
Busca un jugador teu | Busca un jugador tuyo | Search your players
Tots | Todos | All
punts | puntos | points
passar | pasar | pass
{0}: ara, {1} | {0}: ahora, {1} | {0}: now, {1}
Aquesta alineació està marcada com a enviada. Desmarca-la per canviar-la. | Esta alineación está marcada como enviada. Desmárcala para cambiarla. | This lineup is marked as submitted. Unmark it to change it.
És el capità | Es el capitán | Is captain
No el vull | No lo quiero | Exclude
Refés-la | Rehazla | Redo
Boost sumat, sense el +50% de capità | Boost sumado, sin el +50% de capitán | Boost included, without the +50% for captain
Boost ja sumat als punts | Boost ya sumado a los puntos | Boost included in points
Tret. Toca per tornar-lo | Quitado. Toca para recuperarlo | Excluded. Tap to bring back
Ja el tens enviat | Ya lo tienes enviado | Already submitted
És a la {0} | Está en la {0} | In lineup {0}
{0}, {1} contra {2}, {3} punts esperats, {4}{5} | {0}, {1} contra {2}, {3} puntos esperados, {4}{5} | {0}, {1} against {2}, {3} expected points, {4}{5}
{0} vs {1} | {0} vs {1} | {0} vs {1}
No tens cap jugador així en aquests partits. | No tienes ningún jugador así en estos partidos. | You have no such player in these games.
Mostra'ls tots | Muéstralos todos | Show all
assistència | asistencia | assist
assistències | asistencias | assists
penal provocat | penalti provocado | penalty won
penals provocats | penaltis provocados | penalties won
gol evitat sota pals | gol evitado bajo palos | clearance off the line
gols evitats sota pals | goles evitados bajo palos | clearances off the line
entrada salvadora | entrada salvadora | last-man tackle
entrades salvadores | entradas salvadoras | last-man tackles
penal aturat | penalti parado | penalty save
penals aturats | penaltis parados | penalty saves
porteria a zero | portería a cero | clean sheet
porteries a zero | porterías a cero | clean sheets
vermella | roja | red card
vermelles | rojas | red cards
gol en pròpia | gol en propia | own goal
gols en pròpia | goles en propia | own goals
penal comès | penalti cometido | penalty conceded
penals comesos | penaltis cometidos | penalties conceded
error que acaba en gol | error que acaba en gol | error leading to goal
errors que acaben en gol | errores que acaban en gol | errors leading to goal
Minuts jugats | Minutos jugados | Minutes played
Targetes grogues | Tarjetas amarillas | Yellow cards
Faltes comeses | Faltas cometidas | Fouls
Faltes rebudes | Faltas recibidas | Fouls won
Errors que acaben en xut | Errores que acaban en tiro | Errors leading to shot
Doble doble | Doble doble | Double double
Triple doble | Triple doble | Triple double
Triple triple | Triple triple | Triple triple
Pilotes perdudes | Balones perdidos | Possession lost
Pilotes recuperades | Balones recuperados | Possession won
Passades llargues al camp rival | Pases largos a campo rival | Long passes into opposition half
Duels perduts | Duelos perdidos | Duels lost
Duels guanyats | Duelos ganados | Duels won
Intercepcions | Intercepciones | Interceptions
Grans ocasions creades | Grandes ocasiones creadas | Big chances created
Passades de xut | Pases clave | Key passes
Passades bones | Pases acertados | Accurate passes
Passades a l'últim terç | Pases en el último tercio | Final third passes
Passades llargues bones | Pases largos acertados | Accurate long balls
Passades fallades | Pases fallados | Missed passes
Xuts a porteria | Tiros a puerta | Shots on target
Regats bons | Regates completados | Successful dribbles
Entrades a l'àrea | Entradas en el área | Penalty area entries
Penals fallats | Penaltis fallados | Penalties missed
Grans ocasions fallades | Grandes ocasiones falladas | Big chances missed
Aturades | Paradas | Saves
Aturades de xuts dins l'àrea | Paradas de tiros dentro del área | Saves from inside the box
Pilotes altes agafades | Balones altos atrapados | High claims
Refusos de puny | Despejes de puños | Punches
Estirades | Estiradas | Diving saves
Pilotes blocades en estirada | Balones atrapados en estirada | Diving catches
Centres mal sortits | Centros no atrapados | Crosses not claimed
Retenir massa la pilota | Retener demasiado el balón | Holding the ball too long
Sortides als peus | Salidas a los pies | Smothers
Sortides fora de l'àrea | Salidas fuera del área | Sweeper actions
Gols encaixats | Goles encajados | Goals conceded
Penals guanyats | Penaltis ganados | Penalties won
Xuts bloquejats | Tiros bloqueados | Shots blocked by rivals
Refusos | Despejes | Clearances
Xuts tapats | Tiros tapados | Shots blocked
Entrades guanyades | Entradas ganadas | Tackles won
Centres tapats | Centros tapados | Blocked crosses
Tanca | Cierra | Close
un porter | un portero | keeper
una defensa | un defensa | defender
un mig | un medio | midfielder
un davanter | un delantero | forward
El normal per a {0} titular | Lo normal para {0} titular | Typical starting {0}
El seu nivell | Su nivel | Player's level
Mitjana de {0} en {1} partits | Media de {0} en {1} partidos | {0} average over {1} games
Encara no té partits | Aún no tiene partidos | No games yet
Forma | Forma | Form
{0} de mitjana en {1} | {0} de media en {1} | {0} average in {1}
els últims {0} que ha jugat | los últimos {0} que ha jugado | the last {0} played
l'últim que ha jugat | el último que ha jugado | the last one played
No ha jugat els últims partits | No ha jugado los últimos partidos | Has not played recently
Rival | Rival | Opponent
{0} fa {1} gols esperats i {2}, {3}{4} | {0} tiene {1} goles esperados y {2}, {3}{4} | {0} have {1} expected goals and {2}, {3}{4}
, segons les quotes | , según las cuotas | , from the odds
És titular | Es titular | Starting
{0}{1}. Si surt d'inici, {2} sense boost | {0}{1}. Si sale de inicio, {2} sin boost | {0}{1}. If starting, {2} without boost
, boost +{0}% | , boost +{0}% | , boost +{0}%
Sortirà de titular? | ¿Saldrá de titular? | Will they start?
{0} Als últims {1} partits del {2} ha estat titular {3}.{4} | {0} En los últimos {1} partidos del {2} ha sido titular {3}.{4} | {0} Started {3} in the last {1} {2} games.{4}
Ja és a l'onze. | Ya está en el once. | Already in the starting XI.
No: {0}. | No: {0}. | No: {0}.
{0} de ser-ho i {1} de jugar. | {0} de serlo y {1} de jugar. | {0} to start and {1} to play.
1 cop | 1 vez | once
{0} cops | {0} veces | {0} times
L'equip hi arriba amb {0} {1} de descans. | El equipo llega con {0} {1} de descanso. | The team comes in on {0} {1} of rest.
dies | días | days
dia | día | day
A casa contra | En casa contra | Home against
Fora contra | Fuera contra | Away against
punts esperats{0} | puntos esperados{0} | expected points{0}
, {0} de capità | , {0} de capitán | , {0} as captain
en un bon partit | en un buen partido | in a good game
Sí | Sí | Yes
No | No | No
surt a l'onze | sale en el once | in the starting XI
de ser titular | de ser titular | to start
Posa'l a l'alineació | Ponlo en la alineación | Put in the lineup
Tens {0}{1}.{2} | Tienes {0}{1}.{2} | You own {0}{1}.{2}
{0} unitats | {0} unidades | {0} copies
1 unitat | 1 unidad | 1 copy
D'on surten els punts | De dónde salen los puntos | Where the points come from
Últims partits | Últimos partidos | Last games
Ara no es poden llegir. Mitjana: {0} en els últims {1} i {2} en els últims {3}. | Ahora no se pueden leer. Media: {0} en los últimos {1} y {2} en los últimos {3}. | Can't be read right now. Average: {0} over the last {1} and {2} over the last {3}.
, {0} anys | , {0} años | , age {0}
General | General | General
Defensa¦joc | Defensa | Defending
Possessió | Posesión | Possession
Passada | Pase | Passing
Atac | Ataque | Attacking
Porteria | Portería | Goalkeeping
mitjana últims&nbsp;5 | media últimos&nbsp;5 | average last&nbsp;5
mitjana últims&nbsp;15 | media últimos&nbsp;15 | average last&nbsp;15
mitjana últims&nbsp;40 | media últimos&nbsp;40 | average last&nbsp;40
Titular en {0} de {1}. Toca'n un per veure'l. | Titular en {0} de {1}. Toca uno para verlo. | Started {0} of {1}. Tap one to see it.
Jugades decisives | Jugadas decisivas | Decisive actions
A favor | A favor | For
Cap en {0} partits | Ninguna en {0} partidos | None in {0} games
En contra | En contra | Against
Què li dona punts a Sorare | Qué le da puntos en Sorare | What scores points on Sorare
Punts per partit, a part de les jugades decisives. | Puntos por partido, aparte de las jugadas decisivas. | Points per game, besides decisive actions.
Les estadístiques que hi pesen més | Las estadísticas que más pesan | The stats that matter most
{0} per partit | {0} por partido | {0} per game
A quin nivell ets? | ¿En qué nivel estás? | What level are you on?
Probabilitat de passar-lo amb els partits que tens triats. | Probabilidad de pasarlo con los partidos que tienes elegidos. | Chance of passing it with the games you have picked.
Quantes vides et queden? | ¿Cuántas vidas te quedan? | How many lives do you have left?
Cada alineació que envies en gasta una si falla. Si les perds totes, tornes a {0}. | Cada alineación que envías gasta una si falla. Si las pierdes todas, vuelves a {0}. | Each lineup you submit costs one if it fails. Lose them all and you go back to {0}.
acabada | terminada | finished
acabades | terminadas | finished
hi han arribat | han llegado | passed
n'esperava l'app | esperaba la app | expected by the app
Amb menys de 20 alineacions, la comparació encara depèn molt de la sort. | Con menos de 20 alineaciones, la comparación aún depende mucho de la suerte. | With fewer than 20 lineups, the comparison still depends a lot on luck.
{0}, nivell {1} | {0}, nivel {1} | {0}, level {1}
L'app hi donava {0} | La app le daba {0} | The app gave it {0}
Sense probabilitat guardada | Sin probabilidad guardada | No saved chance
anul·lada | anulada | voided
passada | superada | passed
no hi arriba | no llega | fell short
fets | hechos | scored
esperats | esperados | expected
Esborra-la de l'historial | Bórrala del historial | Delete from history
Els resultats s'envien sols i sense el teu nom, per saber si els percentatges de l'app encerten. | Los resultados se envían solos y sin tu nombre, para saber si los porcentajes de la app aciertan. | Results are sent automatically and without your name, to check whether the app's percentages hold up.
Encara no n'hi ha cap. Marca amb «Ja l'he enviat» les que posis a Sorare: durant els partits en veuràs els punts i, en acabar, quedaran aquí amb el que l'app n'esperava. | Aún no hay ninguna. Marca con «Ya la he enviado» las que pongas en Sorare: durante los partidos verás los puntos y, al acabar, quedarán aquí con lo que esperaba la app. | None yet. Tap “I've submitted it” on the ones you enter on Sorare: you'll see their points during the games and, once finished, they stay here next to what the app expected.
Inici | Inicio | Home
Nivell i vides | Nivel y vidas | Level and lives
Compte i cartes | Cuenta y cartas | Account and cards
Avisos | Avisos | Alerts
Enllaça un altre dispositiu | Vincula otro dispositivo | Link another device
Com funciona | Cómo funciona | How it works
Actualitza | Actualiza | Refresh
Gol; en vermell, en pròpia porta | Gol; en rojo, en propia puerta | Goal; in red, own goal
Assistència o penal provocat | Asistencia o penalti provocado | Assist or penalty won
Jugada decisiva en defensa: treure un gol de la línia o aturar qui anava sol | Jugada decisiva en defensa: sacar un gol de la línea o parar a quien iba solo | Decisive defending: clearing off the line or a last-man tackle
Porteria a zero | Portería a cero | Clean sheet
Penal aturat | Penalti parado | Penalty save
Targeta vermella | Tarjeta roja | Red card
Penal comès o errada que acaba en gol | Penalti cometido o error que acaba en gol | Penalty conceded or error leading to a goal
Les quatre alineacions | Las cuatro alineaciones | The four lineups
La 1 surt en gran i, si baixes, hi ha les altres en petit. Toca'n una per obrir-la sencera, i «Totes», a dalt a l'esquerra, per tornar on eres. També les pots obrir amb el selector de dalt (al PC, a la dreta) o lliscant el dit sobre la foto. ✓ vol dir que ja l'has enviada, i ! que hi ha un canvi. | La 1 sale en grande y, si bajas, están las otras en pequeño. Toca una para abrirla entera, y «Todas», arriba a la izquierda, para volver donde estabas. También puedes abrirlas con el selector de arriba (en el PC, a la derecha) o deslizando el dedo sobre la foto. ✓ quiere decir que ya la has enviado, y ! que hay un cambio. | Lineup 1 is shown large and, if you scroll down, the others are below in small. Tap one to open it in full, and “All”, top left, to go back. You can also open them with the selector at the top (on a computer, on the right) or by swiping the photo. ✓ means you've submitted it, and ! that something has changed.
La foto i les fitxes | La foto y las fichas | The photo and the cards
Al mòbil, passa les fitxes amb el dit o toca un jugador i la càmera hi va; toca'l un altre cop per canviar-lo. Al PC n'hi ha prou d'assenyalar-lo i clicar. | En el móvil, pasa las fichas con el dedo o toca un jugador y la cámara va hacia él; tócalo otra vez para cambiarlo. En el PC basta con señalarlo y hacer clic. | On your phone, swipe the cards or tap a player and the camera moves to them; tap again to swap. On a computer, just point and click.
Quantes enviar | Cuántas enviar | How many to submit
Cada una que falla costa una vida. L'app mira el nivell, les vides i els partits que queden de temporada, i et diu quantes en surten a compte. A partir de 400 sovint val més guardar vides per als dies amb molts partits. | Cada una que falla cuesta una vida. La app mira el nivel, las vidas y los partidos que quedan de temporada, y te dice cuántas salen a cuenta. A partir de 400 a menudo vale más guardar vidas para los días con muchos partidos. | Each one that fails costs a life. The app looks at your level, your lives and the games left in the season, and tells you how many are worth it. From 400 up it's often better to save lives for days with plenty of games.
Els que cada jugador hauria de fer de mitjana. El boost de la carta i el +50% del capità ja hi són sumats. El capità és el de més punts esperats sense comptar el boost, si no en tries un altre. | Los que cada jugador debería hacer de media. El boost de la carta y el +50% del capitán ya están sumados. El capitán es el de más puntos esperados sin contar el boost, si no eliges otro. | What each player should score on average. The card boost and the captain's +50% are included. The captain is the player with the most expected points before the boost, unless you pick another.
Els últims 10 partits | Los últimos 10 partidos | The last 10 games
De cada partit, el rival, la nota de Sorare i què hi va fer. Al mòbil són a la fitxa de cada jugador, amb el més nou a dalt. Al PC surten quan assenyales un jugador, amb el més nou a la dreta. Toca'n un, o posa-hi el ratolí, per veure'n el resultat i els minuts. | De cada partido, el rival, la nota de Sorare y qué hizo. En el móvil están en la ficha de cada jugador, con el más nuevo arriba. En el PC salen al señalar un jugador, con el más nuevo a la derecha. Toca uno, o pon el ratón encima, para ver el resultado y los minutos. | For each game: the opponent, the Sorare score and what the player did. On your phone they're on each player's card, newest at the top. On a computer they appear when you point at a player, newest on the right. Tap one, or hover over it, to see the result and minutes.
Els colors són els de Sorare: vermell i taronja per sota de 35, groc fins a 49, verds de 50 a 74, blau de 75 amunt i blanc el 100. Una barra buida vol dir que va sortir de suplent, i un guió, que no va jugar. | Los colores son los de Sorare: rojo y naranja por debajo de 35, amarillo hasta 49, verdes de 50 a 74, azul de 75 en adelante y blanco el 100. Una barra vacía quiere decir que salió de suplente, y un guion, que no jugó. | The colours are Sorare's: red and orange below 35, yellow up to 49, greens from 50 to 74, blue from 75 and white for 100. A hollow bar means the player came off the bench, and a dash that they didn't play.
Quantes hores vista | Cuántas horas vista | How far ahead
El selector diu fins quan es miren partits. Una alineació pot barrejar jugadors de tots els que hi entren. Toca la línia de sota per treure'n o afegir-ne. | El selector dice hasta cuándo se miran partidos. Una alineación puede mezclar jugadores de todos los que entran. Toca la línea de debajo para quitar o añadir. | The selector sets how far ahead to look for games. A lineup can mix players from any of them. Tap the line below to remove or add games.
Canviar un jugador | Cambiar un jugador | Swapping a player
La llista va de més a menys punts esperats, amb la probabilitat de passar que tindries amb cadascun. Mantén un jugador premut per veure'n la fitxa. «Reinicia», al costat de les hores, treu tots els canvis fets a mà i torna a calcular les quatre alineacions. Les enviades no es toquen. Per tenir les últimes dades, estira la pantalla cap avall des de dalt de tot (a l'app instal·lada) o toca «Actualitza» al menú; de totes maneres, es posen al dia soles. Si fas servir l'app en més d'un lloc, «Enllaça un altre dispositiu», al menú, fa que comparteixin alineacions, nivell, vides i historial. A «Avisos», també al menú, pots demanar que t'avisi quan un jugador que has enviat no surt a l'onze. | La lista va de más a menos puntos esperados, con la probabilidad de pasar que tendrías con cada uno. Mantén pulsado un jugador para ver su ficha. «Reinicia», al lado de las horas, quita todos los cambios hechos a mano y vuelve a calcular las cuatro alineaciones. Las enviadas no se tocan. Para tener los últimos datos, tira de la pantalla hacia abajo desde arriba del todo (en la app instalada) o toca «Actualiza» en el menú; de todas formas, se ponen al día solos. Si usas la app en más de un sitio, «Vincula otro dispositivo», en el menú, hace que compartan alineaciones, nivel, vidas e historial. En «Avisos», también en el menú, puedes pedir que te avise cuando un jugador que has enviado no sale en el once. | The list runs from most to fewest expected points, with the chance of passing you'd have with each one. Press and hold a player to see their profile. “Reset”, next to the hours, removes every change you made and works out the four lineups again. Submitted ones are left alone. For the latest data, pull the screen down from the very top (in the installed app) or tap “Refresh” in the menu; it also updates on its own. If you use the app in more than one place, “Link another device”, in the menu, makes them share lineups, level, lives and history. In “Alerts”, also in the menu, you can ask to be told when a player you submitted isn't in the starting XI.
«Ja l'he enviat» | «Ya la he enviado» | “I've submitted it”
Toca'l quan hagis posat l'alineació a Sorare; l'app no la hi pot enviar. Si algú no surt a l'onze, t'avisa i et proposa el canvi. Durant els partits en veus els punts i, 5 minuts després de l'últim xiulet, l'app puja el nivell o treu la vida tota sola, com Sorare. Si més tard en corregeixen els punts i hi arriba, també puja. Totes queden a l'historial. | Tócalo cuando hayas puesto la alineación en Sorare; la app no puede enviarla. Si alguien no sale en el once, te avisa y te propone el cambio. Durante los partidos ves los puntos y, 5 minutos después del pitido final, la app sube el nivel o quita la vida ella sola, como Sorare. Si más tarde corrigen los puntos y llega, también sube. Todas quedan en el historial. | Tap it once you've entered the lineup on Sorare; the app can't submit it for you. If someone isn't in the starting XI, it tells you and suggests the change. During the games you see the points and, 5 minutes after the final whistle, the app moves you up a level or takes the life on its own, like Sorare. If the points are corrected later and it gets there, you move up too. They all stay in your history.
Probabilitat de passar | Probabilidad de pasar | Chance of passing
Cada partit se simula milers de vegades amb la mitjana de cada jugador, si sortirà de titular (lesions, descans i últims partits), el rival segons les quotes i qui juga contra qui: un davanter contra el teu porter resta. Compta l'alineació tal com està: quan surten els onzes i canvies qui no hi és, puja. El percentatge gran és d'aquesta alineació sola; el de la frase, de totes juntes. | Cada partido se simula miles de veces con la media de cada jugador, si saldrá de titular (lesiones, descanso y últimos partidos), el rival según las cuotas y quién juega contra quién: un delantero contra tu portero resta. Cuenta la alineación tal como está: cuando salen los onces y cambias a quien no está, sube. El porcentaje grande es de esta alineación sola; el de la frase, de todas juntas. | Each game is simulated thousands of times using each player's average, whether they'll start (injuries, rest and recent games), the opponent according to the odds, and who plays whom: a forward facing your own keeper counts against you. It rates the lineup as it stands: it goes up when starting XIs come out and you replace whoever is missing. The big percentage is for this lineup alone; the one in the sentence, for all of them together.
El nom | El nombre | The name
A les estadístiques de futbol, una «big chance» és una ocasió clara, de les que s'haurien de marcar. Aquí, són les alineacions amb més opcions de passar de nivell. | En las estadísticas de fútbol, una «big chance» es una ocasión clara, de las que se deberían marcar. Aquí, son las alineaciones con más opciones de pasar de nivel. | In football stats, a “big chance” is a clear opening, one that should be scored. Here, it's the lineups most likely to pass the level.
Autoria | Autoría | Author
Creada i desenvolupada per Jaumevr86. © {0}, tots els drets reservats. | Creada y desarrollada por Jaumevr86. © {0}, todos los derechos reservados. | Created and developed by Jaumevr86. © {0}, all rights reserved.
Sorare | Sorare | Sorare
És una app independent: Sorare no l'ha feta ni hi té cap relació. Les dades i les fotos dels jugadors venen de Sorare i són dels seus propietaris. | Es una app independiente: Sorare no la ha hecho ni tiene ninguna relación con ella. Los datos y las fotos de los jugadores vienen de Sorare y son de sus propietarios. | This is an independent app: Sorare didn't make it and has no connection to it. Player data and photos come from Sorare and belong to their owners.
Les teves dades | Tus datos | Your data
No et demana contrasenya ni correu. Llegeix les cartes de l'usuari que escrius, que a Sorare són públiques. El nivell, les vides, les alineacions que marques i l'historial es queden en aquest aparell. Si n'enllaces un altre, també se'n desa una còpia al servidor de l'app, que només obren els teus dispositius i s'esborra si no s'obre en sis mesos. Amb els avisos activats, també l'adreça que dona el teu navegador per rebre'ls. Els resultats de les alineacions acabades s'envien sense el teu nom. | No te pide contraseña ni correo. Lee las cartas del usuario que escribes, que en Sorare son públicas. El nivel, las vidas, las alineaciones que marcas y el historial se quedan en este aparato. Si vinculas otro, también se guarda una copia en el servidor de la app, que solo abren tus dispositivos y se borra si no se abre en seis meses. Con los avisos activados, también la dirección que da tu navegador para recibirlos. Los resultados de las alineaciones terminadas se envían sin tu nombre. | It never asks for a password or email. It reads the cards of the username you type, which are public on Sorare. Your level, lives, marked lineups and history stay on this device. If you link another one, a copy is also kept on the app's server; only your devices can open it, and it's deleted if not opened for six months. With alerts on, so is the address your browser provides to receive them. Results of finished lineups are sent without your name.
Els càlculs | Los cálculos | The numbers
Les probabilitats són estimacions fetes amb partits ja jugats. No asseguren cap resultat. | Las probabilidades son estimaciones hechas con partidos ya jugados. No aseguran ningún resultado. | The chances are estimates based on past games. They don't guarantee any result.
Versió: {0}. | Versión: {0}. | Version: {0}.
Partits i jugadors: {0}. | Partidos y jugadores: {0}. | Games and players: {0}.
{0} cartes{1}. | {0} cartas{1}. | {0} cards{1}.
de la temporada {0}, amb partits fins al {1} | de la temporada {0}, con partidos hasta el {1} | from the {0} season, with games until {1}
Cartes llegides {0}. Partits i quotes, {1}. | Cartas leídas {0}. Partidos y cuotas, {1}. | Cards read {0}. Games and odds, {1}.
Torna a llegir les meves cartes | Vuelve a leer mis cartas | Read my cards again
Esborra els canvis que he fet | Borra los cambios que he hecho | Clear the changes I made
Canvia d'usuari | Cambia de usuario | Change user
Per tenir-la com una app: Comparteix, i Afegeix a la pantalla d'inici. | Para tenerla como una app: Compartir, y Añadir a pantalla de inicio. | To install it as an app: Share, then Add to Home Screen.
Les quatre millors alineacions amb les teves cartes de Sorare, amb la probabilitat de passar de nivell. | Las cuatro mejores alineaciones con tus cartas de Sorare, con la probabilidad de pasar de nivel. | The four best lineups from your Sorare cards, with the chance of passing the level.
El teu usuari de Sorare | Tu usuario de Sorare | Your Sorare username
Només el nom, no cal contrasenya. | Solo el nombre, no hace falta contraseña. | Just the username, no password needed.
Llegeix les meves cartes | Lee mis cartas | Read my cards
Llegint les cartes de {0} | Leyendo las cartas de {0} | Reading {0}'s cards
Llegint les cartes… | Leyendo las cartas… | Reading your cards…
Connectant amb Sorare | Conectando con Sorare | Connecting to Sorare
Mostra les alineacions | Muestra las alineaciones | Show my lineups
{0} de {1} cartes | {0} de {1} cartas | {0} of {1} cards
Aquest usuari no té cartes de la temporada actual d'Arcade. Prova amb un altre nom. | Este usuario no tiene cartas de la temporada actual de Arcade. Prueba con otro nombre. | This user has no cards from the current Arcade season. Try another username.
Sorare no té cap usuari amb aquest nom. Copia'l del teu perfil de Sorare. | Sorare no tiene ningún usuario con este nombre. Cópialo de tu perfil de Sorare. | Sorare has no user with this name. Copy it from your Sorare profile.
Aquest nom no és vàlid. Escriu-lo com surt al teu perfil de Sorare, sense espais. | Este nombre no es válido. Escríbelo como sale en tu perfil de Sorare, sin espacios. | This name isn't valid. Type it as shown on your Sorare profile, without spaces.
Ara no es poden llegir les cartes. Torna-ho a provar d'aquí a un minut. | Ahora no se pueden leer las cartas. Vuelve a probarlo dentro de un minuto. | Your cards can't be read right now. Try again in a minute.
Ara no es poden llegir. Torna-ho a provar d'aquí a un minut. | Ahora no se pueden leer. Vuelve a probarlo dentro de un minuto. | They can't be read right now. Try again in a minute.
Fet: hi havia canvis i les alineacions ja són noves. | Hecho: había cambios y las alineaciones ya son nuevas. | Done: there were changes and your lineups are updated.
Fet: tens les mateixes cartes. | Hecho: tienes las mismas cartas. | Done: your cards are the same.
Aquest codi no és correcte, ja s'ha fet servir o ha caducat. Demana'n un de nou a l'altre dispositiu. | Este código no es correcto, ya se ha usado o ha caducado. Pide uno nuevo en el otro dispositivo. | This code is wrong, already used or expired. Get a new one on the other device.
Massa intents. Torna-hi d'aquí a deu minuts. | Demasiados intentos. Vuelve dentro de diez minutos. | Too many attempts. Come back in ten minutes.
Encara no està activat. Aviat ho podràs fer servir. | Aún no está activado. Pronto podrás usarlo. | Not available yet. Coming soon.
Ara no es pot connectar. Torna-ho a provar d'aquí a un minut. | Ahora no se puede conectar. Vuelve a probarlo dentro de un minuto. | Can't connect right now. Try again in a minute.
Dispositiu enllaçat | Dispositivo vinculado | Device linked
Les alineacions, el nivell, les vides i l'historial són els mateixos a tots els dispositius enllaçats. | Las alineaciones, el nivel, las vidas y el historial son los mismos en todos los dispositivos vinculados. | Lineups, level, lives and history are the same on all linked devices.
Perquè la web, l'app i l'ordinador tinguin les mateixes alineacions, nivell, vides i historial. Només cal fer-ho un cop. | Para que la web, la app y el ordenador tengan las mismas alineaciones, nivel, vidas e historial. Solo hay que hacerlo una vez. | So the website, the app and your computer share the same lineups, level, lives and history. You only do it once.
Vols afegir-n'hi un altre? | ¿Quieres añadir otro? | Want to add another?
Aquest té les alineacions bones | Este tiene las alineaciones buenas | This one has the right lineups
Demana un codi aquí i escriu-lo a l'altre dispositiu, en aquesta mateixa pantalla. | Pide un código aquí y escríbelo en el otro dispositivo, en esta misma pantalla. | Get a code here and type it on the other device, on this same screen.
Dona'm un codi | Dame un código | Get a code
Vols deixar-ho? | ¿Quieres dejarlo? | Want to stop?
Desenllaça aquest dispositiu | Desvincula este dispositivo | Unlink this device
Les bones són a l'altre | Las buenas están en el otro | The right ones are on the other device
Escriu el codi que et dona l'altre. Aquest dispositiu agafarà el que hi ha allà i perdrà les alineacions i l'historial que té ara. | Escribe el código que te da el otro. Este dispositivo cogerá lo que hay allí y perderá las alineaciones y el historial que tiene ahora. | Type the code from the other device. This one will take what's there and lose its current lineups and history.
Codi de l'altre dispositiu | Código del otro dispositivo | Code from the other device
Enllaça | Vincula | Link
El codi té sis lletres i números. | El código tiene seis letras y números. | The code has six letters and numbers.
Enllaçant… | Vinculando… | Linking…
Aquest codi és de l'usuari {0}. Canvia d'usuari a «Compte i cartes» i demana un codi nou. | Este código es del usuario {0}. Cambia de usuario en «Cuenta y cartas» y pide un código nuevo. | This code belongs to user {0}. Change user in “Account and cards” and get a new code.
Enllaçat: ja teniu el mateix | Vinculado: ya tenéis lo mismo | Linked: both now match
Val per a un sol dispositiu, durant 10 minuts. | Vale para un solo dispositivo, durante 10 minutos. | Works for one device, for 10 minutes.
Desenllaçat. Aquí es queda tot com està, però ja no es posa d'acord amb els altres. | Desvinculado. Aquí se queda todo como está, pero ya no se pone de acuerdo con los demás. | Unlinked. Everything here stays as it is, but it no longer syncs with the others.
Els tens bloquejats en aquest dispositiu. Permet-los a la configuració del telèfon o del navegador, a l'apartat de notificacions, i torna aquí. | Los tienes bloqueados en este dispositivo. Permítelos en los ajustes del teléfono o del navegador, en el apartado de notificaciones, y vuelve aquí. | They're blocked on this device. Allow them in your phone or browser settings, under notifications, and come back.
Envia'm un avís de prova | Envíame un aviso de prueba | Send me a test alert
Desactiva els avisos | Desactiva los avisos | Turn alerts off
Activa els avisos | Activa los avisos | Turn alerts on
Primer, posa l'app a la pantalla d'inici | Primero, pon la app en la pantalla de inicio | First, add the app to your Home Screen
A l'iPhone i a l'iPad només en poden rebre les apps instal·lades. Al Safari, toca Comparteix i «Afegeix a la pantalla d'inici»; després obre-la des d'allà i torna a aquest menú. | En el iPhone y el iPad solo pueden recibirlos las apps instaladas. En Safari, toca Compartir y «Añadir a pantalla de inicio»; después ábrela desde allí y vuelve a este menú. | On iPhone and iPad only installed apps can receive them. In Safari, tap Share and “Add to Home Screen”; then open it from there and come back to this menu.
Aquest navegador no pot rebre avisos. | Este navegador no puede recibir avisos. | This browser can't receive alerts.
Avisos activats | Avisos activados | Alerts are on
Quan surten els onzes, una hora abans de cada partit, t'avisem si algun jugador d'una alineació que has marcat com a enviada no és titular, perquè el puguis canviar a temps. | Cuando salen los onces, una hora antes de cada partido, te avisamos si algún jugador de una alineación que has marcado como enviada no es titular, para que puedas cambiarlo a tiempo. | When starting XIs come out, an hour before each game, we'll tell you if any player in a lineup you marked as submitted isn't starting, so you can swap in time.
I un cop al dia, si encara tens vides per gastar, quan surten els primers onzes. | Y una vez al día, si aún tienes vidas por gastar, cuando salen los primeros onces. | And once a day, if you still have lives to use, when the first starting XIs come out.
Activant… | Activando… | Turning on…
Fet. Envia-te'n un de prova per veure que arriba. | Hecho. Envíate uno de prueba para ver que llega. | Done. Send yourself a test to check it arrives.
Enviat. Ha d'arribar en uns segons. | Enviado. Tiene que llegar en unos segundos. | Sent. It should arrive in a few seconds.
Desactivats en aquest dispositiu. | Desactivados en este dispositivo. | Turned off on this device.
S'ha perdut l'enllaç amb el servidor. Desactiva'ls i torna'ls a activar. | Se ha perdido el enlace con el servidor. Desactívalos y vuelve a activarlos. | The connection to the server was lost. Turn them off and on again.
Aquest dispositiu no ha pogut activar els avisos. | Este dispositivo no ha podido activar los avisos. | This device couldn't turn alerts on.
Actualitzant… | Actualizando… | Refreshing…
Fet: hi havia novetats | Hecho: había novedades | Done: there was something new
Ja ho tens tot al dia | Ya lo tienes todo al día | You're up to date
Sense connexió. Torna-ho a provar | Sin conexión. Vuelve a probarlo | No connection. Try again
Deixa anar per actualitzar | Suelta para actualizar | Release to refresh
Estira per actualitzar | Tira para actualizar | Pull to refresh
Reinicia | Reinicia | Reset
Calculant… | Calculando… | Working…
Desfés | Deshacer | Undo
Al dia | Al día | Up to date
Ara no hi ha dades | Ahora no hay datos | No data right now
Torna-ho a provar d'aquí a uns minuts. | Vuelve a probarlo dentro de unos minutos. | Try again in a few minutes.
Sancionat | Sancionado | Suspended
Dubte per lesió | Duda por lesión | Injury doubt
Lesionat | Lesionado | Injured
no surt a l'onze | no sale en el once | not in the starting XI
està sancionat | está sancionado | suspended
està lesionat | está lesionado | injured
Totes | Todas | All
Fes canvis | Haz cambios | Edit
A quantes hores vista | A cuántas horas vista | How many hours ahead
Alineació proposada | Alineación propuesta | Suggested lineup
Canvia el jugador | Cambia el jugador | Swap the player
Detalls | Detalles | Details
L'equip i els cinc jugadors | El equipo y los cinco jugadores | The team and the five players
Les altres alineacions | Las otras alineaciones | The other lineups
Menú | Menú | Menu
Reinicia: treu els canvis fets a mà i torna a calcular les alineacions | Reinicia: quita los cambios hechos a mano y vuelve a calcular las alineaciones | Reset: removes your changes and works out the lineups again
Torna a l'inici | Vuelve al inicio | Back to start
Torna a totes les alineacions | Vuelve a todas las alineaciones | Back to all lineups
`);
