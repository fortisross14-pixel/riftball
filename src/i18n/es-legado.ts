// Texts for the stories with memory (v0.7 §5): the Hall of Fame vote, lineages, close enemies,
// anniversaries and the lines of an athlete's life.

type HallCtx = { name: string; pct: number; seasons: number; titles: number };
/** What the electors said. Picked by a hash of the athlete, so a reload never changes it. */
export const VOTER_IN = [
  (c: HallCtx) => `«Le voté porque una vez me firmó un autógrafo en la frente. Sigo sin lavármela», declara un elector.`,
  (c: HallCtx) => `«${c.pct} %? Los otros ${100 - c.pct} deberían devolver el carné de periodista», protesta la decana de los electores.`,
  (c: HallCtx) => `«${c.seasons} temporadas sin pedir perdón por nada. Eso es un Salón de la Fama», resume un elector con bufanda.`,
  (c: HallCtx) => `«Voté sí antes de que acabaran de leer su nombre», admite un elector, «y luego otra vez, por si acaso».`,
  (c: HallCtx) => `Un elector votó en contra «por principios»; preguntado por qué principios, pidió un abogado.`,
];
export const VOTER_OUT = [
  (c: HallCtx) => `«Gran jugador. No tan grande. Medianamente grande», explica un elector que votó en blanco.`,
  (c: HallCtx) => `«Le falta un título. O dos. O que me hubiera saludado aquella vez», confiesa un elector rencoroso.`,
  (c: HallCtx) => `Su agente califica el ${c.pct} % de «conspiración de los electores de la meseta» y promete volver a intentarlo.`,
  (c: HallCtx) => `«El año que viene quizá», dice el comité, olvidando que ya se ha retirado y que no habrá año que viene.`,
];

type LineageCtx = { name: string; ancestor: string; club: string; relation: string; age: number; role: string };
export const LINEAGE_STORY = [
  (c: LineageCtx) => `${c.name} debuta con ${c.club} a los ${c.age} años. Es ${c.relation} de la leyenda ${c.ancestor}, y la grada ya le pide lo mismo. Él pide un poco de calma y una toalla.`,
  (c: LineageCtx) => `Llega un ${c.role.toLowerCase()} con apellido de leyenda: ${c.name}, ${c.relation} de ${c.ancestor}, firma por ${c.club}. Los veteranos juran que corre igual. Los médicos juran que no tanto.`,
  (c: LineageCtx) => `${c.club} presenta a ${c.name}, ${c.relation} de ${c.ancestor}. «No vengo a ser mi familia», dice. Luego posa con la foto de su familia.`,
];
type SagaCtx = { name: string; ancestor: string; surname: string; feat: string };
export const LINEAGE_SUCCESS = [
  (c: SagaCtx) => `${c.name} ya no es solo «el de ${c.ancestor}»: ${c.feat}. La saga de los ${c.surname} tiene un capítulo nuevo y la imprenta pide más tinta.`,
  (c: SagaCtx) => `Que nadie lo llame herencia: ${c.feat}. ${c.name} escribe su propio nombre al lado del de ${c.ancestor}, con letra más grande.`,
];

type NemesisCtx = { a: string; b: string; clubA: string; clubB: string; count: number };
export const NEMESIS_STORY = [
  (c: NemesisCtx) => `${c.a} (${c.clubA}) y ${c.b} (${c.clubB}) ya llevan ${c.count} choques de los que dejan marca: placajes que derriban, balones robados, miradas que hielan. La liga los declara oficialmente enemigos íntimos.`,
  (c: NemesisCtx) => `Cada vez que ${c.a} y ${c.b} coinciden en el campo, alguien acaba en el suelo o sin balón. Van ${c.count}. Los aficionados han empezado a traer pancartas para los dos.`,
];
export const NEMESIS_AGAIN = [
  (c: NemesisCtx) => `${c.count} encontronazos y subiendo: lo de ${c.a} y ${c.b} ya no es rivalidad, es un matrimonio mal avenido con público.`,
  (c: NemesisCtx) => `${c.a} y ${c.b} suman ${c.count} choques. La Dra. Plumilla ha pedido que no se crucen en el mismo pasillo.`,
];

type AnnivFinalCtx = { years: number; club: string; runner: string; score: string; hero?: string };
export const ANNIV_FINAL = [
  (c: AnnivFinalCtx) => `Un día como hoy, hace ${c.years} años, ${c.club} ganaba la Gran Final a ${c.runner} (${c.score}).${c.hero ? ` ${c.hero} fue el mejor del partido y todavía no paga una cena en su ciudad.` : ''}`,
  (c: AnnivFinalCtx) => `Se cumplen ${c.years} años de la Gran Final entre ${c.club} y ${c.runner}: ${c.score}.${c.hero ? ` Aquel día, ${c.hero} jugó como si el campo fuera suyo.` : ''} Los que estuvieron allí lo cuentan cada vez mejor.`,
];
type AnnivRecordCtx = { years: number; name: string; label: string; value: number };
export const ANNIV_RECORD = [
  (c: AnnivRecordCtx) => `Hace ${c.years} años, ${c.name} firmó ${c.value} ${c.label} en una temporada. Nadie lo ha superado desde entonces, y no será por falta de intentos.`,
];
type AnnivLegendCtx = { years: number; name: string; seasons: number };
export const ANNIV_LEGEND = [
  (c: AnnivLegendCtx) => `Hace ${c.years} años se retiraba ${c.name}, tras ${c.seasons} temporadas. Su taquilla sigue cerrada; nadie se atreve a abrirla.`,
];

/** Spanish number words for anniversary titles. */
export const YEARS_WORD: Record<number, string> = { 5: 'CINCO', 10: 'DIEZ', 15: 'QUINCE', 20: 'VEINTE', 25: 'VEINTICINCO' };

/* v0.7 §6: the comic Beyond and the return of the Revenant. Never macabre: nobody "dies", they leave this plane. */

/** The match line when a serious injury turns out to be a departure. */
export const FATAL_EVENT = (name: string) => `${name} abandona este plano de existencia. La Dra. Plumilla consulta el reglamento: técnicamente, cuenta como sustitución.`;

type BeyondCtx = { name: string; club: string; rival: string; seasons: number };
export const BEYOND_STORY = [
  (c: BeyondCtx) => `En pleno partido contra ${c.rival}, ${c.name} abandona este plano de existencia. ${c.club} confirma que «no está lesionado, está en otra parte». Deja ${c.seasons === 1 ? 'una temporada' : `${c.seasons} temporadas`}, un casillero sin vaciar y una deuda en la cantina.`,
  (c: BeyondCtx) => `${c.name} se marcha al Más Allá a mitad de jugada ante ${c.rival}. El árbitro, por si acaso, no pita falta. En ${c.club} guardan su camiseta «por si vuelve», que en esta liga no es una forma de hablar.`,
  (c: BeyondCtx) => `Comunicado oficial de ${c.club}: ${c.name} ha cambiado de plano de existencia. El partido contra ${c.rival} queda en el acta; el alma, de momento, no. Los médicos piden que no se envíen flores: se las come la mascota.`,
];
export const BEYOND_NEMESIS = (rival: string) => `${rival}, su enemigo íntimo, envía una corona con la inscripción «Esto no ha terminado».`;
export const BEYOND_HEIR = (heir: string) => `Su heredero ${heir} promete jugar el resto de la temporada «por los dos, y un poco por mí».`;

type RevenantCtx = { name: string; club: string; seasons: number; ability: string };
export const REVENANT_STORY = [
  (c: RevenantCtx) => `Tras ${c.seasons} temporadas en el Más Allá, ${c.name} vuelve. Más lento, más pálido y con una habilidad nueva, ${c.ability}, que nadie sabe dónde aprendió. Firma por ${c.club}. Pide que no le pregunten «qué hay al otro lado»: «Burocracia, sobre todo».`,
  (c: RevenantCtx) => `${c.club} presenta a un fichaje con experiencia en otros planos: ${c.name} regresa del Más Allá después de ${c.seasons} temporadas. Ha perdido algo de chispa y ha ganado ${c.ability}. El vestuario le ha guardado la taquilla; nadie se atrevió a abrirla.`,
  (c: RevenantCtx) => `Las cerraduras del Más Allá no son lo que eran: ${c.name} vuelve a la Grieta y firma por ${c.club}. Trae ${c.ability} y una tos que suena a cripta. «Volví por las finales», explica. «Y por el bocadillo del estadio».`,
];
export const REVENANT_HOME = (club: string) => `${club} ejerce su derecho de origen y lo recupera antes que nadie.`;
export const REVENANT_AWAY = (origin: string) => `${origin} no tenía hueco en la plantilla, y otro club se adelanta. En ${origin} ya buscan al culpable.`;
export const REVENANT_NEMESIS = (rival: string) => `${rival} ya ha pedido la revancha por escrito.`;
export const REVENANT_NICK = 'el Retornado';
